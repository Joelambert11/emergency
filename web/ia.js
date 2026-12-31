/* Reportador con foto o con texto pegado. reportes.js arma siempre un reporte en el teléfono; "Reportar con machine learning" pide otro a /api/reportar
   (formato en ia/formato.mjs) con el texto sin identificación, y la app compara los dos y cada número con el original. Con foto: la persona tapa y recorta, /api/leer (ia/worker.mjs) la pasa a texto y reportes.js arma el reporte en el teléfono.
   Foto y texto viven solo en memoria. */
function PantallaIA({ $, V, esc, linea, titulo, aviso, pintarReporte, confirmar, ops, reporteDe, sinIdentidad, pulirIA, compararReportes, mayus }) {
  const ERRORES = { pausa: "Van muchas lecturas seguidas. Espera un minuto e intenta de nuevo.", cupo: "Se acabó el cupo gratis de hoy. Vuelve a las 7 p. m., hora de Colombia. Mientras tanto, usa el reportador clásico.",
    grande: "La foto pesa demasiado. Recórtala un poco más.", grandeTexto: "El texto es muy largo para la IA. Divídelo por días.", "sin-resultados": "No encontré resultados en la foto. Prueba con una más cercana y sin reflejos." };
  const FALLA = "No se pudo leer la foto. Intenta de nuevo o usa el reportador clásico.";
  let txt = "", fotos = [], img = null, cambios = [], modo = "tapar", estado = "", leyendo = false, falta = false, cortado = false, vez = 0, inf = null, armando = "", fallo = "", visto = false;
  const aqui = () => location.hash === "#reportador";

  /* La foto original más los cambios, en orden. Lo tapado y lo recortado no sale del teléfono; tampoco los datos ocultos de la foto. */
  function armar() {
    const k = Math.min(1, Math.sqrt(3.2e6 / (img.naturalWidth * img.naturalHeight)), 4000 / Math.max(img.naturalWidth, img.naturalHeight));
    let c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    let g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    for (const [m, x, y, w, h] of cambios) {
      if (m === "tapar") { g.fillStyle = "#000"; g.fillRect(x, y, w, h); continue; }
      const n = document.createElement("canvas"); n.width = Math.max(1, Math.round(w)); n.height = Math.max(1, Math.round(h)); g = n.getContext("2d"); g.drawImage(c, x, y, w, h, 0, 0, n.width, n.height); c = n;
    }
    return c;
  }
  let lienzo = null;
  function pintarFoto(caja) {
    const v = $("#ia-lienzo"); if (!v || !lienzo) return; v.width = lienzo.width; v.height = lienzo.height;
    const g = v.getContext("2d"); g.drawImage(lienzo, 0, 0); if (!caja) return; const [x, y, w, h] = caja;
    if (modo === "tapar") { g.fillStyle = "rgb(0 0 0/.75)"; g.fillRect(x, y, w, h); }
    else { g.fillStyle = "rgb(0 0 0/.5)"; g.fillRect(0, 0, v.width, v.height); if (w && h) g.drawImage(lienzo, x, y, w, h, x, y, w, h); }
  }
  /* Escucha en el marco, más ancho que la foto: así vale empezar en el borde o un poco afuera. */
  function dedo(v, marco = v.parentElement) {
    let a = null, caja = null;
    const punto = e => { const r = v.getBoundingClientRect(), f = (n, max) => Math.max(0, Math.min(max, n)); return [f((e.clientX - r.left) * v.width / r.width, v.width), f((e.clientY - r.top) * v.height / r.height, v.height)]; };
    marco.addEventListener("pointerdown", e => { if (leyendo || !e.isPrimary) return; a = punto(e); caja = null; marco.setPointerCapture(e.pointerId); });
    marco.addEventListener("pointermove", e => { if (!a || !e.isPrimary) return; const b = punto(e); caja = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]; pintarFoto(caja); });
    marco.addEventListener("pointercancel", () => { a = caja = null; pintarFoto(); });
    marco.addEventListener("pointerup", () => { const min = v.width / v.getBoundingClientRect().width * (modo === "tapar" ? 6 : 30), va = caja && caja[2] > min && caja[3] > min; if (!a) return;
      if (va) { cambios.push([modo, ...caja]); lienzo = armar(); } a = caja = null; pintarFoto(); $("#ia-deshacer").disabled = !cambios.length; });
  }

  const botonFoto = t => `<label class="boton ancho">${linea("camara")}&nbsp;${t}<input type="file" id="ia-foto" accept="image/*"></label>`;
  const editor = () => `<section class="res medio ia-editor"><h2>Prepara la foto</h2><p>Pasa el dedo sobre el nombre y el documento para taparlos. Recorta para dejar solo los resultados.</p>
    <div class="ops" role="group" aria-label="Qué hace el dedo"><button data-ia-modo="tapar" aria-pressed="${modo === "tapar"}">Tapar</button><button data-ia-modo="recortar" aria-pressed="${modo === "recortar"}">Recortar</button><button id="ia-deshacer"${cambios.length ? "" : " disabled"}>Deshacer</button></div>
    <div class="ia-marco"><canvas id="ia-lienzo" role="img" aria-label="Foto por leer"></canvas></div>
    <button class="pri ancho" id="ia-leer"${leyendo ? " disabled" : ""}>${leyendo ? "Leyendo…" : "Leer con IA"}</button><button class="ancho" id="ia-quitar">Quitar esta foto</button><p class="mut">Al leer, la foto como se ve aquí se envía a Cloudflare.</p></section>`;

  function pintar() {
    titulo("Reportador de paraclínicos", false, "tubo");
    V.innerHTML = `<a class="boton pri ancho" href="#reportador-clasico">${linea("pegar")}&nbsp;Reportador clásico</a>${img ? editor() : botonFoto(fotos.length ? "Agregar otra foto" : "Foto de los paraclínicos")}<p class="error" id="ia-estado" role="alert">${esc(estado)}</p>
    ${fotos.length ? `<details class="ia-fotos" open><summary>${fotos.length > 1 ? `Fotos leídas (${fotos.length})` : "Foto leída"}</summary>${fotos.map((f, i) => `<img src="${f}" alt="Foto leída ${i + 1}">`).join("")}</details>` : ""}
    <label class="ia-caja">${fotos.length ? "Texto leído: corrige aquí lo que no coincida, o pega más" : "O pega aquí los paraclínicos o la lectura de la imagen"}<textarea id="ia-txt" spellcheck="false"></textarea></label><button class="ancho${img ? "" : " pri"}" id="ia-pegar">${linea("pegar")} Pegar y reportar con machine learning</button>${ops()}<button class="ancho" id="ia-limpiar">${linea("papelera")} Limpiar todo</button><div id="rep-res" aria-live="polite"></div>`;
    $("#ia-txt").value = txt; if (img) { lienzo ??= armar(); pintarFoto(); dedo($("#ia-lienzo")); } pintarReporte();
  }
  const repintar = () => { if (!aqui()) return; const y = scrollY; pintar(); scrollTo(0, y); };

  function abrir(archivo) {
    const u = URL.createObjectURL(archivo), i = new Image(), mia = ++vez;
    i.onload = () => { URL.revokeObjectURL(u); if (mia !== vez) return; img = i; cambios = []; lienzo = null; modo = "tapar"; estado = ""; repintar(); $(".ia-editor")?.scrollIntoView({ block: "start" }); };
    i.onerror = () => { URL.revokeObjectURL(u); if (mia !== vez) return; estado = "No se pudo abrir esa foto. Prueba con otra."; repintar(); }; i.src = u;
  }
  async function leer(segura) {
    if (leyendo || !img) return;
    if (!cambios.length && !segura) return confirmar("¿La foto no muestra datos del paciente?", "No la has tapado ni recortado. Si se ve el nombre o el documento, vuelve y tápalos.", "Leer", () => leer(true), "camara");
    const foto = lienzo.toDataURL("image/jpeg", .85), mia = ++vez; leyendo = true; estado = ""; repintar();
    let r = null, d = null, caido = false;
    try { r = await fetch("/api/leer", { method: "POST", headers: { "Content-Type": "text/plain" }, body: foto }); d = await r.json(); } catch { caido = !r; }
    if (mia !== vez) return; leyendo = false;
    if (r?.ok && d?.texto) { txt = txt.trim() ? txt.trimEnd() + "\n" + d.texto : d.texto; fotos.push(foto); img = lienzo = null; cambios = []; falta = true; cortado ||= !!d.cortado; }
    else estado = caido ? "No hay conexión. La lectura con IA necesita internet; el reportador clásico no." : ERRORES[d?.error] ?? FALLA;
    repintar(); if (aqui() && fotos.length && !img) $(".ia-fotos")?.scrollIntoView({ block: "start" }); else if (aqui()) $("#ia-estado")?.scrollIntoView({ block: "center" });
  }
  /* ---------- Reporte con IA ---------- */
  const listo = () => !!inf && inf.de === txt;
  /* El panel solo lleva lo que falta o cambió. Lo que la IA escribió y no está en el original se resalta en el propio reporte. */
  const diferencias = () => { const reglas = reporteDe(txt, false).texto, c = compararReportes(reglas, inf.texto, txt), una = new Set(reglas.match(/^> \d\d\/\d\d\/\d{4}:/gm)).size < 2;
    return { ...c, falta: [...c.faltan.map(x => (una ? x.replace(/^\d\d\/\d\d /, "") : x)), ...(c.lectura?.faltan.length ? [`Lectura de la imagen: ${c.lectura.faltan.slice(0, 12).join(", ")}`] : [])] }; };
  const resaltar = (t, c) => { let img = false; const n = new Set(c.nuevos), w = new Set(c.lectura?.nuevas), llano = x => x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const h = t.split("\n").map(l => { if (/^imagen/i.test(l)) img = true; return /^>/.test(l) ? esc(l) : l.split(/(\d+(?:[.,]\d+)*|\p{L}+)/u).map((x, i) => (i % 2 && (n.has(x.replace(/,/g, ".")) || img && w.has(llano(x))) ? `<mark>${esc(x)}</mark>` : esc(x))).join(""); }).join("\n"); return c.cualis.reduce((x, q) => { const y = esc(mayus(q)); return x.replace(y, () => `<mark>${y}</mark>`); }, h); };
  function bloque() {
    if (!listo()) return `<button class="pri ancho" id="ia-reportar"${armando ? " disabled" : ""}>${armando ? "La IA está armando el reporte…" : "Reportar con machine learning"}</button>${fallo ? `<p class="error" role="alert">${esc(fallo)}</p>` : ""}<details class="ia-envio"><summary>Qué se envía a la IA</summary><p class="mut">Quito nombre, documento, órdenes y firmas. Revisa que no quede ningún dato del paciente: si queda, bórralo en la caja.</p><p class="mut texto">${esc(sinIdentidad(txt))}</p></details>`;
    const c = diferencias(), html = resaltar(mayus(inf.texto), c), marca = html.includes("<mark>"), xs = c.falta;
    return `<section class="res"><h2>Reporte con IA</h2><p class="texto">${html}</p>${inf.cortado ? `<p class="error">El reporte quedó cortado: falta el final. Divide el texto por días.</p>` : ""}${xs.length ? `<div class="revisa"><b>Falta o cambió en el de la IA</b><ul>${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : marca ? `<p class="mut">Lo resaltado no está en tu texto original.</p>` : c.soloIA.length || c.lectura || inf.cortado ? "" : `<p class="mut">Coincide con el reporte sin IA.</p>`}
      ${falta ? `<p>Compara cada valor con la foto.</p><button class="pri ancho" id="ia-comparado">Ya lo comparé con la foto</button>` : (xs.length || marca || inf.cortado) && !visto ? `<button class="pri ancho" id="ia-visto">Ya lo revisé</button>` : `<button class="copia ancho" data-rep="ia">Copiar reporte</button>`}</section>`;
  }
  async function reportar() {
    const de = txt, mia = {}; if (armando || !de.trim() || listo()) return; armando = mia; fallo = ""; pintarReporte();
    let r = null, d = null, caido = false;
    try { r = await fetch("/api/reportar", { method: "POST", headers: { "Content-Type": "text/plain" }, body: sinIdentidad(de) }); d = await r.json(); } catch { caido = !r; }
    if (armando !== mia) return; armando = "";
    if (r?.ok && d?.texto) { inf = { de, texto: pulirIA(d.texto, reporteDe(de, false).texto), cortado: !!d.cortado }; visto = false; if (de !== txt) fallo = "Cambiaste el texto mientras la IA trabajaba. Toca de nuevo."; }
    else fallo = caido ? "No hay conexión. Abajo tienes el reporte sin IA." : d?.error === "grande" ? ERRORES.grandeTexto : d?.error === "sin-resultados" ? "La IA no encontró resultados en el texto." : ERRORES[d?.error] ?? "La IA no respondió. Intenta de nuevo; abajo tienes el reporte sin IA.";
    if (aqui()) { pintarReporte(); $("#rep-res").scrollIntoView({ block: "start" }); }
  }
  function limpiar() { inf = null; armando = fallo = ""; visto = false; vez++; txt = estado = ""; fotos = []; img = lienzo = null; cambios = []; leyendo = falta = cortado = false; }

  function clic(b) {
    if (b.id === "ia-leer") leer();
    else if (b.dataset.iaModo) { modo = b.dataset.iaModo; document.querySelectorAll("[data-ia-modo]").forEach(x => x.setAttribute("aria-pressed", x === b)); }
    else if (b.id === "ia-deshacer") { cambios.pop(); lienzo = armar(); pintarFoto(); b.disabled = !cambios.length; }
    else if (b.id === "ia-quitar") { vez++; leyendo = false; img = lienzo = null; cambios = []; estado = ""; repintar(); }
    else if (b.id === "ia-limpiar") { limpiar(); pintar(); scrollTo(0, 0); }
    else if (b.id === "ia-reportar") reportar();
    else if (b.id === "ia-visto") { visto = true; pintarReporte(); aviso("Listo para copiar"); }
    else if (b.id === "ia-comparado") { falta = false; visto = true; pintarReporte(); aviso("Listo para copiar"); }
    else return false; return true;
  }
  function escribir(e) { if (e.id !== "ia-txt") return false; poner(e.value); return true; }
  function poner(t) { txt = t; fallo = ""; if (!txt.trim()) falta = cortado = false; pintarReporte(); }
  document.addEventListener("change", e => { if (e.target.id === "ia-foto" && e.target.files[0]) abrir(e.target.files[0]); });
  return { bloque, reportar, abierto: () => !listo() && !armando, salida: () => mayus(inf?.texto ?? ""), pintar, clic, poner, escribir, limpiar, texto: () => txt, falta: () => falta, cortado: () => cortado, hay: () => !!(txt || fotos.length || img) };
}
