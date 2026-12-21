#!/bin/sh
# Mutation testing of xlframes (formula and look), at least 90 % of the mutants killed.
# Run from the root of the repository: sh tools/mutmut_pure.sh [mutmut arguments of `run`]
#
# mutmut 3 finds the code it mutates only under src/ (or source/, or ./); xlframes lies under
# python/. So the package and its tests are copied to out/mutmut/ as src/xlframes and tests/,
# and mutmut runs there, in the environment of xlframes. The repository is not touched.
set -e
export PATH="/opt/homebrew/bin:$PATH"
unset VIRTUAL_ENV  # the environment of xlframes, not that of the root
cd "$(dirname "$0")/.."
root=$PWD
work=out/mutmut
mkdir -p "$work/src"
rsync -a --delete --exclude __pycache__ bindings/python-pure/python/xlframes/ "$work/src/xlframes/"
rsync -a --delete --exclude __pycache__ bindings/python-pure/tests/ "$work/tests/"
cat > "$work/pyproject.toml" <<'EOF'
[tool.mutmut]
# src as a whole, so that the tests import the mutated package; only two parts are mutated.
source_paths = ["src"]
only_mutate = ["src/xlframes/formula/*", "src/xlframes/look/*"]
pytest_add_cli_args_test_selection = ["tests"]

[tool.pytest.ini_options]
testpaths = ["tests"]
EOF
cd "$work"
uv run --project "$root/bindings/python-pure" mutmut run "$@"
uv run --project "$root/bindings/python-pure" mutmut results --all true >results.txt 2>&1 || true
# A line per mutant: "    name: status".
awk -F': ' '/^ / && NF > 1 {n[$NF]++; all++} END {for (s in n) printf "%-12s %d\n", s, n[s]; k = n["killed"] + n["timeout"]; printf "killed       %.1f %% of %d\n", all ? 100 * k / all : 0, all; exit (all && 100 * k / all >= 90) ? 0 : 1}' results.txt
