#!/bin/sh
# Polars for WebAssembly: copies of three of its crates with the changes of
# tools/polars-wasm/polars-VERSION.patch, in target/polars-wasm. The module for the
# browser (bindings/web) takes them in place of those of crates.io.
#
# Polars builds for wasm32-wasip1 but for three places: polars-async starts a runtime of
# many threads (here: of one), polars-core asks tokio for what there is not in
# WebAssembly without using it, and polars-io opens files through tokio in two places.
# With another version of Polars the patch may not fit: this stops then, and the patch
# is made anew (copy the crates, change them, `diff -ru`).
#
# Run from the root of the repository.
set -e
VERSION=0.55.2
PATCH=tools/polars-wasm/polars-$VERSION.patch
OUT=target/polars-wasm
cargo fetch --quiet
SRC=$(ls -d "${CARGO_HOME:-$HOME/.cargo}"/registry/src/*/polars-core-$VERSION | head -1)
[ -d "$SRC" ] || { echo "polars-core $VERSION is not in cargo's registry" >&2; exit 1; }
SRC=$(dirname "$SRC")
# Made once for a patch: building again finds the same files and has nothing to do anew.
STAMP=$(cksum < "$PATCH")
if [ "$(cat "$OUT/.stamp" 2>/dev/null)" = "$STAMP" ]; then
  exit 0
fi
rm -rf "$OUT"
mkdir -p "$OUT"
for crate in polars-async polars-core polars-io; do
  cp -R "$SRC/$crate-$VERSION" "$OUT/$crate"
  rm -f "$OUT/$crate/Cargo.toml.orig"
done
patch --quiet -p1 -d "$OUT" < "$PATCH" || { echo "the patch does not fit Polars $VERSION as it is in the registry" >&2; exit 1; }
echo "$STAMP" > "$OUT/.stamp"
echo "Polars $VERSION for WebAssembly: $OUT"
