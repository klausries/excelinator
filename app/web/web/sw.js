// The page without the network: what it is made of is kept in the browser as it was
// last fetched, and answered from there when the network (or the bridge) is not there.
// What is asked of the bridge (bridge/, files/) is never kept.
"use strict";

const KEPT = "excelinator-1";
const PARTS = ["./", "app.css", "main.client.dart.js", "engine.js", "xlcells.wasm", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(KEPT).then((c) => c.addAll(PARTS)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== KEPT).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const at = new URL(e.request.url), here = new URL("./", self.location);
  const part = at.href.startsWith(here.href) ? at.href.slice(here.href.length) : null;
  if (e.request.method !== "GET" || part === null || !PARTS.includes(part === "" || part === "index.html" ? "./" : part)) return;
  const name = at.href.split(/[?#]/)[0].replace(/index\.html$/, "");
  e.respondWith(
    fetch(e.request)
      .then((answer) => {
        // (Copied before the page reads it, and kept before this worker may be stopped.)
        if (answer.ok) {
          const copy = answer.clone();
          e.waitUntil(caches.open(KEPT).then((c) => c.put(name, copy)).catch(() => {}));
        }
        return answer;
      })
      .catch(() => caches.match(name).then((kept) => kept ?? Response.error())),
  );
});
