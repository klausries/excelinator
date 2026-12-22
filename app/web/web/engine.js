// The engine of the app in the browser: the WebAssembly module xlcells.wasm (workbooks,
// the formula engine, stores, Polars) run in a worker, with what the module asks of its
// host: files (kept in memory here), the clock, random numbers.
//
// The page talks to the worker in messages {id, kind, ...}:
//   {kind: "init", wasm: url}                 start the module
//   {kind: "call", fn, args}                  one call of the module (see bindings/wasm);
//                                             bytes in args and answers are Uint8Array
//   {kind: "write", path, bytes}, {kind: "read", path}, {kind: "list", path},
//   {kind: "remove", path}                    the files the module sees
//   {kind: "mount", name}                     keep the files in the browser's own store
//                                             for this site under `name`, from now on
//                                             and as they were left there last time
//   {kind: "mount", folder: handle}           a folder of the machine the person chose:
//                                             its files are the workspace, and what
//                                             changes is written into it
//   {kind: "attend", url, folder}             serve the bridge at `url` (xl.py): the
//                                             lines of an agent, on the folder of the
//                                             machine each of them names (`folder`: the
//                                             one to begin with)
// and gets {id, ok} or {id, err}; after a line of the bridge, {changed: folder}.
"use strict";

const OK = 0, BADF = 8, EXIST = 20, INVAL = 28, ISDIR = 31, NOENT = 44, NOSYS = 52, NOTDIR = 54, NOTEMPTY = 55;
const DIR = 3, FILE = 4;

/// Files in memory: a path ("/work/a.xlsx") to a directory (a set of names) or a file.
class Files {
  constructor() {
    this.nodes = new Map([["/", { kids: new Set() }]]);
    // What changed since it was last kept outside the page: files written, and paths gone.
    this.written = new Set();
    this.gone = new Set();
  }
  touched(path) {
    this.written.add(path);
    this.gone.delete(path);
  }
  static norm(path) {
    const out = [];
    for (const part of path.split("/")) {
      if (part === "" || part === ".") continue;
      if (part === "..") out.pop();
      else out.push(part);
    }
    return "/" + out.join("/");
  }
  static split(path) {
    const at = path.lastIndexOf("/");
    return [at <= 0 ? "/" : path.slice(0, at), path.slice(at + 1)];
  }
  get(path) {
    return this.nodes.get(path);
  }
  add(path, node) {
    const [dir, name] = Files.split(path);
    const parent = this.nodes.get(dir);
    if (!parent || !parent.kids) return NOENT;
    parent.kids.add(name);
    this.nodes.set(path, node);
    return OK;
  }
  mkdirs(path) {
    let at = "";
    for (const part of Files.norm(path).split("/").filter((p) => p)) {
      at += "/" + part;
      if (!this.nodes.has(at)) this.add(at, { kids: new Set() });
    }
  }
  remove(path) {
    const [dir, name] = Files.split(path);
    this.nodes.get(dir)?.kids?.delete(name);
    this.nodes.delete(path);
    this.written.delete(path);
    this.gone.add(path);
  }
  write(path, bytes) {
    path = Files.norm(path);
    this.mkdirs(Files.split(path)[0]);
    const node = this.nodes.get(path);
    if (node && !node.kids) {
      node.data = bytes;
      node.size = bytes.length;
    } else this.add(path, { data: bytes, size: bytes.length, time: Date.now() });
    this.touched(path);
  }
  read(path) {
    const node = this.nodes.get(Files.norm(path));
    return node && !node.kids ? node.data.slice(0, node.size) : null;
  }
  /// A file whose content is fetched (`load`) when it is first asked for.
  static later(size, time, load) {
    const have = (data) => ({ value: data, writable: true, configurable: true });
    return Object.defineProperty({ size, time }, "data", {
      configurable: true,
      get() {
        const data = load();
        Object.defineProperty(this, "data", have(data));
        return data;
      },
      set(data) {
        Object.defineProperty(this, "data", have(data));
      },
    });
  }
  list(path) {
    const node = this.nodes.get(Files.norm(path));
    return node && node.kids ? [...node.kids].sort() : null;
  }
}

class Engine {
  constructor() {
    this.files = new Files();
    this.fds = new Map([[3, { path: "/", node: this.files.get("/") }]]);
    this.next = 4;
    this.pending = new Uint8Array(0);
    this.log = "";
  }

  get bytes() {
    return new Uint8Array(this.memory.buffer);
  }
  get view() {
    return new DataView(this.memory.buffer);
  }
  text(ptr, len) {
    return new TextDecoder().decode(this.bytes.subarray(ptr, ptr + len));
  }
  /// The path a call names, from the directory of `fd`.
  path(fd, ptr, len) {
    const f = this.fds.get(fd);
    return f ? Files.norm(f.path + "/" + this.text(ptr, len)) : null;
  }
  stat(ptr, node) {
    const v = this.view;
    for (let k = 0; k < 64; k += 8) v.setBigUint64(ptr + k, 0n, true);
    v.setUint8(ptr + 16, node.kids ? DIR : FILE);
    v.setBigUint64(ptr + 24, 1n, true);
    v.setBigUint64(ptr + 32, BigInt(node.kids ? 0 : node.size), true);
    const time = BigInt(node.time ?? 0) * 1000000n;
    for (const at of [40, 48, 56]) v.setBigUint64(ptr + at, time, true);
  }

  /// The environment as the module reads it: `NAME=value`, encoded.
  environ() {
    return Object.entries(this.env ?? {}).map(([k, v]) => new TextEncoder().encode(`${k}=${v}`));
  }

  wasi() {
    const e = this;
    return {
      random_get(ptr, len) {
        for (let at = 0; at < len; at += 65536) crypto.getRandomValues(e.bytes.subarray(ptr + at, ptr + Math.min(len, at + 65536)));
        return OK;
      },
      // The environment of the module: what the history of undo may take here (each step
      // is a whole copy where the files are kept in the browser).
      environ_sizes_get(count, size) {
        const lines = e.environ();
        e.view.setUint32(count, lines.length, true);
        e.view.setUint32(size, lines.reduce((n, l) => n + l.length + 1, 0), true);
        return OK;
      },
      environ_get(ptrs, buf) {
        let at = buf;
        for (const [k, line] of e.environ().entries()) {
          e.view.setUint32(ptrs + 4 * k, at, true);
          e.bytes.set(line, at);
          e.bytes[at + line.length] = 0;
          at += line.length + 1;
        }
        return OK;
      },
      clock_time_get(id, _precision, ptr) {
        const ms = id === 0 ? Date.now() : performance.now();
        e.view.setBigUint64(ptr, BigInt(Math.round(ms * 1000)) * 1000n, true);
        return OK;
      },
      fd_close(fd) {
        return e.fds.delete(fd) ? OK : BADF;
      },
      fd_fdstat_get(fd, ptr) {
        const f = e.fds.get(fd);
        if (!f && fd > 2) return BADF;
        const v = e.view;
        v.setUint8(ptr, f ? (f.node.kids ? DIR : FILE) : 2);
        v.setUint16(ptr + 2, f?.append ? 1 : 0, true);
        v.setBigUint64(ptr + 8, 0xffffffffffffffffn, true);
        v.setBigUint64(ptr + 16, 0xffffffffffffffffn, true);
        return OK;
      },
      fd_filestat_get(fd, ptr) {
        const f = e.fds.get(fd);
        if (!f) return BADF;
        e.stat(ptr, f.node);
        return OK;
      },
      fd_prestat_get(fd, ptr) {
        if (fd !== 3) return BADF;
        e.view.setUint8(ptr, 0);
        e.view.setUint32(ptr + 4, 1, true);
        return OK;
      },
      fd_prestat_dir_name(fd, ptr, len) {
        if (fd !== 3 || len < 1) return BADF;
        e.bytes[ptr] = 47;
        return OK;
      },
      fd_read(fd, iovs, count, nread) {
        const f = e.fds.get(fd);
        if (!f) return BADF;
        if (f.node.kids) return ISDIR;
        let done = 0;
        for (let k = 0; k < count; k++) {
          const ptr = e.view.getUint32(iovs + 8 * k, true), len = e.view.getUint32(iovs + 8 * k + 4, true);
          const n = Math.max(0, Math.min(len, f.node.size - f.pos));
          e.bytes.set(f.node.data.subarray(f.pos, f.pos + n), ptr);
          f.pos += n;
          done += n;
          if (n < len) break;
        }
        e.view.setUint32(nread, done, true);
        return OK;
      },
      fd_write(fd, iovs, count, nwritten) {
        const f = e.fds.get(fd);
        if (!f && fd !== 1 && fd !== 2) return BADF;
        let done = 0;
        for (let k = 0; k < count; k++) {
          const ptr = e.view.getUint32(iovs + 8 * k, true), len = e.view.getUint32(iovs + 8 * k + 4, true);
          if (!f) {
            // What the module says (a panic, say) is kept for the error of the call.
            e.log += e.text(ptr, len);
          } else {
            const node = f.node;
            if (f.append) f.pos = node.size;
            const end = f.pos + len;
            if (end > node.data.length) {
              const grown = new Uint8Array(Math.max(end, node.data.length * 2, 4096));
              grown.set(node.data.subarray(0, node.size));
              node.data = grown;
            }
            node.data.set(e.bytes.subarray(ptr, ptr + len), f.pos);
            f.pos = end;
            node.size = Math.max(node.size, end);
            node.time = Date.now();
            e.files.touched(f.path);
          }
          done += len;
        }
        e.view.setUint32(nwritten, done, true);
        return OK;
      },
      fd_readdir(fd, buf, len, cookie, used) {
        const f = e.fds.get(fd);
        if (!f || !f.node.kids) return BADF;
        const names = [...f.node.kids].sort();
        let at = 0;
        for (let k = Number(cookie); k < names.length; k++) {
          const name = new TextEncoder().encode(names[k]);
          const entry = new Uint8Array(24 + name.length);
          const v = new DataView(entry.buffer);
          v.setBigUint64(0, BigInt(k + 1), true);
          v.setUint32(16, name.length, true);
          v.setUint8(20, e.files.get(Files.norm(f.path + "/" + names[k])).kids ? DIR : FILE);
          entry.set(name, 24);
          const n = Math.min(entry.length, len - at);
          e.bytes.set(entry.subarray(0, n), buf + at);
          at += n;
          if (n < entry.length) break;
        }
        e.view.setUint32(used, at, true);
        return OK;
      },
      fd_seek(fd, offset, whence, out) {
        const f = e.fds.get(fd);
        if (!f) return BADF;
        const from = whence === 0 ? 0 : whence === 1 ? f.pos : f.node.size;
        const to = from + Number(offset);
        if (to < 0) return INVAL;
        f.pos = to;
        e.view.setBigUint64(out, BigInt(to), true);
        return OK;
      },
      path_create_directory(fd, ptr, len) {
        const path = e.path(fd, ptr, len);
        if (path === null) return BADF;
        if (e.files.get(path)) return EXIST;
        return e.files.add(path, { kids: new Set(), time: Date.now() });
      },
      path_filestat_get(fd, _flags, ptr, len, out) {
        const node = e.files.get(e.path(fd, ptr, len));
        if (!node) return NOENT;
        e.stat(out, node);
        return OK;
      },
      path_open(fd, _dirflags, ptr, len, oflags, _base, _inheriting, fdflags, out) {
        const path = e.path(fd, ptr, len);
        if (path === null) return BADF;
        let node = e.files.get(path);
        if (node && oflags & 4) return EXIST;
        if (!node) {
          if (!(oflags & 1)) return NOENT;
          node = { data: new Uint8Array(0), size: 0, time: Date.now() };
          const made = e.files.add(path, node);
          if (made !== OK) return made;
          e.files.touched(path);
        }
        if (oflags & 2 && !node.kids) return NOTDIR;
        if (oflags & 8 && !node.kids) {
          node.size = 0;
          e.files.touched(path);
        }
        e.fds.set(e.next, { path, node, pos: 0, append: (fdflags & 1) !== 0 });
        e.view.setUint32(out, e.next++, true);
        return OK;
      },
      path_remove_directory(fd, ptr, len) {
        const path = e.path(fd, ptr, len), node = e.files.get(path);
        if (!node) return NOENT;
        if (!node.kids) return NOTDIR;
        if (node.kids.size) return NOTEMPTY;
        e.files.remove(path);
        return OK;
      },
      path_rename(fd, ptr, len, toFd, toPtr, toLen) {
        const from = e.path(fd, ptr, len), to = e.path(toFd, toPtr, toLen);
        if (!e.files.get(from)) return NOENT;
        // With a directory goes all that is in it.
        for (const path of [...e.files.nodes.keys()].filter((p) => p === from || p.startsWith(from + "/"))) {
          const node = e.files.get(path);
          e.files.nodes.delete(path);
          e.files.nodes.set(to + path.slice(from.length), node);
          e.files.gone.add(path);
          e.files.written.delete(path);
          if (!node.kids) e.files.touched(to + path.slice(from.length));
        }
        e.files.get(Files.split(from)[0])?.kids.delete(Files.split(from)[1]);
        e.files.get(Files.split(to)[0])?.kids.add(Files.split(to)[1]);
        return OK;
      },
      path_unlink_file(fd, ptr, len) {
        const path = e.path(fd, ptr, len), node = e.files.get(path);
        if (!node) return NOENT;
        if (node.kids) return ISDIR;
        e.files.remove(path);
        return OK;
      },
      // A second name for a file: the same file under both (a state kept for undo shares
      // the files that do not change with the store, see `xl_engine::store::put`).
      path_link(fd, _flags, ptr, len, toFd, toPtr, toLen) {
        const from = e.path(fd, ptr, len), to = e.path(toFd, toPtr, toLen);
        const node = e.files.get(from);
        if (!node) return NOENT;
        if (node.kids) return ISDIR;
        if (e.files.get(to)) return EXIST;
        const made = e.files.add(to, node);
        if (made === OK) e.files.touched(to);
        return made;
      },
      poll_oneoff: () => NOSYS,
      proc_exit(code) {
        throw new Error("the module stopped with " + code);
      },
      sched_yield: () => OK,
    };
  }

  /// A message of the module's interface: JSON with byte strings attached ({"$b": i}).
  static encode(value) {
    const blobs = [];
    const walk = (v) => {
      if (v instanceof Uint8Array) return { $b: blobs.push(v) - 1 };
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
      return v;
    };
    const text = new TextEncoder().encode(JSON.stringify(walk(value)));
    const out = new Uint8Array(8 + text.length + blobs.reduce((n, b) => n + 4 + b.length, 0));
    const v = new DataView(out.buffer);
    v.setUint32(0, text.length, true);
    out.set(text, 4);
    let at = 4 + text.length;
    v.setUint32(at, blobs.length, true);
    at += 4;
    for (const b of blobs) {
      v.setUint32(at, b.length, true);
      out.set(b, at + 4);
      at += 4 + b.length;
    }
    return out;
  }
  static decode(data) {
    const v = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const n = v.getUint32(0, true);
    const value = JSON.parse(new TextDecoder().decode(data.subarray(4, 4 + n)));
    let at = 4 + n;
    const count = v.getUint32(at, true);
    at += 4;
    const blobs = [];
    for (let k = 0; k < count; k++) {
      const size = v.getUint32(at, true);
      blobs.push(data.slice(at + 4, at + 4 + size));
      at += 4 + size;
    }
    const walk = (x) => {
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === "object") {
        const keys = Object.keys(x);
        if (keys.length === 1 && keys[0] === "$b") return blobs[x.$b];
        return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y)]));
      }
      return x;
    };
    return walk(value);
  }

  async start(source) {
    const imports = {
      wasi_snapshot_preview1: this.wasi(),
      xl: {
        // What the module asks of a host with Python (the check of a port): not here.
        host_call: () => {
          this.pending = Engine.encode({ err: "this is not done in the browser" });
          return this.pending.length;
        },
        host_take: (ptr) => this.bytes.set(this.pending, ptr),
      },
    };
    const made = source instanceof Response ? await WebAssembly.instantiateStreaming(source, imports) : await WebAssembly.instantiate(source, imports);
    this.exports = made.instance.exports;
    this.memory = this.exports.memory;
    this.exports._initialize?.();
    this.files.mkdirs("/work");
    return this.call("init", [false, "/work"]);
  }

  /// One call of the module; its answer, or its error thrown.
  call(fn, args) {
    const message = Engine.encode({ fn, args });
    this.log = "";
    let packed;
    try {
      const ptr = this.exports.xl_alloc(message.length);
      this.bytes.set(message, ptr);
      packed = this.exports.xl_call(ptr, message.length);
    } catch (err) {
      throw new Error(`the engine stopped in ${fn}: ${this.log.trim() || err}`);
    }
    const at = Number(packed >> 32n), size = Number(packed & 0xffffffffn);
    const answer = Engine.decode(this.bytes.slice(at, at + size));
    this.exports.xl_free(at, size);
    if ("err" in answer) throw new Error(answer.err);
    return answer.ok;
  }
}

/// The files of the engine kept outside the page, in a place: a directory of the
/// browser ([Handles]) or a folder of the machine behind the bridge ([Far]). Where the
/// place keeps the history (`history`), what undo keeps (`.undo`: steps, journal,
/// versions) is kept with the data; with "versions" only what was kept under a name;
/// else it is of the session and stays in the page.
class Kept {
  constructor(place) {
    this.place = place;
    // What could not be written (no room, no leave, open in Excel): the files with what
    // they were when it failed. It is tried again with each save.
    this.owed = new Map();
  }
  static skip(path, history) {
    const parts = path.split("/"), at = parts.indexOf(".undo");
    if (path.includes(".new~")) return true;
    if (at < 0) return false;
    // (Scratch places of a call are never kept.)
    if (history === "versions") return parts.length > at + 1 && parts[at + 1] !== "versions";
    return !history || (parts[at + 1] ?? "").startsWith("try") || parts[at + 1] === "file";
  }
  /// Everything kept, into the files of the engine under `base`.
  async load(files, base) {
    files.mkdirs(base);
    await this.place.into(files, base);
    files.written.clear();
    files.gone.clear();
    // What another program wrote or took away meanwhile holds.
    for (const [path, node] of this.owed) if (files.get(path) !== node) this.owed.delete(path);
  }
  /// What changed in the files of the engine under `base`, written out. Fails if one of
  /// the files changed since the last save could not be; the others are written.
  async save(files, base) {
    const inside = (p) => p.startsWith(base + "/") && !Kept.skip(p, this.place.history);
    const fresh = new Set([...files.gone, ...files.written].filter(inside));
    const all = new Set([...this.owed.keys(), ...fresh]);
    files.gone.clear();
    files.written.clear();
    this.owed.clear();
    const failed = [];
    let why = null;
    const keep = async (path, act) => {
      try {
        await act();
      } catch (e) {
        this.owed.set(path, files.get(path));
        if (fresh.has(path)) {
          failed.push(path.slice(base.length + 1));
          why ??= e;
        }
      }
    };
    // (The history last: a state of it stands for files that are there.)
    const late = (p) => (p.includes("/.undo/") ? 1 : 0);
    for (const path of [...all].filter((p) => files.get(p)).sort((a, b) => late(a) - late(b))) {
      const node = files.get(path);
      if (node.kids) continue;
      // (Not while a file of its own store is still owed.)
      if (late(path) && [...this.owed.keys()].some((p) => p.startsWith(path.slice(0, path.indexOf("/.undo/") + 1)))) this.owed.set(path, node);
      else await keep(path, () => this.place.write(path.slice(base.length + 1), node.data.subarray(0, node.size)));
    }
    for (const path of [...all].filter((p) => !files.get(p)).sort((a, b) => b.length - a.length)) await keep(path, () => this.place.remove(path.slice(base.length + 1)));
    if (why) throw new Error(`${failed.join(", ")}: ${why.message ?? why}`);
  }
}

/// A directory of the browser's own store for this site (`own`), or a folder of the
/// machine the person chose.
class Handles {
  constructor(root, own) {
    this.root = root;
    // The history is kept with the data here.
    this.history = true;
    // The browser's own store is written through handles that only a worker has.
    this.own = own;
  }
  async dir(path, create) {
    let at = this.root;
    for (const part of path.split("/").filter((p) => p)) at = await at.getDirectoryHandle(part, { create });
    return at;
  }
  async into(files, base) {
    const walk = async (dir, path) => {
      for await (const [name, handle] of dir.entries()) {
        if (handle.kind === "directory") {
          files.mkdirs(`${path}/${name}`);
          await walk(handle, `${path}/${name}`);
        } else {
          files.write(`${path}/${name}`, new Uint8Array(await (await handle.getFile()).arrayBuffer()));
        }
      }
    };
    await walk(this.root, base);
  }
  async remove(path) {
    const [dir, name] = Files.split("/" + path);
    try {
      await (await this.dir(dir, false)).removeEntry(name, { recursive: true });
    } catch (_) {
      // It was never kept, or went with its directory.
    }
  }
  async write(path, bytes) {
    const [dir, name] = Files.split("/" + path);
    const handle = await (await this.dir(dir, true)).getFileHandle(name, { create: true });
    if (this.own) {
      const access = await handle.createSyncAccessHandle();
      access.truncate(0);
      access.write(bytes, { at: 0 });
      access.flush();
      access.close();
    } else {
      const out = await handle.createWritable();
      await out.write(bytes);
      await out.close();
    }
  }
}

/// A folder of the machine behind the bridge (`xl.py`, at `url`): the folder is where
/// the files are. The engine's files follow it (`into` takes what changed there since
/// last time), and the content of a file is fetched when the engine first reads it.
class Far {
  constructor(url, folder) {
    this.url = new URL(`../files/${folder}/`, url).href;
    // The steps of undo are of the session, what was kept under a name stays.
    this.history = "versions";
    this.seen = new Map();
  }
  static asked = { "X-Xl": "1" };
  at(path) {
    return this.url + path.split("/").map(encodeURIComponent).join("/");
  }
  /// The content of a file, at once (a worker may wait for an answer).
  read(path) {
    const ask = new XMLHttpRequest();
    ask.open("GET", this.at(path), false);
    ask.responseType = "arraybuffer";
    ask.send();
    if (ask.status !== 200) throw new Error(`the file ${path} could not be read: ${ask.status}`);
    return new Uint8Array(ask.response);
  }
  async into(files, base) {
    const answer = await fetch(this.url);
    if (!answer.ok) throw new Error(await answer.text());
    const now = new Map((await answer.json()).map(([path, size, time]) => [path, `${size} ${time}`]));
    for (const path of [...this.seen.keys()].filter((p) => !now.has(p)).sort((a, b) => b.length - a.length)) files.remove(`${base}/${path.replace(/\/$/, "")}`);
    for (const [path, stamp] of now) {
      if (this.seen.get(path) === stamp) continue;
      const full = `${base}/${path}`;
      if (path.endsWith("/")) files.mkdirs(full);
      else {
        const [size, time] = stamp.split(" ").map(Number);
        files.mkdirs(Files.split(full)[0]);
        files.nodes.delete(full);
        files.add(full, Files.later(size, Math.floor(time / 1000), () => this.read(path)));
      }
    }
    this.seen = now;
  }
  async remove(path) {
    const answer = await fetch(this.at(path), { method: "DELETE", headers: Far.asked });
    if (!answer.ok) throw new Error(await answer.text());
    for (const p of [...this.seen.keys()]) if (p === path || p === path + "/" || p.startsWith(path + "/")) this.seen.delete(p);
  }
  async write(path, bytes) {
    const answer = await fetch(this.at(path), { method: "PUT", headers: Far.asked, body: bytes.slice() });
    if (!answer.ok) throw new Error(await answer.text());
    const [size, time] = await answer.json();
    this.seen.set(path, `${size} ${time}`);
  }
}

if (typeof self !== "undefined" && typeof importScripts === "function") {
  const engine = new Engine();
  let kept = null;
  // One writing out at a time, each after what was asked before it.
  let saving = Promise.resolve();
  // What cannot be written out is said to the page (the person should know).
  // (The answer: why something could not be, or null.)
  const save = () => {
    const done = saving
      .then(() => kept?.save(engine.files, "/work"))
      .then(() => null)
      .catch((err) => {
        console.error("the files could not be kept:", err);
        const why = String(err.message ?? err);
        self.postMessage({ saveError: why });
        return why;
      });
    saving = done;
    return done;
  };
  // One tab changes a folder, others beside it read only: each tab holds its own copy of
  // the files, so two that changed one folder would undo each other's changes. The tab
  // that mounted a folder first holds it (a lock of the browser) until it goes elsewhere.
  let letGo = null;
  const holdFolder = async (name) => {
    letGo?.();
    letGo = null;
    if (!name || !self.navigator?.locks) return true;
    const held = await new Promise((said) => {
      self.navigator.locks.request("excelinator:" + name, { ifAvailable: true }, (lock) => {
        if (!lock) return said(false);
        said(true);
        return new Promise((go) => (letGo = go));
      });
    });
    engine.call("read_only", [!held]);
    return held;
  };
  // The workspace is what is kept in `place` from now on (and nothing of before).
  const mount = async (place) => {
    await saving;
    for (const name of engine.files.list("/work") ?? []) {
      for (const path of [...engine.files.nodes.keys()].filter((p) => p === `/work/${name}` || p.startsWith(`/work/${name}/`))) engine.files.nodes.delete(path);
      engine.files.get("/work").kids.delete(name);
    }
    kept = new Kept(place);
    await kept.load(engine.files, "/work");
  };
  // The folder of the machine behind the bridge that is the workspace now.
  let far = null;
  const use = async (url, folder) => {
    if (folder === far) return false;
    await mount(new Far(url, folder));
    far = folder;
    engine.call("mcp_launch", [["--http", "127.0.0.1:1", "--workspace", "/work", "--token", folder, "--public-url", new URL(url).origin]]);
    return true;
  };
  // What the bridge asks, one line of the server (MCP) after the other, for as long as
  // the page is open: on the folder as it is now, and what changed is written into it.
  // Of several tabs beside one bridge the last one opened does it (it takes the lock
  // from the one before, which reads only from then on: see holdFolder).
  const attend = async (url) => {
    const lost = new AbortController();
    if (self.navigator?.locks) {
      await new Promise((go) => {
        self.navigator.locks
          .request("excelinator:bridge " + url, { steal: true }, () => {
            go();
            return new Promise(() => {});
          })
          .catch(() => {
            lost.abort();
            engine.call("read_only", [true]);
            self.postMessage({ readOnly: true });
          });
      });
    }
    while (!lost.signal.aborted) {
      let job;
      try {
        const answer = await fetch(url + "next", { method: "POST", headers: Far.asked, signal: lost.signal });
        if (!answer.ok) throw new Error(await answer.text());
        job = await answer.json();
      } catch (_) {
        if (lost.signal.aborted) return;
        await new Promise((go) => setTimeout(go, 1000));
        continue;
      }
      if (!job.id) continue;
      const answer = { id: job.id };
      try {
        if (!(await use(url, job.folder))) {
          await saving;
          await kept.load(engine.files, "/work");
        }
        answer.reply = engine.call("mcp_line", [job.line]);
        const why = await save();
        if (why) answer.err = `done, but not written into the folder (is the file open in another program?): ${why}`;
      } catch (err) {
        answer.err = String(err.message ?? err);
      }
      await fetch(url + "done", { method: "POST", headers: Far.asked, body: JSON.stringify(answer) }).catch(() => {});
      self.postMessage({ changed: job.path });
    }
  };
  self.onmessage = async ({ data: m }) => {
    try {
      let ok;
      switch (m.kind) {
        case "init":
          // (Each step of undo is a whole copy in the browser: the history takes at most
          // this much there, besides its 200 steps.)
          engine.env = { XL_UNDO_BYTES: String(m.undoBytes ?? 100000000), XL_WHOLE_COPIES: "1" };
          ok = await engine.start(await fetch(m.wasm));
          break;
        case "call":
          ok = engine.call(m.fn, m.args);
          break;
        case "write":
          engine.files.write(m.path, m.bytes);
          break;
        case "read":
          ok = engine.files.read(m.path);
          break;
        case "list":
          ok = engine.files.list(m.path);
          break;
        case "remove":
          engine.files.remove(Files.norm(m.path));
          break;
        case "mount": {
          const root = m.folder ?? (await (await navigator.storage.getDirectory()).getDirectoryHandle(m.name, { create: true }));
          if (m.clear) for await (const name of root.keys()) await root.removeEntry(name, { recursive: true });
          const alone = await holdFolder(m.name ?? (m.folder ? "folder:" + m.folder.name : null));
          await mount(new Handles(root, !m.folder));
          ok = engine.files.list("/work");
          // (A tab beside the one that changes the folder says so: the page shows it.)
          if (!alone) self.postMessage({ readOnly: true });
          break;
        }
        case "attend":
          if (m.folder) await use(m.url, m.folder);
          attend(m.url);
          break;
        case "saved":
          // Done when all that changed is written out.
          await saving;
          break;
        default:
          throw new Error("no such message: " + m.kind);
      }
      self.postMessage({ id: m.id, ok: ok ?? null });
      save();
    } catch (err) {
      self.postMessage({ id: m.id, err: String(err.message ?? err) });
    }
  };
} else if (typeof module !== "undefined") {
  module.exports = { Engine, Files };
}
