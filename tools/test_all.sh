#!/bin/sh
# Every test of the repository, in the order in which one needs the other. Run from the
# root of the repository. One line per step at the end: passed or not, how long.
#
#   NO_DESKTOP=1   leave out the desktop app's flow (it needs a window and Flutter)
#   NO_BINDINGS=1  leave out C, Dart and JavaScript (they need node and wasm-bindgen)
#   NO_WASM=1      leave out the runs on the WebAssembly modules (they take a while to build)
#   FROM=N         start with step N (the steps before it are taken as done)
#
# A test that cannot run on one of the ways leaves itself out there and is listed in
# measure/known.tsv with its reason (shown at the end). Logs go to out/test_all/.
export PATH="$HOME/.cargo/bin:/opt/homebrew/bin:$HOME/.pub-cache/bin:$PATH"
cd "$(dirname "$0")/.." || exit 1
LOGS=out/test_all
mkdir -p "$LOGS"
FROM=${FROM:-1}
summary=""
failed=0
n=0

step() {
  # step NAME COMMAND...: runs the command, logs it, keeps one line for the summary.
  n=$((n + 1))
  name=$1
  shift
  if [ "$n" -lt "$FROM" ]; then
    summary="$summary
$n  skipped (FROM)  $name"
    return 0
  fi
  log="$LOGS/$n-$(echo "$name" | tr ' /' '__').log"
  start=$(date +%s)
  printf '%s %s … ' "$n" "$name"
  if sh -c "$*" >"$log" 2>&1; then result=passed; else result=FAILED; failed=1; fi
  took=$(($(date +%s) - start))
  # (cargo: the tests of all its runs together.)
  counted=$(grep -Eo 'test result: ok\. [0-9]+ passed' "$log" | awk '{n += $4} END {if (n) print n " passed"}')
  [ -n "$counted" ] || counted=$(grep -Eo '([0-9]+ passed|\+[0-9]+: All tests passed)' "$log" | tail -1)
  echo "$result (${took} s) $counted"
  summary="$summary
$n  $result  ${took} s  $name  $counted"
}

# The web module is built only when it is missing or older than what goes into it.
web_module_stale() {
  m=app/web/web/xlcells.wasm
  [ -f "$m" ] || return 0
  [ -n "$(find crates skills/excel-port Cargo.lock bindings/wasm/src bindings/web/Cargo.toml bindings/web/build.rs tools/polars-wasm -newer "$m" -type f \( -name '*.rs' -o -name '*.toml' -o -name '*.patch' -o -name '*.lock' -o -name '*.md' -o -name '*.py' \) 2>/dev/null | head -1)" ]
}

step "server program" "cargo build --profile quick -p xl-mcp"
step "rust tests" "cargo test --profile quick && cargo test --profile quick -p xl-wasm && cargo test --profile quick -p xl-arrow --features ipc"
step "python packages" "uv sync --reinstall-package xlcells --reinstall-package xlcells-engine --reinstall-package xlcells-engine-bundled"
step "python tests" "uv run pytest bindings/python/tests -q -p no:cacheprovider"
step "python pure (xlframes)" "sh tools/verify_pure.sh && uv run python bindings/python-pure/tests_rust/facade_tests_vs_xlcells.py"
if [ -z "$NO_WASM" ]; then
  step "wasm module (python)" "sh tools/build_wasm.sh"
  step "python tests on wasm" "XLCELLS_ENGINE=wasm uv run pytest bindings/python/tests -q -p no:cacheprovider"
  step "server tests on wasm" "XL_MCP=$PWD/tools/xl-mcp-wasm cargo test --profile quick -p xl-mcp"
fi
if [ -z "$NO_BINDINGS" ]; then
  step "bindings (C, Dart, JavaScript)" "sh tools/test_bindings.sh"
fi
step "app page" "sh tools/build_app.sh && cargo build --profile quick -p xl-mcp"
step "app core" "cd app/core && dart test"
if [ -z "$NO_WASM" ]; then
  if web_module_stale; then
    step "web module" "sh tools/build_web.sh"
  else
    step "web module (up to date)" "true"
  fi
fi
step "app web" "cd app/web && dart test -p chrome"
if [ -z "$NO_DESKTOP" ]; then
  step "app desktop" "cd app/desktop && flutter test test && flutter test integration_test/flow_test.dart -d macos"
fi

echo
echo "summary$summary"
if [ -f measure/known.tsv ]; then
  echo
  echo "known exceptions (measure/known.tsv):"
  grep -v '^#' measure/known.tsv | sed 's/^/  /'
fi
exit $failed
