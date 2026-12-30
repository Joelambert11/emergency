/* Sube VERSION en cada cambio publicado para que el celular reciba lo nuevo. */
const VERSION = "urg-68", ARCHIVOS = ["./", "estilos.css", "datos.js", "scores.js", "gases.js", "paraclinica.js", "procedimientos.js", "farmacologia.js", "plantillas.js", "reportes.js", "siglas.js", "config.js", "cuentas.js", "app.js", "manifest.webmanifest", "atkinson.woff2", "icono-192.png", "icono-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("urg-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET" && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
