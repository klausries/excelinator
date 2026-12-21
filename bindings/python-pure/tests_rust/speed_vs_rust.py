# SPDX-License-Identifier: MIT OR Apache-2.0
"""How long xlframes takes beside xlcells (the Rust engine) for the same work on the same workbooks.

Runs in the root environment, from the root of the repository:
`uv run python bindings/python-pure/tests_rust/speed_vs_rust.py [count] [glob] [--tsv FILE] [--timeout=S]`,
the `count` largest workbooks of the glob under `corpus/` (default: 20 of `src-*/**/*.xlsx`).

Per workbook and side, through the openpyxl facade (`xlcells.openpyxl`, `xlframes.openpyxl`):
open (`load_workbook`), values (every cell of every sheet), look (the font and fill of
every cell), calculate (`wb.calculate()`), save (to bytes). A workbook one side refuses, or
that takes longer than `S` seconds on both sides together (default 300), is left out on both
and named. Prints, per step, the seconds of each side summed over the workbooks and how many
times slower xlframes is; with `--tsv` the same as `step<TAB>xlcells_s<TAB>xlframes_s<TAB>factor`.
"""

import io
import pathlib
import signal
import sys
import time
import types
from collections.abc import Callable
from types import FrameType

import xlcells.openpyxl as rust_side

import xlframes.openpyxl as pure_side

ROOT = pathlib.Path(__file__).resolve().parents[3]
STEPS = ("open", "values", "look", "calculate", "save")


def values(wb: object) -> None:
    for ws in wb.worksheets:  # type: ignore[attr-defined]
        for row in ws.iter_rows(values_only=True):
            for _ in row:
                pass


def look(wb: object) -> None:
    for ws in wb.worksheets:  # type: ignore[attr-defined]
        for row in ws.iter_rows():
            for cell in row:
                _ = (cell.font.b, cell.fill.fgColor.rgb)


class TookTooLongError(Exception):
    """A workbook took too long."""


def _alarm(_signum: int, _frame: FrameType | None) -> None:
    raise TookTooLongError


def timed(side: types.ModuleType, data: bytes) -> dict[str, float]:
    """The seconds of each step on one side."""
    out: dict[str, float] = {}
    start = time.perf_counter()
    wb = side.load_workbook(io.BytesIO(data))
    out["open"] = time.perf_counter() - start
    steps: dict[str, Callable[[], object]] = {
        "values": lambda: values(wb),
        "look": lambda: look(wb),
        "calculate": wb.calculate,
        "save": lambda: wb.save(io.BytesIO()),
    }
    for name, step in steps.items():
        start = time.perf_counter()
        step()
        out[name] = time.perf_counter() - start
    return out


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    tsv = sys.argv[sys.argv.index("--tsv") + 1] if "--tsv" in sys.argv else None
    limit = next((int(a.split("=")[1]) for a in sys.argv if a.startswith("--timeout=")), 300)
    signal.signal(signal.SIGALRM, _alarm)
    if tsv in args:
        args.remove(tsv)
    count = int(args[0]) if args else 20
    pattern = args[1] if len(args) > 1 else "src-*/**/*.xlsx"
    files = sorted((ROOT / "corpus").glob(pattern), key=lambda p: -p.stat().st_size)[:count]
    sums = {side: dict.fromkeys(STEPS, 0.0) for side in ("xlcells", "xlframes")}
    used = 0
    for path in files:
        data = path.read_bytes()
        signal.alarm(limit)
        try:
            rust = timed(rust_side, data)
            pure = timed(pure_side, data)
        except TookTooLongError:
            print(f"left out {path.relative_to(ROOT)}: more than {limit} s", flush=True)
            continue
        except Exception as e:  # a workbook one side refuses is left out
            print(f"left out {path.relative_to(ROOT)}: {type(e).__name__}: {str(e)[:100]}", flush=True)
            continue
        finally:
            signal.alarm(0)
        print(f"{path.relative_to(ROOT)}: {sum(rust.values()):.2f} s, {sum(pure.values()):.2f} s", flush=True)
        used += 1
        for step in STEPS:
            sums["xlcells"][step] += rust[step]
            sums["xlframes"][step] += pure[step]
    lines = []
    for step in STEPS:
        a, b = sums["xlcells"][step], sums["xlframes"][step]
        lines.append(f"{step}\t{a:.2f}\t{b:.2f}\t{b / a if a else 0:.1f}")
    print(f"{used} of {len(files)} workbooks ({pattern}, the largest); seconds summed, xlcells, xlframes, factor:")
    print("\n".join("  " + line for line in lines))
    if tsv:
        pathlib.Path(tsv).write_text("step\txlcells_s\txlframes_s\tfactor\n" + "\n".join(lines) + "\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
