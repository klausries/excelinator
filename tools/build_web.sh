#!/bin/sh
# Builds the WebAssembly module with Polars in it (bindings/web) for the browser and
# puts it where the web app takes it from: app/web/web/xlcells.wasm. Run from the root of
# the repository. Needs the archiver of LLVM for the C code of zstd
# (`rustup component add llvm-tools`).
set -e
sh tools/polars_wasm.sh
AR=$(find "$(rustc --print sysroot)" -name llvm-ar | head -1)
[ -n "$AR" ] || { echo "no llvm-ar: rustup component add llvm-tools" >&2; exit 1; }
(cd bindings/web && AR_wasm32_wasip1="$AR" cargo build --release --target wasm32-wasip1)
cp bindings/web/target/wasm32-wasip1/release/xl_web.wasm app/web/web/xlcells.wasm
ls -l app/web/web/xlcells.wasm
