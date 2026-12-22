#!/bin/sh
# The bindings for C, Dart and JavaScript: built and tested. Needs cc, dart, node 22 or
# later, the target wasm32-unknown-unknown and wasm-bindgen 0.2.130 (bindings/js/build.sh).
set -e
export PATH="$HOME/.cargo/bin:/opt/homebrew/bin:$PATH"
cd "$(dirname "$0")/.."
cargo build --release -p xlcells-c
lib=$(ls "$PWD"/target/release/libxlcells.dylib "$PWD"/target/release/libxlcells.so 2>/dev/null | head -1)
mkdir -p out
cc -Ibindings/c/include bindings/c/tests/smoke.c -Ltarget/release -lxlcells -lm -Wl,-rpath,"$PWD/target/release" -o out/smoke
./out/smoke
(cd bindings/dart && dart pub get && XLCELLS_LIB="$lib" dart test)
if ! command -v wasm-bindgen >/dev/null && [ -z "$CI" ]; then
  echo "JavaScript LEFT OUT: no wasm-bindgen (cargo install wasm-bindgen-cli --version 0.2.130)"
  exit 0
fi
sh bindings/js/build.sh
(cd bindings/js && node --test)
