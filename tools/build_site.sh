#!/bin/sh
# Builds the app as a site that needs no server of ours: the page (app/web, Jaspr), the
# engine as a WebAssembly module with Polars in it (bindings/web) and the layer between
# them (engine.js), into target/site, with what makes it installable (sw.js, manifest). Any server of files shows it, for example
# `python3 -m http.server -d target/site`. Run from the root of the repository.
set -e
sh tools/build_web.sh
sh tools/build_app.sh >/dev/null
rm -rf target/site
mkdir -p target/site
for f in index.html app.css main.client.dart.js engine.js xlcells.wasm sw.js manifest.webmanifest icon-192.png icon-512.png; do cp "app/web/build/jaspr/$f" target/site/ 2>/dev/null || cp "app/web/web/$f" target/site/; done
ls -l target/site
