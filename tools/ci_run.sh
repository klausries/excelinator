#!/bin/sh
# Runs a command in CI; if it fails, what it said last is an annotation of the run (which
# one can read without signing in): the lines that name what failed, and the last ones.
log=$(mktemp)
{ "$@" 2>&1; echo $? >"$log.code"; } | tee "$log"
code=$(cat "$log.code")
if [ "$code" != 0 ]; then
  note() { sed 's/%/%25/g' | awk '{ printf "%s%%0A", $0 }'; }
  echo "::error title=$* (exit $code)::$(grep -E 'FAILED|panicked at|^error|^E  |Error:' -A4 "$log" | head -60 | note)"
  echo "::error title=$*, last lines::$(tail -30 "$log" | note)"
fi
exit "$code"
