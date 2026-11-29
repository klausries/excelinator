#!/usr/bin/env python3
"""excelinator for an agent on this machine, with nothing to install: the work is done
by the excelinator page in a browser here (its engine is a WebAssembly module in the
page), and this program is the bridge to it. It needs Python 3.8 or later and nothing
else.

    xl.py tools [NAME]              the tools (of one: all it says and its arguments)
    xl.py call NAME [JSON]          one tool, e.g. xl.py call open_workbook '{"path": "a.xlsx"}'
                                    (JSON may be - for stdin, or key=value ...)
    xl.py mcp                       an MCP server on stdin and stdout, the same tools
    xl.py open                      show the page, on the folder
    xl.py stop                      end the service in the background

    --folder DIR   the folder the tools work in (default: where the command runs);
                   a workbook is named by its file name in it
    --port N       the port of the page on 127.0.0.1 (default 8790)

The first command starts a small service in the background (`xl.py serve`) that hands
the page to the browser, passes the calls on to it and gives it the files of the
folder; it ends by itself half an hour after the page was closed. The page is fetched
once from the release (or taken from XL_SITE: a folder, or the address of a zip).
"""
import hashlib
import json
import os
import queue
import secrets
import select
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VERSION = "0.1.0.dev2"  # the release whose page this is the bridge of
SITE = "https://github.com/klausries/excelinator/releases/download/v%s/excelinator-%s-site.zip" % (VERSION, VERSION)
HOME = Path(os.environ.get("XL_HOME") or Path.home() / ".cache" / "excelinator")
MOST = 20000  # files of a folder
KINDS = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".png": "image/png", ".json": "application/json"}


class Sorry(Exception):
    """What went wrong, said to the one who asked."""


def site():
    """The folder with the page: XL_SITE, or the release's, fetched once."""
    source = os.environ.get("XL_SITE") or SITE
    if "://" not in source:
        if not (Path(source) / "index.html").is_file():
            raise Sorry("XL_SITE=%s is not a folder with the page (no index.html)" % source)
        return Path(source)
    kept = HOME / ("site-" + hashlib.sha256(source.encode()).hexdigest()[:12])
    if not (kept / "index.html").is_file():
        print("fetching the page (once): %s" % source, file=sys.stderr)
        HOME.mkdir(parents=True, exist_ok=True)
        packed = HOME / (kept.name + ".zip")
        try:
            with urllib.request.urlopen(source, timeout=120) as answer, open(packed, "wb") as out:
                shutil.copyfileobj(answer, out)
        except (OSError, urllib.error.URLError) as why:
            raise Sorry("the page could not be fetched from %s: %s. Fetch the zip another way, unpack it and name the folder in XL_SITE." % (source, why))
        fresh = HOME / (kept.name + ".new")
        shutil.rmtree(fresh, ignore_errors=True)
        with zipfile.ZipFile(packed) as z:
            z.extractall(fresh)
        packed.unlink()
        # The zip of a release holds the page in a folder of its own.
        inner = [d for d in fresh.iterdir() if (d / "index.html").is_file()]
        (fresh if (fresh / "index.html").is_file() else inner[0] if inner else fresh).replace(kept)
        shutil.rmtree(fresh, ignore_errors=True)
        if not (kept / "index.html").is_file():
            raise Sorry("what came from %s is not the page (no index.html in it)" % source)
    return kept


def stamp(path):
    s = path.stat()
    return [s.st_size, s.st_mtime_ns // 1000]


def listing(root):
    """What is in a folder: [path, size, time] of each file, [path/, 0, 0] of each
    directory; not what is hidden (.git, .undo) or node_modules."""
    out = []
    for at, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d not in ("node_modules", "__pycache__"))
        rel = Path(at).relative_to(root).as_posix()
        rel = "" if rel == "." else rel + "/"
        out += [[rel + d + "/", 0, 0] for d in dirs]
        for name in sorted(files):
            try:
                out.append([rel + name] + stamp(Path(at) / name))
            except OSError:
                pass
        if len(out) > MOST:
            raise Sorry("the folder %s has more than %d files: work in a smaller one (--folder DIR)" % (root, MOST))
    return out


class Hub:
    """The service: the page, the lines of agents on their way to it, the files of
    their folders."""

    def __init__(self, port, site, idle):
        self.port, self.site, self.idle = port, site, idle
        self.secret = secrets.token_urlsafe(24)
        self.folders = {}  # id -> Path, as agents named them
        self.latest = None
        self.jobs = queue.Queue()
        self.answers = {}  # id of a job -> [Event, answer]
        self.pages = 0  # pages waiting for a line now
        self.seen, self.used = 0.0, time.time()  # a page last asked; anything last happened
        self.opened = 0.0
        self.lock = threading.Lock()

    def folder(self, path):
        root = Path(path).resolve()
        if not root.is_dir():
            raise Sorry("no such folder: %s" % root)
        key = hashlib.sha256(str(root).encode()).hexdigest()[:20]
        self.folders[key] = root
        self.latest = key
        return key

    def inside(self, key, rel):
        """A path of the page's as a path of the machine; only inside a folder an agent named."""
        root = self.folders.get(key)
        if root is None:
            raise Sorry("no such folder")
        path = (root / rel).resolve()
        if path != root and root not in path.parents:
            raise Sorry("outside the folder")
        return root, path

    def page(self):
        """Waits for a page to serve the line; opens one if there is none."""
        if self.pages or time.time() - self.seen < 3:
            return
        url = "http://127.0.0.1:%d/" % self.port
        if os.environ.get("XL_BROWSER") != "none" and time.time() - self.opened > 60:
            self.opened = time.time()
            webbrowser.open(url)
        until = time.time() + float(os.environ.get("XL_WAIT") or 90)
        while not self.pages:
            if time.time() > until:
                raise Sorry("no page is open to do the work: open %s in a browser on this machine (Chrome, Edge, Firefox or Safari) and leave it open, then ask again" % url)
            time.sleep(0.1)

    def line(self, folder, line):
        """One line of the server (MCP) done by the page on a folder; its reply (None for a notice)."""
        key = self.folder(folder)
        self.page()
        with self.lock:
            job = secrets.token_hex(8)
            self.answers[job] = [threading.Event(), None]
        self.jobs.put({"id": job, "folder": key, "path": str(self.folders[key]), "line": line})
        done, _ = self.answers[job]
        if not done.wait(float(os.environ.get("XL_PATIENCE") or 900)):
            del self.answers[job]
            raise Sorry("the page did not answer (is its tab still open?)")
        answer = self.answers.pop(job)[1]
        if answer.get("err"):
            raise Sorry(answer["err"])
        return answer.get("reply")

    def serve(self):
        hub = self
        hosts = {"127.0.0.1:%d" % self.port, "localhost:%d" % self.port}

        class Handler(BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def log_message(self, *_):
                pass

            def send(self, status, body=b"", kind="application/json"):
                if not isinstance(body, bytes):
                    body = (body if kind == "text/plain" else json.dumps(body)).encode()
                self.send_response(status)
                self.send_header("Content-Type", kind)
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(body)

            def body(self):
                return self.rfile.read(int(self.headers.get("Content-Length") or 0))

            def gone(self):
                """The other side hung up."""
                try:
                    return bool(select.select([self.connection], [], [], 0)[0]) and not self.connection.recv(1, 2)  # 2: MSG_PEEK
                except OSError:
                    return True

            def answer(self):
                hub.used = time.time()
                path = urllib.request.unquote(self.path.split("?")[0])
                # Only this machine's own page and programs: not a page of another site
                # (its Origin), not a name that was made to point here (its Host), and
                # nothing but reading without the header a page of another site cannot send.
                origin = self.headers.get("Origin")
                if self.headers.get("Host") not in hosts or (origin and origin.split("://")[-1] not in hosts):
                    return self.send(403, "not from here", "text/plain")
                if self.command not in ("GET", "HEAD") and not self.headers.get("X-Xl"):
                    return self.send(403, "not from here", "text/plain")
                try:
                    if path.startswith("/bridge/"):
                        return self.bridge(path[8:])
                    if path.startswith("/files/"):
                        key, _, rel = path[7:].partition("/")
                        return self.files(key, rel)
                    if self.command not in ("GET", "HEAD"):
                        return self.send(405)
                    part = (hub.site / (path.lstrip("/") or "index.html")).resolve()
                    if hub.site.resolve() not in part.parents or not part.is_file():
                        return self.send(404, "no such part of the page", "text/plain")
                    self.send(200, part.read_bytes(), KINDS.get(part.suffix, "application/octet-stream"))
                except Sorry as why:
                    self.send(400, str(why), "text/plain")
                except (BrokenPipeError, ConnectionResetError):
                    pass

            do_GET = do_HEAD = do_POST = do_PUT = do_DELETE = answer

            def bridge(self, what):
                if what == "hello":
                    return self.send(200, {"bridge": "excelinator", "version": VERSION, "folder": hub.latest, "path": str(hub.folders.get(hub.latest) or "")})
                if what == "next":
                    # The page waits here for a line; it comes back soon if there is none.
                    hub.pages += 1
                    try:
                        until = time.time() + 20
                        while time.time() < until and not self.gone():
                            try:
                                job = hub.jobs.get(timeout=0.2)
                            except queue.Empty:
                                continue
                            if self.gone():
                                hub.jobs.put(job)
                                return
                            return self.send(200, job)
                        return self.send(200, {})
                    finally:
                        hub.pages -= 1
                        hub.seen = time.time()
                if what == "done":
                    said = json.loads(self.body())
                    waiting = hub.answers.get(said.get("id"))
                    if waiting:
                        waiting[1] = said
                        waiting[0].set()
                    return self.send(200, {})
                # What only a program of this machine may ask (it can read the secret).
                if self.headers.get("X-Xl") != hub.secret:
                    return self.send(403, "not from here", "text/plain")
                if what == "line":
                    asked = json.loads(self.body())
                    return self.send(200, {"reply": hub.line(asked["folder"], asked["line"])})
                if what == "folder":
                    return self.send(200, {"folder": hub.folder(json.loads(self.body())["folder"])})
                if what == "stop":
                    self.send(200, {})
                    return threading.Thread(target=server.shutdown).start()
                self.send(404)

            def files(self, key, rel):
                root, path = hub.inside(key, rel)
                if self.command in ("GET", "HEAD"):
                    if path.is_dir():
                        return self.send(200, listing(path) if path == root else [])
                    if not path.is_file():
                        return self.send(404, "no such file", "text/plain")
                    return self.send(200, path.read_bytes(), "application/octet-stream")
                if path == root:
                    return self.send(405)
                if self.command == "PUT":
                    data = self.body()
                    path.parent.mkdir(parents=True, exist_ok=True)
                    new = path.with_name(path.name + ".new~")
                    new.write_bytes(data)
                    new.replace(path)
                    return self.send(200, stamp(path))
                if self.command == "DELETE":
                    if path.is_dir():
                        shutil.rmtree(path)
                    elif path.exists():
                        path.unlink()
                    return self.send(200, {})
                self.send(405)

        ThreadingHTTPServer.daemon_threads = True
        server = ThreadingHTTPServer(("127.0.0.1", self.port), Handler)
        note = HOME / ("hub-%d.json" % self.port)
        HOME.mkdir(parents=True, exist_ok=True)
        with os.fdopen(os.open(str(note), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f:
            json.dump({"port": self.port, "pid": os.getpid(), "secret": self.secret, "version": VERSION}, f)

        def watch():
            # Nobody there for a while: the service ends.
            while self.pages or time.time() - max(self.seen, self.used) < self.idle:
                time.sleep(1)
            server.shutdown()

        threading.Thread(target=watch, daemon=True).start()
        try:
            server.serve_forever()
        finally:
            server.server_close()
            try:
                if json.loads(note.read_text()).get("pid") == os.getpid():
                    note.unlink()
            except (OSError, ValueError):
                pass


class Bridge:
    """This program as one who asks the service (and starts it if it is not there)."""

    def __init__(self, port, folder):
        self.port, self.folder = port, Path(folder).resolve()
        self.url = "http://127.0.0.1:%d/" % port
        self.secret = None

    def ask(self, what, body=None, secret="1", wait=None):
        asked = urllib.request.Request(self.url + what, data=None if body is None else json.dumps(body).encode(), headers={"X-Xl": secret}, method="GET" if body is None else "POST")
        with urllib.request.urlopen(asked, timeout=wait) as answer:
            return json.loads(answer.read())

    def running(self):
        """The secret of the service of this version, if it runs."""
        try:
            note = json.loads((HOME / ("hub-%d.json" % self.port)).read_text())
            said = self.ask("bridge/hello", wait=3)
        except (OSError, ValueError):
            return None
        if said.get("bridge") != "excelinator":
            raise Sorry("port %d of this machine is used by something else: name another with --port N" % self.port)
        if said.get("version") != VERSION:
            self.ask("bridge/stop", {}, note["secret"], wait=3)
            time.sleep(0.5)
            return None
        return note["secret"]

    def start(self):
        self.secret = self.running()
        if self.secret:
            return
        site()  # fetched here, where the one who asked sees what happens
        HOME.mkdir(parents=True, exist_ok=True)
        apart = {"creationflags": 0x00000008 | 0x00000200} if os.name == "nt" else {"start_new_session": True}
        with open(HOME / ("hub-%d.log" % self.port), "ab") as log:
            subprocess.Popen([sys.executable, os.path.abspath(__file__), "serve", "--port", str(self.port)], stdin=subprocess.DEVNULL, stdout=log, stderr=log, cwd=str(HOME), **apart)
        until = time.time() + 20
        while not self.secret:
            if time.time() > until:
                raise Sorry("the service did not start; see %s" % (HOME / ("hub-%d.log" % self.port)))
            time.sleep(0.2)
            self.secret = self.running()

    def near(self, value):
        """A path of the machine inside the folder as the tools name it: by its path in the folder."""
        if isinstance(value, dict):
            return {k: self.near(v) for k, v in value.items()}
        if isinstance(value, list):
            return [self.near(v) for v in value]
        if isinstance(value, str) and os.path.isabs(value):
            try:
                return Path(value).resolve().relative_to(self.folder).as_posix()
            except ValueError:
                pass
        return value

    def line(self, message):
        """One message of MCP; its answer (None for a notice)."""
        if not self.secret:
            self.start()
        if message.get("method") == "tools/call":
            message = dict(message, params=self.near(message.get("params") or {}))
        body = {"folder": str(self.folder), "line": json.dumps(message)}
        try:
            reply = self.ask("bridge/line", body, self.secret)["reply"]
        except urllib.error.HTTPError as why:
            raise Sorry(why.read().decode("utf-8", "replace") or str(why))
        except (OSError, urllib.error.URLError):
            # The service ended in between: once more, with a new one.
            self.secret = None
            self.start()
            reply = self.ask("bridge/line", body, self.secret)["reply"]
        reply = reply and json.loads(reply)
        if reply and message.get("method") == "initialize" and "result" in reply:
            reply["result"]["instructions"] = "%s\n\nThe workspace is the folder %s of this machine: a workbook in it is named by its file name (a.xlsx; not one in a folder inside it), and what the tools write appears there. The work is done by the excelinator page in a browser on this machine (%s), where the person sees it; the page must stay open." % (reply["result"].get("instructions", ""), self.folder, self.url)
        return reply

    def result(self, method, params=None):
        reply = self.line({"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}})
        if "error" in reply:
            raise Sorry(reply["error"].get("message", str(reply["error"])))
        return reply["result"]


def mcp(bridge):
    for stream in (sys.stdin, sys.stdout):
        try:
            stream.reconfigure(encoding="utf-8", newline="\n")
        except (AttributeError, ValueError):
            pass
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            message = json.loads(line)
            try:
                reply = bridge.line(message)
            except Sorry as why:
                reply = {"jsonrpc": "2.0", "id": message["id"], "error": {"code": -32000, "message": str(why)}} if isinstance(message, dict) and "id" in message else None
        except ValueError:
            reply = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "not JSON"}}
        if reply is not None:
            sys.stdout.write(json.dumps(reply, ensure_ascii=False) + "\n")
            sys.stdout.flush()


def tools(bridge, name):
    listed = bridge.result("tools/list")["tools"]
    if name:
        for t in listed:
            if t["name"] == name:
                print("%s\n\n%s\n\narguments:\n%s" % (name, t.get("description", ""), json.dumps(t.get("inputSchema", {}), indent=2, ensure_ascii=False)))
                return 0
        raise Sorry("no tool named %s; there are: %s" % (name, ", ".join(t["name"] for t in listed)))
    for t in listed:
        schema = t.get("inputSchema", {})
        need = schema.get("required", [])
        args = ", ".join(a if a in need else "[%s]" % a for a in schema.get("properties", {}))
        print("%s(%s)\n    %s" % (t["name"], args, t.get("description", "").split(". ")[0].strip().rstrip(".") + "."))
    return 0


def call(bridge, name, given):
    if len(given) == 1 and given[0] == "-":
        arguments = json.load(sys.stdin)
    elif len(given) == 1 and given[0].lstrip().startswith("{"):
        arguments = json.loads(given[0])
    else:
        arguments = {}
        for pair in given:
            key, eq, value = pair.partition("=")
            if not eq:
                raise Sorry("an argument is JSON ({...}) or key=value, not %r" % pair)
            try:
                arguments[key] = json.loads(value)
            except ValueError:
                arguments[key] = value
    result = bridge.result("tools/call", {"name": name, "arguments": arguments})
    for part in result.get("content", []):
        print(part.get("text", "") if part.get("type") == "text" else json.dumps(part, ensure_ascii=False))
    return 1 if result.get("isError") else 0


def main(args):
    def flag(name, default):
        if name in args:
            at = args.index(name)
            if at + 1 == len(args):
                raise Sorry("%s needs a value" % name)
            value = args[at + 1]
            del args[at : at + 2]
            return value
        return default

    port = int(flag("--port", os.environ.get("XL_PORT") or 8790))
    folder = flag("--folder", os.getcwd())
    what, rest = (args[0], args[1:]) if args else ("help", [])
    bridge = Bridge(port, folder)
    if what == "serve":
        Hub(port, site(), float(os.environ.get("XL_IDLE") or 1800)).serve()
    elif what == "mcp":
        mcp(bridge)
    elif what == "tools":
        return tools(bridge, rest[0] if rest else None)
    elif what == "call" and rest:
        return call(bridge, rest[0], rest[1:])
    elif what == "open":
        bridge.start()
        bridge.ask("bridge/folder", {"folder": str(bridge.folder)}, bridge.secret)
        webbrowser.open(bridge.url)
    elif what == "stop":
        secret = bridge.running()
        if secret:
            bridge.ask("bridge/stop", {}, secret, wait=3)
    else:
        print(__doc__.strip())
        return 0 if what in ("help", "-h", "--help") else 2
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except Sorry as why:
        print("xl: %s" % why, file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        sys.exit(130)
