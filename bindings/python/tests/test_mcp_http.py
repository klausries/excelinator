"""The MCP server on the WebAssembly module (`python -m xlcells.mcp --http`): the network side."""
import socket
import subprocess
import sys

import pytest

pytest.importorskip("wasmtime")


@pytest.fixture(scope="module")
def server(tmp_path_factory):
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    folder = tmp_path_factory.mktemp("workspace")
    p = subprocess.Popen([sys.executable, "-m", "xlcells.mcp", "--http", "127.0.0.1:{0}".format(port), "--workspace", str(folder), "--token", "secret-secret-secret"],
                         stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    for _ in range(300):
        try:
            socket.create_connection(("127.0.0.1", port), 1).close()
            break
        except OSError:
            if p.poll() is not None:
                pytest.fail(p.stderr.read())
            import time

            time.sleep(0.2)
    yield port
    p.terminate()
    p.wait()


def answers(port, request):
    """Everything the server sends for these bytes, until it closes."""
    with socket.create_connection(("127.0.0.1", port), 60) as s:
        s.sendall(request)
        s.shutdown(socket.SHUT_WR)
        got = b""
        while True:
            more = s.recv(65536)
            if not more:
                return got
            got += more


def test_a_refused_request_ends_its_connection(server):
    hidden = b"GET /files/x HTTP/1.1\r\nHost: 127.0.0.1\r\nAuthorization: Bearer secret-secret-secret\r\n\r\n"
    got = answers(server, b"POST /mcp/own HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Length: %d\r\n\r\n%s" % (len(hidden), hidden))
    assert got.count(b"HTTP/1.1 ") == 1 and b" 404 " in got.split(b"\r\n")[0] and b"connection: close" in got.lower()


@pytest.mark.parametrize("head,body", [
    (b"Content-Length: 100", b"{}"), (b"Content-Length: -5", b"{}"), (b"Content-Length: 1_0", b"0123456789"), (b"Transfer-Encoding: chunked", b"5\r\nab"), (b"Transfer-Encoding: chunked", b"zz\r\nab"),
])
def test_a_body_that_breaks_off_is_refused(server, head, body):
    got = answers(server, b"POST /mcp/me HTTP/1.1\r\nHost: 127.0.0.1\r\nAuthorization: Bearer secret-secret-secret\r\n" + head + b"\r\n\r\n" + body)
    assert got.count(b"HTTP/1.1 ") == 1 and b" 400 " in got.split(b"\r\n")[0], got
