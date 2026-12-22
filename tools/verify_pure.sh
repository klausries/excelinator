#!/bin/sh
# The gate of xlframes (excelinator in pure Python and Polars, bindings/python-pure). Run from
# the root of the repository; stops at the first check that fails.
#   format, ruff ALL, mypy and pyright strict, the import contracts, dead code, the tests
#   with beartype and full branch coverage, the audit of the dependencies.
set -e
export PATH="/opt/homebrew/bin:$PATH"
cd "$(dirname "$0")/.."
uv run --project bindings/python-pure ruff format --check bindings/python-pure
uv run --project bindings/python-pure ruff check --no-cache bindings/python-pure
uv run --directory bindings/python-pure mypy python tests
uv run --directory bindings/python-pure pyright
uv run --directory bindings/python-pure/python lint-imports --config ../pyproject.toml
uv run --directory bindings/python-pure vulture
uv run --directory bindings/python-pure pytest -q -p no:cacheprovider --cov=xlframes --cov-fail-under=100
uv run --directory bindings/python-pure pip-audit --skip-editable
