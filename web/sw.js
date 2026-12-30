/* Sube VERSION en cada cambio publicado para que el celular reciba lo nuevo. */
const VERSION = "urg-106", ARCHIVOS = ["./", "estilos.css", "datos.js", "scores.js", "gases.js", "paraclinica.js", "procedimientos.js", "farmacologia.js", "oftalmologia.js", "plantillas.js", "paro.js", "reportes.js", "dosis.js", "ecg.js", "paginas.js", "siglas.js", "usos.js", "config.js", "cuentas.js", "app.js", "manifest.webmanifest", "atkinson.woff2", "app-180.png", "app-192.png", "app-512.png", "favicon-48.png", "favicon.ico", "marca-96.png"];
/* La versión nueva espera a que la persona toque Actualizar. Las instalaciones viejas, sin ese aviso (no tienen paro.js) o con el botón dañado (urg-76 a urg-84), se actualizan solas. */
const sinAviso = async () => { for (const k of await caches.keys()) if (k.startsWith("urg-") && k !== VERSION && (/^urg-(7[6-9]|8[0-4])$/.test(k) || !await (await caches.open(k)).match("paro.js"))) return true; return false; };
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(sinAviso).then(x => x && self.skipWaiting())));
self.addEventListener("message", e => { if (e.data === "actualizar") self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("urg-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET" && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || (/\/ecg\/[\w-]+\.webp$/.test(new URL(e.request.url).pathname) ? trazado(e.request) : fetch(e.request)))); });
/* Los trazados de ECG pesan: se guardan en una caché aparte, que sigue entre versiones, a medida que se ven. */
const trazado = async q => { const r = await fetch(q); if (r.ok) { const c = r.clone(); caches.open("ecg-1").then(k => k.put(q, c)).catch(() => {}); } return r; };
