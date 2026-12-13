// Généré à la publication. Version 20261213184850.
const VERSION = "20261213184850";
const PREFIX = "tonex";
const APP_CACHE = PREFIX + "-app-" + VERSION;
const DATA_CACHE = PREFIX + "-donnees";
const SKIP_DIRS = ["groupe/"];
const DATA_FILE = "donnees.json";
const FILES = ["./","./assets/arrangementSheet-DvSQG4db.js","./assets/bandSheet-BjhTgY7V.js","./assets/barlow-condensed-latin-500-normal-BgYH2mbd.woff2","./assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2","./assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","./assets/barlow-latin-400-normal-qiz4-Cze.woff2","./assets/barlow-latin-500-normal-BPAOfeC8.woff2","./assets/barlow-latin-600-normal-DILqtrty.woff2","./assets/index-DEh9M2nU.css","./assets/index-VmfKT7V1.js","./assets/jspdf.es.min-DQqAO-wm.js","./assets/pdfSheet-BMqrSW1a.js","./assets/qrcode-B5qZJ9Yy.js","./assets/vide-Gxv9UHE7.js","./icone-180.png","./icone-192.png","./icone-512.png","./icone-maskable-512.png","./manifest.webmanifest"];
const DATA_TIMEOUT_MS = 4000;

// Nouvelle version : elle prend la place de l'ancienne tout de suite (sans attendre que l'appli soit
// complètement fermée, ce qui peut prendre des jours sur un téléphone) ; la page se recharge alors (main.ts).
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX + "-app-") && k !== APP_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function freshData(request) {
  const cache = await caches.open(DATA_CACHE);
  try {
    const res = await Promise.race([
      fetch(request, { cache: "no-store" }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("délai")), DATA_TIMEOUT_MS)),
    ]);
    if (res.ok) await cache.put(DATA_FILE, res.clone());
    return res;
  } catch (err) {
    const copy = await cache.match(DATA_FILE);
    if (!copy) throw err;
    const headers = new Headers(copy.headers);
    headers.set("X-Tonex-Offline", "1");
    return new Response(await copy.blob(), { status: 200, headers });
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const scope = new URL("./", self.location).pathname; // dossier de sw.js
  const rel = url.pathname.startsWith(scope) ? url.pathname.slice(scope.length) : url.pathname;
  if (SKIP_DIRS.some((d) => rel.startsWith(d))) return;
  if (url.pathname.endsWith("/" + DATA_FILE)) return event.respondWith(freshData(req));
  if (req.mode === "navigate") {
    event.respondWith(caches.match("./", { ignoreSearch: true }).then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
