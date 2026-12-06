#!/bin/sh
# A hash of the sources the page is built from (app/core, app/web), as tools/build_app.sh
# writes it beside the built page (crates/xl-mcp/web/source.sha). CI compares the two: the
# page kept in the repository is the page of its sources. Run from the root.
find app/core/lib app/core/pubspec.yaml app/web/lib app/web/pubspec.yaml app/web/web -type f ! -name 'xlcells.wasm' ! -name '.DS_Store' | LC_ALL=C sort | while read -r f; do
  printf '%s\n' "$f"
  cat "$f"
done | shasum -a 256 | cut -d' ' -f1
