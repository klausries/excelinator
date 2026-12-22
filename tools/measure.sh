#!/bin/sh
# The measurements the gates of the build plan hold, written to measure/ (checked in) and
# compared with what was there. Run from the root of the repository on the machine whose
# figures are kept (big_time is per machine: measure/big_time-<machine>.tsv).
#
#   tools/measure.sh            all
#   tools/measure.sh notes      only one: notes, shape, golden, big, editor, pure
#   ACCEPT=1                    keep the new figures although a gate failed
#   NO_CORPUS=1                 measure without the corpus (only tests/m365); otherwise a
#                               missing corpus is an error, not a silent skip
#
# Gates (docs: build plan, section 2):
#   T2   notes_check: DIFFERENT = 0, workbooks not fewer than before
#   T2b  golden: different = 0 (the tests assert it), counts recorded
#   T3   notes_check: the share calculated from the notes not lower than before
#   T4   big_time: not more than 10 % slower than before, values the same; run 500 000
#        rows <= 50 s, 100 000 <= 9 s, server <= 5 GB (since stage 20)
#   T6   shape_check: no more "NOT"/"OTHER" lines than before
#   X1   pure (xlframes' plan): xlframes against the Rust engine over the source corpus,
#        every comparison 0 differ; the time beside xlcells recorded, not gated
#   P6   editor_time (editor's plan): 1 000 000 rows, a page with format, rules and
#        checks at most 0.1 s over a plain one, the preview of a query under 0.5 s
export PATH="$HOME/.cargo/bin:/opt/homebrew/bin:$PATH"
cd "$(dirname "$0")/.." || exit 1
mkdir -p measure out/measure
what=${1:-all}
corpus="corpus/src-enron 40 corpus/lo-oracle 3"
if [ ! -d corpus/src-enron ]; then
  if [ -z "$NO_CORPUS" ]; then
    echo "the corpus is missing (tools/fetch_corpus.sh); NO_CORPUS=1 measures tests/m365 alone" >&2
    exit 1
  fi
  corpus=""
fi
machine=$(sysctl -n hw.model 2>/dev/null || uname -m)
status=0

compare() {
  # compare NEW OLD: shows what changed and keeps NEW, unless a gate failed.
  if [ -f "$2" ]; then
    diff -u "$2" "$1" | grep '^[+-][^+-]' | grep -v '^[+-]#' | head -40
  fi
  if [ "$status" != 0 ] && [ -z "$ACCEPT" ]; then
    echo "$2 is left as it was; the new figures are in $1 (ACCEPT=1 keeps them)" >&2
  else
    mv "$1" "$2"
  fi
}

same_scope() {
  # Whether two files were measured on the same workbooks (their first lines say on which).
  [ -f "$2" ] && [ "$(head -1 "$1")" = "$(head -1 "$2")" ]
}

if [ "$what" = all ] || [ "$what" = notes ]; then
  cargo build --profile quick -p xl-polars --example notes_check --example shape_check || exit 1
  TSV=out/measure/notes.tsv ./target/quick/examples/notes_check $corpus tests/m365 1 2>out/measure/notes.why >out/measure/notes.txt
  cat out/measure/notes.txt | head -12
  different=$(awk -F'\t' '$1=="different"{print $2}' out/measure/notes.tsv)
  [ "$different" = 0 ] || { echo "T2: ${different:-no figure of} cells DIFFERENT" >&2; status=1; }
  if same_scope out/measure/notes.tsv measure/notes_check.tsv; then
    awk -F'\t' 'NR==FNR {was[$1]=$2; next} {now[$1]=$2}
      END {
        if (now["workbooks"] < was["workbooks"]) {print "T2: " now["workbooks"] " workbooks, before " was["workbooks"]; bad=1}
        if (now["done"] * was["cells"] < was["done"] * now["cells"]) {print "T3: the share calculated from the notes is lower than before"; bad=1}
        exit bad
      }' measure/notes_check.tsv out/measure/notes.tsv >&2 || status=1
  fi
  compare out/measure/notes.tsv measure/notes_check.tsv
fi
if [ "$what" = all ] || [ "$what" = shape ]; then
  cargo build --profile quick -p xl-polars --example shape_check || exit 1
  TSV=out/measure/shape.tsv ./target/quick/examples/shape_check $corpus tests/m365 1 >out/measure/shape.txt 2>&1
  grep -v '^done' out/measure/shape.tsv
  if same_scope out/measure/shape.tsv measure/shape_check.tsv; then
    awk -F'\t' 'NR==FNR {if ($2 ~ /NOT|OTHER/) was+=$1; next} $2 ~ /NOT|OTHER/ {now+=$1}
      END {if (now > was) {print "T6: " now " lines NOT or OTHER, before " was + 0; exit 1}}' measure/shape_check.tsv out/measure/shape.tsv >&2 || status=1
  fi
  compare out/measure/shape.tsv measure/shape_check.tsv
fi
if [ "$what" = all ] || [ "$what" = golden ]; then
  rm -f out/measure/golden.tsv
  GOLDEN_TSV=$PWD/out/measure/golden.tsv cargo test --profile quick -p xl-polars --test m365 --test calculate_xls -- calculated_values_match_what_excel_stored workbooks_of_today >out/measure/golden.txt 2>&1 || { echo "T2b: cells differ (out/measure/golden.txt)" >&2; status=1; }
  sort -o out/measure/golden.tsv out/measure/golden.tsv
  grep -v why out/measure/golden.tsv
  compare out/measure/golden.tsv measure/golden.tsv
fi
if [ "$what" = all ] || [ "$what" = big ]; then
  cargo build --profile quick -p xl-mcp --bin xl-mcp --example big_time || exit 1
  ./target/quick/examples/big_time 100000 500000 --tsv out/measure/big.tsv 2>out/measure/big.txt || { echo "T4: values not as the workbook (out/measure/big.txt)" >&2; status=1; }
  # Fixed limits since stage 20 (on the machine the figures are kept for): a run of
  # 500 000 rows at most 50 s, of 100 000 at most 9 s; the server at most 5 GB.
  awk -F'\t' '($1=="500000" && $2=="run_s" && $3>50) || ($1=="100000" && $2=="run_s" && $3>9) || ($1=="500000" && $2=="server_peak_mb" && $3>5000) {print "T4: " $1 " rows " $2 " " $3 " over its limit"; bad=1} END {exit bad}' out/measure/big.tsv >&2 || status=1
  [ -f "measure/big_time-$machine.tsv" ] && { awk -F'\t' 'NR==FNR {was[$1 FS $2]=$3; next}
      $2 ~ /_s$/ && was[$1 FS $2] >= 1 && $3 > 1.1 * was[$1 FS $2] {print "T4: " $1 " rows " $2 " " $3 ", before " was[$1 FS $2]; bad=1} END {exit bad}' "measure/big_time-$machine.tsv" out/measure/big.tsv >&2 || status=1; }
  compare out/measure/big.tsv "measure/big_time-$machine.tsv"
fi
if [ "$what" = all ] || [ "$what" = editor ]; then
  cargo build --profile quick -p xl-mcp --bin xl-mcp --example editor_time || exit 1
  ./target/quick/examples/editor_time 1000000 --tsv out/measure/editor.tsv 2>out/measure/editor.txt || { echo "P6: over its limits (out/measure/editor.txt)" >&2; status=1; }
  compare out/measure/editor.tsv "measure/editor_time-$machine.tsv"
fi
if [ "$what" = all ] || [ "$what" = pure ]; then
  # xlframes beside the Rust engine: the same cells, looks, values, regions, notes, programs
  # and stores over the source corpus (1 483 workbooks), and how long it takes beside xlcells.
  : >out/measure/pure.tsv
  for check in cells read looks calc regions notes program store; do
    limit=100000
    [ "$check" = store ] && limit=100  # a store per workbook on both sides: the first hundred
    log=out/measure/pure-$check.txt
    uv run python "bindings/python-pure/tests_rust/${check}_vs_rust.py" $limit 'src-*/**/*.xlsx' >"$log" 2>&1 || { echo "X1: $check ended with an error or a difference ($log)" >&2; status=1; }
    line=$(grep -E '^[1-9][0-9]* files' "$log" | tail -1)
    [ -n "$line" ] || { echo "X1: $check compared nothing ($log)" >&2; status=1; }
    # (the seconds at the end of a line are left out: they are not what is compared)
    printf '%s\t%s\n' "$check" "$(echo "$line" | sed -E 's/[;,]? [0-9.]+ s$//')" >>out/measure/pure.tsv
  done
  cat out/measure/pure.tsv
  if grep -Eq "[1-9][0-9]* differ|BAD [1-9]|'differs'|python fails|[1-9][0-9]* failed" out/measure/pure.tsv; then
    echo "X1: xlframes differs from the Rust engine (out/measure/pure.tsv)" >&2
    status=1
  fi
  compare out/measure/pure.tsv measure/pure.tsv
  uv run python bindings/python-pure/tests_rust/speed_vs_rust.py 20 'src-*/**/*.xlsx' --tsv out/measure/pure_speed.tsv || { echo "X1: the times could not be taken" >&2; status=1; }
  compare out/measure/pure_speed.tsv "measure/pure_speed-$machine.tsv"
fi
exit $status
