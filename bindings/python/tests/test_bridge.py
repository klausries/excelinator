"""The bridge (skills/excel-bridge/xl.py): an agent's calls are done by the page in a
browser of this machine, on a folder of the machine. Needs the built page (target/site,
tools/build_site.sh) and Chrome; without them the tests are skipped, unless XL_SITE names
the page (a release's): then they must run."""
import json
import os
import shutil
import socket
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

import pytest

import xlcells.openpyxl as xl

ROOT = Path(__file__).resolve().parents[3]
XL = ROOT / "skills/excel-bridge/xl.py"
# The page: the one built here, or (XL_SITE) another, which then must be tested.
SITE = Path(os.environ.get("XL_SITE") or ROOT / "target/site").resolve()
CHROME = next((c for c in ("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", r"C:\Program Files\Google\Chrome\Application\chrome.exe", shutil.which("google-chrome"), shutil.which("chromium")) if c and Path(c).exists()), None)

pytestmark = pytest.mark.skipif("XL_SITE" not in os.environ and not (CHROME and (SITE / "xlcells.wasm").exists()), reason="needs Chrome and the built page (tools/build_site.sh)")


class Bridge:
    def __init__(self, tmp):
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            self.port = s.getsockname()[1]
        self.folder = tmp / "work"
        self.folder.mkdir()
        self.env = dict(os.environ, XL_HOME=str(tmp / "home"), XL_SITE=str(SITE), XL_BROWSER="none", XL_WAIT="60", XL_PORT=str(self.port))
        self.url = "http://127.0.0.1:%d/" % self.port
        # The service starts; the address with the key is the one to open.
        self.address = self.run("open").stdout.strip()
        assert self.address.startswith(self.url + "?key=")
        self.browser = subprocess.Popen([CHROME, "--headless=new", "--user-data-dir=%s" % (tmp / "chrome"), "--no-first-run", *(["--no-sandbox"] if os.environ.get("CI") else []), self.address], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    def run(self, *args, folder=None, stdin=None, **env):
        return subprocess.run([sys.executable, str(XL), "--folder", str(folder or self.folder), *args], env=dict(self.env, **env), input=stdin, capture_output=True, text=True, timeout=180)

    def call(self, tool, **arguments):
        done = self.run("call", tool, json.dumps(arguments))
        assert done.returncode == 0, done.stdout + done.stderr
        return done.stdout

    def ask(self, path, method="GET", headers=None, body=None, key=True):
        headers = dict({"Cookie": "xl-%d=%s" % (self.port, self.address.split("=")[1])} if key else {}, **(headers or {}))
        try:
            with urllib.request.urlopen(urllib.request.Request(self.url + path, data=body, method=method, headers=headers)) as a:
                return a.status, a.read()
        except urllib.error.HTTPError as e:
            return e.code, e.read()

    def close(self):
        self.run("stop")
        self.browser.terminate()


@pytest.fixture
def bridge(tmp_path):
    b = Bridge(tmp_path)
    yield b
    b.close()


def test_a_workbook_is_opened_changed_and_written_back_by_the_page_on_a_folder_of_the_machine(bridge):
    shutil.copy(ROOT / "docs/demo/sales-plan.xlsx", bridge.folder / "plan.xlsx")
    assert "open_workbook(path)" in bridge.run("tools").stdout
    assert "Back to Excel" in bridge.run("tools", "export_workbook").stdout

    # A path of the machine is the workbook's name in the folder; the store is files there.
    assert "store: plan.xlsx.store" in bridge.call("open_workbook", path=str(bridge.folder / "plan.xlsx"))
    assert (bridge.folder / "plan.xlsx.store/data/Sales.parquet").is_file()

    bridge.call("change_rows", store="plan.xlsx.store", region="Sales", set=[{"row": 0, "column": "Units", "value": 1000}])
    first = json.loads(bridge.call("read_region", store="plan.xlsx.store", region="Sales", limit=1))["rows"][0]
    assert (first["Units"], first["Revenue"]) == (1000, 19900.0)

    assert "written: new.xlsx" in bridge.call("export_workbook", store="plan.xlsx.store", path="new.xlsx")
    sheet = xl.load_workbook(bridge.folder / "new.xlsx")["Sales"]
    assert (sheet["D2"].value, sheet["F2"].value) == (1000, "=D2*E2")

    # What is put into the folder later is there for the next call, what is taken out is gone.
    shutil.copy(ROOT / "docs/demo/sales-plan.xlsx", bridge.folder / "later.xlsx")
    (bridge.folder / "plan.xlsx").unlink()
    listed = bridge.call("list_workbooks")
    assert "later.xlsx" in listed and "plan.xlsx" not in listed.replace("plan.xlsx.store", "")

    # An error of a tool is said and is the command's failure.
    failed = bridge.run("call", "open_workbook", "path=nothing.xlsx")
    assert failed.returncode == 1 and "nothing.xlsx" in failed.stdout + failed.stderr

    # Another folder is another workspace of the same page.
    other = bridge.folder.parent / "other"
    other.mkdir()
    shutil.copy(ROOT / "docs/demo/sales-plan.xlsx", other / "b.xlsx")
    assert bridge.run("call", "list_workbooks", folder=other).stdout.split()[0] == "b.xlsx"
    assert "later.xlsx" in bridge.call("list_workbooks")


def test_the_same_tools_as_an_mcp_server_and_after_the_service_ended(bridge):
    shutil.copy(ROOT / "docs/demo/sales-plan.xlsx", bridge.folder / "plan.xlsx")
    lines = [
        {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "test", "version": "0"}}},
        {"jsonrpc": "2.0", "method": "notifications/initialized"},
        {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "open_workbook", "arguments": {"path": "plan.xlsx"}}},
    ]
    done = bridge.run("mcp", stdin="".join(json.dumps(l) + "\n" for l in lines))
    first, second = [json.loads(l) for l in done.stdout.splitlines()]
    assert str(bridge.folder.resolve()) in first["result"]["instructions"] and first["id"] == 1
    assert "2 regions" in second["result"]["content"][0]["text"]

    # The service ends; the page stays and serves the next one.
    bridge.run("stop")
    assert "Sales" in bridge.call("describe", store="plan.xlsx.store")

    # Without a page nothing is done, and the answer says what to do about it.
    bridge.run("stop")
    bridge.browser.terminate()
    bridge.browser.wait()
    alone = bridge.run("call", "list_workbooks", XL_WAIT="3")
    assert alone.returncode == 1 and "open %s in a browser" % bridge.address in alone.stderr


def test_only_this_machines_page_and_programs_are_served(bridge):
    bridge.call("list_workbooks")
    (bridge.folder / "a.txt").write_text("in")
    (bridge.folder.parent / "secret.txt").write_text("out")
    key = json.loads(bridge.ask("bridge/hello")[1])["folder"]
    own = {"X-Xl": "1"}
    assert bridge.ask("files/%s/a.txt" % key) == (200, b"in")
    # Not outside the folder, not a folder nobody named.
    assert bridge.ask("files/%s/%%2e%%2e/secret.txt" % key)[0] == 400
    assert bridge.ask("files/%s/a.txt" % ("0" * 20))[0] == 400
    # Not a page of another site, not by another name, not without what a page of ours sends.
    assert bridge.ask("files/%s/a.txt" % key, headers={"Origin": "https://example.com"})[0] == 403
    assert bridge.ask("files/%s/a.txt" % key, headers={"Host": "example.com"})[0] == 403
    assert bridge.ask("files/%s/a.txt" % key, "PUT", body=b"x")[0] == 403
    assert bridge.ask("files/%s/a.txt" % key, "PUT", own, b"new")[0] == 200 and (bridge.folder / "a.txt").read_text() == "new"
    # Not another user of the machine, who has no key: nothing is said, given or taken.
    for path, method in [("bridge/hello", "GET"), ("bridge/next", "POST"), ("bridge/done", "POST"), ("files/%s/" % key, "GET"), ("files/%s/a.txt" % key, "GET"), ("files/%s/a.txt" % key, "DELETE")]:
        assert bridge.ask(path, method, own, b"{}" if method == "POST" else None, key=False)[0] == 403
    assert (bridge.folder / "a.txt").is_file()
    # A job is not taken by what an image of another site can ask.
    assert bridge.ask("bridge/next")[0] == 405
    # An upload that breaks off changes nothing.
    with socket.create_connection(("127.0.0.1", bridge.port)) as s:
        s.sendall(("PUT /files/%s/a.txt HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nX-Xl: %s\r\nContent-Length: 100\r\n\r\nhalf" % (key, bridge.port, bridge.address.split("=")[1])).encode())
        s.shutdown(socket.SHUT_WR)
        assert b" 400 " in s.recv(1000).split(b"\r\n")[0]
    assert (bridge.folder / "a.txt").read_text() == "new" and not [f for f in os.listdir(bridge.folder) if ".new~" in f]
    # A line is taken only from a program that can read the service's secret.
    assert bridge.ask("bridge/line", "POST", own, json.dumps({"folder": "/", "line": "{}"}).encode())[0] == 403


def test_what_cannot_be_written_is_said_and_a_version_stays(bridge):
    shutil.copy(ROOT / "docs/demo/sales-plan.xlsx", bridge.folder / "plan.xlsx")
    bridge.call("open_workbook", path="plan.xlsx")
    # (A folder of that name stands for a file another program holds.)
    (bridge.folder / "held.xlsx").mkdir()
    (bridge.folder / "held.xlsx/x").write_text("")
    failed = bridge.run("call", "export_workbook", "store=plan.xlsx.store", "path=held.xlsx")
    assert failed.returncode == 1 and "held.xlsx" in failed.stdout + failed.stderr
    assert "written: new.xlsx" in bridge.call("export_workbook", store="plan.xlsx.store", path="new.xlsx")

    # A path in a cell is a value, not the name of a file.
    where = str(bridge.folder.resolve() / "q1.pdf")
    first = json.loads(bridge.call("read_region", store="plan.xlsx.store", region="Sales", limit=1))["rows"][0]
    text = next(k for k, v in first.items() if isinstance(v, str))
    bridge.call("change_rows", store="plan.xlsx.store", region="Sales", set=[{"row": 0, "column": text, "value": where}])
    assert json.loads(bridge.call("read_region", store="plan.xlsx.store", region="Sales", limit=1))["rows"][0][text] == where

    # What was kept under a name is there after the page was elsewhere.
    bridge.call("save_version", store="plan.xlsx.store", name="first")
    bridge.call("change_rows", store="plan.xlsx.store", region="Sales", set=[{"row": 0, "column": text, "value": "other"}])
    other = bridge.folder.parent / "other"
    other.mkdir()
    bridge.run("call", "list_workbooks", folder=other)
    bridge.call("restore_version", store="plan.xlsx.store", name="first")
    assert json.loads(bridge.call("read_region", store="plan.xlsx.store", region="Sales", limit=1))["rows"][0][text] == where


def test_the_page_is_fetched_once_from_a_release(tmp_path, monkeypatch):
    import importlib.util
    import zipfile

    spec = importlib.util.spec_from_file_location("xl_bridge", XL)
    xl_bridge = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(xl_bridge)
    packed = tmp_path / "site.zip"
    with zipfile.ZipFile(packed, "w") as z:
        z.writestr("excelinator-site/index.html", "the page")
    monkeypatch.setattr(xl_bridge, "HOME", tmp_path / "home")
    monkeypatch.setenv("XL_SITE", packed.as_uri())
    kept = xl_bridge.site()
    assert (kept / "index.html").read_text() == "the page"
    packed.unlink()
    assert xl_bridge.site() == kept  # not fetched again
    monkeypatch.setenv("XL_SITE", (tmp_path / "nothing.zip").as_uri())
    with pytest.raises(xl_bridge.Sorry, match="could not be fetched"):
        xl_bridge.site()
