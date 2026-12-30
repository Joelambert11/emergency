/* Reportador con foto: la persona tapa y recorta, /api/leer (ia/worker.mjs) la pasa a texto y reportes.js arma el reporte en el teléfono.
   Foto y texto viven solo en memoria. La clave de lectura queda en "urg-ia-clave", solo en este dispositivo y fuera del respaldo. */
function PantallaIA({ $, V, esc, linea, titulo, aviso, cargar, guardar, pintarReporte, confirmar, ops }) {
  const ERRORES = { clave: "La clave no coincide. Revísala abajo, en Clave de lectura.", "sin-clave": "Falta crear la clave en Cloudflare. Mira los pasos abajo, en Clave de lectura.", cupo: "Se acabó el cupo gratis de hoy. Vuelve a las 7 p. m., hora de Colombia. Mientras tanto, usa el reportador clásico.",
    grande: "La foto pesa demasiado. Recórtala un poco más.", "sin-resultados": "No encontré resultados en la foto. Prueba con una más cercana y sin reflejos." };
  const FALLA = "No se pudo leer la foto. Intenta de nuevo o usa el reportador clásico.";
  let txt = "", fotos = [], img = null, cambios = [], modo = "tapar", estado = "", leyendo = false, falta = false, cortado = false, vez = 0;
  const aqui = () => location.hash === "#reportador", clave = () => cargar("ia-clave", "");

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

  const botonFoto = t => `<label class="boton pri ancho">${linea("camara")}&nbsp;${t}<input type="file" id="ia-foto" accept="image/*"></label>`;
  const editor = () => `<section class="res medio ia-editor"><h2>Prepara la foto</h2><p>Pasa el dedo sobre el nombre y el documento para taparlos. Recorta para dejar solo los resultados.</p>
    <div class="ops" role="group" aria-label="Qué hace el dedo"><button data-ia-modo="tapar" aria-pressed="${modo === "tapar"}">Tapar</button><button data-ia-modo="recortar" aria-pressed="${modo === "recortar"}">Recortar</button><button id="ia-deshacer"${cambios.length ? "" : " disabled"}>Deshacer</button></div>
    <div class="ia-marco"><canvas id="ia-lienzo" role="img" aria-label="Foto por leer"></canvas></div>
    <button class="pri ancho" id="ia-leer"${leyendo ? " disabled" : ""}>${leyendo ? "Leyendo…" : "Leer con IA"}</button><button class="ancho" id="ia-quitar">Quitar esta foto</button><p class="mut">Al leer, la foto como se ve aquí se envía a Cloudflare.</p></section>`;
  const claveHtml = () => `<details class="ia-clave"${clave() ? "" : " open"}><summary>Clave de lectura${clave() ? "" : ": falta"}</summary><form id="ia-f-clave"><p class="mut">Se escribe una sola vez en cada dispositivo. Evita que otras personas gasten tu cupo.</p><label>Clave<input id="ia-clave" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" required minlength="12"></label><button class="ancho">Guardar clave</button></form>
    <details><summary>Cómo crearla en Cloudflare</summary><ol><li>Entra a dash.cloudflare.com y abre Workers y Pages (Compute).</li><li>Abre el proyecto <b>emergency</b> y entra a Configuración (Settings), Variables y secretos (Variables and Secrets).</li><li>Agrega una variable de tipo <b>Secreto</b> (Secret) con el nombre <b>CLAVE_IA</b>.</li><li>En el valor, inventa una clave de 12 caracteres o más que no uses en otro lugar. Guarda e implementa (Deploy).</li><li>Escribe esa misma clave aquí arriba.</li></ol></details></details>`;

  function pintar() {
    titulo("Reportador de paraclínicos", false, "tubo");
    V.innerHTML = `<a class="boton ancho" href="#reportador-clasico">${linea("pegar")}&nbsp;Reportador clásico</a>${img ? editor() : botonFoto(fotos.length ? "Agregar otra foto" : "Foto de los paraclínicos")}<p class="error" id="ia-estado" role="alert">${esc(estado)}</p>
    ${fotos.length ? `<details class="ia-fotos" open><summary>${fotos.length > 1 ? `Fotos leídas (${fotos.length})` : "Foto leída"}</summary>${fotos.map((f, i) => `<img src="${f}" alt="Foto leída ${i + 1}">`).join("")}</details>` : ""}
    <div id="ia-texto"${txt || fotos.length ? "" : " hidden"}><label>Texto leído: corrige aquí lo que no coincida<textarea id="ia-txt" spellcheck="false"></textarea></label>${ops()}<button class="ancho" id="ia-limpiar">${linea("papelera")} Limpiar todo</button></div><div id="rep-res" aria-live="polite"></div>${claveHtml()}`;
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
    if (!clave()) { estado = "Primero escribe la clave de lectura, abajo."; repintar(); $("#ia-clave").focus(); return; }
    if (!cambios.length && !segura) return confirmar("¿La foto no muestra datos del paciente?", "No la has tapado ni recortado. Si se ve el nombre o el documento, vuelve y tápalos.", "Leer", () => leer(true), "camara");
    const foto = lienzo.toDataURL("image/jpeg", .85), mia = ++vez; leyendo = true; estado = ""; repintar();
    let r = null, d = null, caido = false;
    try { r = await fetch("/api/leer", { method: "POST", headers: { "Content-Type": "text/plain", "X-Clave": encodeURIComponent(clave()) }, body: foto }); d = await r.json(); } catch { caido = !r; }
    if (mia !== vez) return; leyendo = false;
    if (r?.ok && d?.texto) { txt = txt.trim() ? txt.trimEnd() + "\n" + d.texto : d.texto; fotos.push(foto); img = lienzo = null; cambios = []; falta = true; cortado ||= !!d.cortado; }
    else estado = caido ? "No hay conexión. La lectura con IA necesita internet; el reportador clásico no." : ERRORES[d?.error] ?? FALLA;
    repintar(); if (aqui() && fotos.length && !img) $(".ia-fotos")?.scrollIntoView({ block: "start" }); else if (aqui()) $("#ia-estado")?.scrollIntoView({ block: "center" });
  }
  function limpiar() { vez++; txt = estado = ""; fotos = []; img = lienzo = null; cambios = []; leyendo = falta = cortado = false; }

  function clic(b) {
    if (b.id === "ia-leer") leer();
    else if (b.dataset.iaModo) { modo = b.dataset.iaModo; document.querySelectorAll("[data-ia-modo]").forEach(x => x.setAttribute("aria-pressed", x === b)); }
    else if (b.id === "ia-deshacer") { cambios.pop(); lienzo = armar(); pintarFoto(); b.disabled = !cambios.length; }
    else if (b.id === "ia-quitar") { vez++; leyendo = false; img = lienzo = null; cambios = []; estado = ""; repintar(); }
    else if (b.id === "ia-limpiar") { limpiar(); pintar(); scrollTo(0, 0); }
    else if (b.id === "ia-comparado") { falta = false; pintarReporte(); aviso("Listo para copiar"); }
    else return false; return true;
  }
  function escribir(e) { if (e.id !== "ia-txt") return false; txt = e.value; pintarReporte(); return true; }
  document.addEventListener("change", e => { if (e.target.id === "ia-foto" && e.target.files[0]) abrir(e.target.files[0]); });
  function enviar(f) { if (f.id !== "ia-f-clave") return false; const k = $("#ia-clave").value.trim(); if (k.length < 12) aviso("La clave tiene 12 caracteres o más"); else if (!guardar("ia-clave", k)) aviso("No se pudo guardar en este dispositivo"); else { estado = ""; repintar(); aviso("Clave guardada"); } return true; }
  return { pintar, clic, enviar, escribir, limpiar, texto: () => txt, falta: () => falta, cortado: () => cortado, hay: () => !!(txt || fotos.length || img) };
}
