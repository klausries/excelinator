"""xlcells as WebAssembly: one module (`xlcells.wasm`) for every processor and system.

The module holds what is otherwise built for each machine (reading and writing
workbooks, the formula engine, regions, stores, the MCP server). `wasmtime` runs it;
nothing is compiled on the machine that uses it. What the module cannot do itself,
this side does for it:

* files: the module sees the machine's files (a drive ``C:`` as ``/c``); paths go
  in and come out as this machine writes them, the module turns them around;
* Polars: the engine's plans run on the Polars installed here (`xlcells._polars_shim`),
  which also reads and writes the Parquet files of stores.

`call(name, args)` is one call of the module; `slim` and `engine` give it the shape of
the native modules it stands in for (`xlcells._xlcells`, `xlcells_engine._engine`).
Messages (see `bindings/wasm/src/rpc.rs`) are JSON with byte strings attached: bytes
stand as ``{"$b": i}``, dataframes as ``{"$f": i}`` (an Arrow IPC stream).
"""
import io
import json
import os
import struct
import threading
from pathlib import Path

FILE = Path(__file__).with_name("xlcells.wasm")


class EngineError(RuntimeError):
    """The module stopped (a fault in it); it is started anew for the next call, and
    objects held in it (workbooks read, writers) are gone."""


def _polars():
    try:
        import polars
    except ImportError:
        raise ImportError("xlcells needs the polars package for this (uv pip install polars)") from None
    return polars


def _to_ipc(frame):
    pl = _polars()
    from .._arrow_compat import prepare

    if not isinstance(frame, pl.DataFrame):
        frame = pl.DataFrame(frame)
    buf = io.BytesIO()
    prepare(frame).write_ipc_stream(buf)
    return buf.getvalue()


def _from_ipc(data):
    return _polars().read_ipc_stream(io.BytesIO(data))


def encode(value, blobs=None):
    """A message: `value` as JSON, bytes and dataframes in it attached."""
    blobs = [] if blobs is None else blobs

    def walk(v):
        if isinstance(v, (bytes, bytearray, memoryview)):
            blobs.append(bytes(v))
            return {"$b": len(blobs) - 1}
        if isinstance(v, (list, tuple)):
            return [walk(x) for x in v]
        if isinstance(v, dict):
            return {k: walk(x) for k, x in v.items()}
        if isinstance(v, os.PathLike):
            return os.fspath(v)
        if hasattr(v, "__arrow_c_stream__") or type(v).__module__.split(".")[0] == "polars":
            blobs.append(_to_ipc(v))
            return {"$f": len(blobs) - 1}
        return v

    text = json.dumps(walk(value), allow_nan=False).encode()
    parts = [struct.pack("<I", len(text)), text, struct.pack("<I", len(blobs))]
    for b in blobs:
        parts += [struct.pack("<I", len(b)), b]
    return b"".join(parts)


def decode(data):
    """A message as (JSON with attachments in place, the raw attachments)."""
    n = struct.unpack_from("<I", data, 0)[0]
    value = json.loads(bytes(data[4 : 4 + n]))
    at = 4 + n
    count = struct.unpack_from("<I", data, at)[0]
    at += 4
    blobs = []
    for _ in range(count):
        size = struct.unpack_from("<I", data, at)[0]
        blobs.append(bytes(data[at + 4 : at + 4 + size]))
        at += 4 + size

    def walk(v):
        if isinstance(v, list):
            return [walk(x) for x in v]
        if isinstance(v, dict):
            if len(v) == 1 and "$b" in v:
                return blobs[v["$b"]]
            if len(v) == 1 and "$f" in v:
                return _from_ipc(blobs[v["$f"]])
            return {k: walk(x) for k, x in v.items()}
        return v

    return walk(value), blobs


def _drives():
    """Where the module sees this machine's files: (directory here, name there)."""
    if os.name != "nt":
        return [("/", "/")]
    letters = [d[0] for d in os.listdrives()] if hasattr(os, "listdrives") else [c for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" if os.path.exists(c + ":\\")]
    return [(c.upper() + ":\\", "/" + c.lower()) for c in letters]


_HELD = {}


def _hold(folder, alone, on):
    """Hold a store for a call of the module, as the engine does where it runs natively
    (crates/xl-engine/src/store.rs, hold): a lock of the operating system on
    ``.undo/.lock`` of the store, of the same kind (flock on Unix, a locked byte on
    Windows), so the two exclude each other. True if held; False where nothing can be held
    (a reader of a store without a lock file)."""
    import time

    path = os.path.join(folder, ".undo", ".lock")
    if not on:
        fd = _HELD.pop((folder, alone), None)
        if fd is not None:
            _unlock(fd)
            os.close(fd)
        return False
    try:
        if alone:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            fd = os.open(path, os.O_RDWR | os.O_CREAT, 0o644)
        else:
            fd = os.open(path, os.O_RDONLY)
    except OSError:
        if alone:
            raise ValueError("{0} cannot be changed here: its folder cannot be written".format(folder)) from None
        return False
    patience = float(os.environ.get("XL_LOCK_WAIT", "30"))
    start = time.monotonic()

    def waited(fd):
        while not _try_lock(fd, alone):
            if time.monotonic() - start > patience:
                return False
            time.sleep(0.02)
        return True

    # Through the door first (``.undo/.door``, as the engine does): held by who changes
    # until the store is his, passed by who reads.
    try:
        door = os.open(os.path.join(folder, ".undo", ".door"), (os.O_RDWR | os.O_CREAT) if alone else os.O_RDONLY, 0o644)
    except OSError:
        door = None
    through = door is None or waited(door)
    if door is not None and through and not alone:
        _unlock(door)
    held = through and waited(fd)
    if door is not None:
        if through and alone:
            _unlock(door)
        os.close(door)
    if not held:
        os.close(fd)
        try:
            with open(os.path.join(folder, ".undo", ".holder"), encoding="utf-8") as f:
                who, _, since = f.read().partition("\t")
        except OSError:
            who, since = "", ""
        ago = max(0, int(time.time()) - int(since)) if since.strip().isdigit() else 0
        raise ValueError("held by {0} for {1} s: try again in a moment".format(who.strip() or "another program", ago))
    _HELD[(folder, alone)] = fd
    return True


def _try_lock(fd, alone):
    if os.name == "nt":
        import msvcrt

        try:
            os.lseek(fd, 0, os.SEEK_SET)
            msvcrt.locking(fd, msvcrt.LK_NBLCK if alone else msvcrt.LK_NBRLCK, 1)
            return True
        except OSError:
            return False
    import fcntl

    try:
        fcntl.flock(fd, (fcntl.LOCK_EX if alone else fcntl.LOCK_SH) | fcntl.LOCK_NB)
        return True
    except OSError:
        return False


def _unlock(fd):
    if os.name == "nt":
        import msvcrt

        try:
            os.lseek(fd, 0, os.SEEK_SET)
            msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
        except OSError:
            pass
        return
    import fcntl

    fcntl.flock(fd, fcntl.LOCK_UN)


def _host(name, args, blobs):
    """What the module asks of this side: Polars and files."""
    from .. import _polars_shim as shim

    if name == "run_plan":
        key, plan = args
        return {"ok": None}, [_to_ipc(shim.run(key, plan, _from_ipc(blobs[0])))]
    if name == "write_parquet":
        path, key, note = args
        shim.write_parquet(path, _from_ipc(blobs[0]), key, note)
        return {"ok": None}, []
    if name == "read_parquet":
        return {"ok": None}, [_to_ipc(shim.read_parquet(args[0]))]
    if name == "read_note":
        return {"ok": shim.read_note(args[0], args[1])}, []
    if name == "types":
        return {"ok": shim.types(args[0])}, []
    if name == "kind_of":
        return {"ok": shim.kind_of(args[0])}, []
    if name == "retype":
        shim.retype(*args)
        return {"ok": None}, []
    if name == "expressions":
        return {"ok": shim.expressions(*args)}, []
    if name == "reshape":
        shim.reshape(*args)
        return {"ok": None}, []
    if name == "misfits":
        return {"ok": shim.misfits(*args)}, []
    if name == "derive":
        return {"ok": shim.derive(args[0], [tuple(s) for s in args[1]], *args[2:])}, []
    if name == "check_port":
        from .._port_check import differing

        return {"ok": differing(args[0])}, []
    if name == "hold":
        return {"ok": _hold(*args)}, []
    if name == "polars_version":
        return {"ok": shim.version()}, []
    raise ValueError("the module asked for {0!r}, which this side does not do".format(name))


class Runtime:
    """The module, started: one instance, one call at a time."""

    #: Why the module runs in the interpreter instead of compiled, if it does.
    fallback = None

    def _compile(self, target=None):
        """The engine and the module, compiled for this machine or (`target`
        ``pulley64``) for wasmtime's interpreter."""
        wasmtime = self.wasmtime
        config = wasmtime.Config()
        # Compiled once per version of the module, then taken from the cache.
        try:
            config.cache = True
        except Exception:
            pass
        if target:
            config.target = target
        self.target = target or "native"
        self.engine = wasmtime.Engine(config)
        self.module = wasmtime.Module.from_file(self.engine, str(FILE))

    def __init__(self):
        try:
            import wasmtime
        except ImportError:
            raise ImportError("xlcells needs the wasmtime package to run its engine (uv pip install wasmtime)") from None
        self.wasmtime = wasmtime
        target = os.environ.get("XLCELLS_WASM_TARGET")
        try:
            self._compile(target)
        except Exception as e:
            if target:
                raise
            # A machine that allows no code made at run time (a policy against
            # executable memory): the module runs in wasmtime's interpreter, slower.
            self._compile("pulley64")
            self.fallback = "{0}: {1}".format(type(e).__name__, str(e).splitlines()[0] if str(e) else "")
        self.lock = threading.RLock()
        #: Objects of the module no longer used here, to be dropped before the next call
        #: (not at once: that may be in the middle of a call).
        self.dropped = []
        #: Counts the starts of the module: objects of an earlier start are gone.
        self.generation = 0
        #: How the server was launched, to launch it again in a module started anew.
        self._launch = None
        self._start()

    def _start(self):
        wt = self.wasmtime
        linker = wt.Linker(self.engine)
        linker.define_wasi()
        i32 = wt.ValType.i32()
        linker.define_func("xl", "host_call", wt.FuncType([i32, i32], [i32]), self._host_call, access_caller=True)
        linker.define_func("xl", "host_take", wt.FuncType([i32], []), self._host_take, access_caller=True)
        store = wt.Store(self.engine)
        wasi = wt.WasiConfig()
        wasi.inherit_stderr()
        # The settings of the engine (XL_UNDO_BYTES, XL_NO_CLONE, …) as the program has them.
        wasi.env = [(k, v) for k, v in os.environ.items() if k.startswith("XL_")]
        for here, there in _drives():
            try:
                wasi.preopen_dir(here, there)
            except Exception:  # a drive without a disc, a network drive not there
                pass
        store.set_wasi(wasi)
        instance = linker.instantiate(store, self.module)
        exports = instance.exports(store)
        self.store = store
        self.memory = exports["memory"]
        self._alloc, self._free, self._xl_call = exports["xl_alloc"], exports["xl_free"], exports["xl_call"]
        try:
            exports["_initialize"](store)
        except KeyError:
            pass
        self._pending = b""
        self.generation += 1
        self.call("init", [os.name == "nt", os.getcwd()])

    def _restart(self):
        """The module anew after it stopped: the stores it held are let go of, and the
        server runs again as it was launched."""
        for fd in _HELD.values():
            _unlock(fd)
            os.close(fd)
        _HELD.clear()
        launch, self._launch = self._launch, None
        self._start()
        if launch is not None:
            self.call("mcp_launch", launch)

    # Addresses come as signed numbers: from 2 GiB on they are negative.
    def _host_call(self, caller, ptr, length):
        ptr, length = ptr & 0xFFFFFFFF, length & 0xFFFFFFFF
        data = self.memory.read(caller, ptr, ptr + length)
        try:
            request, blobs = decode(data)
            answer, out = _host(request["fn"], request["args"], [b for b in blobs])
        except Exception as e:  # the module is told; it fails the call it is in
            answer, out = {"err": "{0}: {1}".format(type(e).__name__, e)}, []
        self._pending = encode(answer, list(out))
        return len(self._pending)

    def _host_take(self, caller, ptr):
        self.memory.write(caller, self._pending, ptr & 0xFFFFFFFF)
        self._pending = b""

    def call(self, name, args=()):
        """One call of the module; its answer, or the error it gave as ValueError."""
        with self.lock:
            while self.dropped:
                number = self.dropped.pop()
                self.call("drop", [number])
            message = encode({"fn": name, "args": list(args)})
            try:
                ptr = self._alloc(self.store, len(message)) & 0xFFFFFFFF
                self.memory.write(self.store, message, ptr)
                packed = self._xl_call(self.store, ptr, len(message))
            except (self.wasmtime.Trap, self.wasmtime.WasmtimeError) as e:
                self._restart()
                raise EngineError("the engine stopped in {0} ({1}); it was started anew".format(name, str(e).splitlines()[0])) from None
            at, size = (packed >> 32) & 0xFFFFFFFF, packed & 0xFFFFFFFF
            data = self.memory.read(self.store, at, at + size)
            self._free(self.store, at, size)
        answer, _ = decode(data)
        if "err" in answer:
            raise ValueError(answer["err"])
        if name == "mcp_launch":
            self._launch = list(args)
        return answer["ok"]


_runtime = None
_made = threading.Lock()


def runtime():
    """The module, started once per process."""
    global _runtime
    if _runtime is None:
        with _made:
            if _runtime is None:
                _runtime = Runtime()
    return _runtime


def call(name, *args):
    return runtime().call(name, args)


def tuples(v):
    """Lists inside lists as tuples, as the native modules give them."""
    if isinstance(v, list):
        return tuple(tuples(x) for x in v)
    if isinstance(v, dict):
        return {k: tuples(x) for k, x in v.items()}
    return v


def outer(v):
    """A list whose items are tuples (see `tuples`)."""
    return [tuples(x) for x in v] if isinstance(v, list) else v


class Held:
    """An object held in the module under a number (a writer, a workbook read)."""

    kind = ""

    def __init__(self, *args):
        rt = runtime()
        self._generation = rt.generation
        self._number = rt.call(self.kind + "_new", args)

    def _call(self, *args):
        rt = runtime()
        if rt.generation != self._generation:
            raise EngineError("this object was held by the engine before it was started anew; make it again")
        return rt.call(self.kind + "_call", (self._number,) + args)

    def __del__(self):
        rt = _runtime
        if rt is not None and hasattr(self, "_number") and rt.generation == self._generation:
            rt.dropped.append(self._number)
