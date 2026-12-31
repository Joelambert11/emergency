/* Modo RCP (adultos, AHA 2025). El estado es una lista de sucesos { ev: [[hora en ms, clase, dato]] }: todo lo demás se deduce de ella, así "Deshacer" solo quita el último.
   Se guarda en el dispositivo ("urg-paro") mientras dura, por si el teléfono cierra la app, y se borra al salir. No lleva datos del paciente. */
const Paro = (() => {
  const CICLO = 120, AVISO = 105, RITMOS = { fv: "FV", tv: "TV sin pulso", aesp: "AESP", asis: "Asistolia" }, desf = x => x === "fv" || x === "tv";
  const CAUSAS = [["hipovol", "Hipovolemia", "Líquidos o sangre, y controla el sangrado"], ["hipox", "Hipoxia", "Oxígeno al 100 % y vía aérea permeable"], ["acid", "Acidosis", "Ventila bien. Bicarbonato solo con indicación clara"], ["pot", "Potasio alto o bajo", "Gases con potasio, y trata según el valor"], ["hipot", "Hipotermia", "Mide la temperatura y recalienta"],
    ["neumo", "Neumotórax a tensión", "Descomprime sin esperar imagen"], ["tapon", "Taponamiento", "Ecografía en la pausa y pericardiocentesis"], ["tox", "Tóxicos", "Busca el antídoto"], ["tep", "Trombosis pulmonar", "Ecografía, y considera trombólisis"], ["cor", "Trombosis coronaria", "Considera angiografía de urgencia"]];
  const OTROS = { acc: "Acceso IV o IO", via: "Vía aérea avanzada", eco: "Ecografía", liq: "Líquidos", san: "Sangre", cal: "Calcio", bic: "Bicarbonato", mag: "Magnesio", tro: "Trombólisis", mec: "Compresor mecánico" };
  const POS = [["via", "Vía aérea revisada y confirmada con capnografía"], ["o2", "SpO₂ de 90 a 98 %. Oxígeno al 100 % hasta poder medirla"], ["co2", "PaCO₂ de 35 a 45 mmHg"], ["pam", "PAM de 65 mmHg o más, con vasopresor o líquidos"], ["ecg", "ECG de 12 derivaciones"], ["img", "Ecografía o TAC si la causa no es clara"], ["cor", "Angiografía de urgencia si hay elevación del ST, choque cardiogénico o arritmia refractaria"], ["temp", "Si no obedece órdenes: control de temperatura entre 32 y 37,5 °C"], ["eeg", "Si no obedece órdenes: EEG"], ["glu", "Glucemia entre 70 y 180 mg/dL"]];
  const FIN = { rce: "Recuperó la circulación", fall: "Fallecimiento", tras: "Traslado con RCP en curso" };
  /* Estado a partir de los sucesos. rcp: segundos acumulados de reanimación en las etapas ya cerradas. */
  function leer(ev) {
    const s = { ini: ev[0][0], fase: "paro", desde: ev[0][0], ciclo: ev[0][0], n: 1, rit: null, rits: [], pend: false, des: 0, adr: [], ami: [], lid: [], otros: {}, causas: [], pos: [], rce: null, fin: null, rcp: 0 };
    for (const [t, k, x] of ev) {
      if (k === "rit") { s.rit = x; s.rits.push(x); s.pend = desf(x); if (!s.pend) { if (t > s.ini && s.rits.length > 1) s.n++; s.ciclo = t; } }
      else if (k === "des") { s.des++; s.pend = false; if (s.des > 1 || s.rits.length > 1) s.n++; s.ciclo = t; }
      else if (k === "adr" || k === "ami" || k === "lid") s[k].push(t);
      else if (k === "otro") s.otros[x] = (s.otros[x] ?? 0) + 1;
      else if (k === "cau") s.causas = s.causas.includes(x) ? s.causas.filter(y => y !== x) : [...s.causas, x];
      else if (k === "pos") s.pos = s.pos.includes(x) ? s.pos.filter(y => y !== x) : [...s.pos, x];
      else if (k === "rce") { s.fase = "rce"; s.rce = t; s.rcp += (t - s.desde) / 1000; s.pend = false; }
      else if (k === "rep") { s.fase = "paro"; s.desde = s.ciclo = t; s.n++; s.rit = null; }
      else if (k === "fin") { if (s.fase === "paro") s.rcp += (t - s.desde) / 1000; s.fase = "fin"; s.fin = [t, x]; }
    }
    return s;
  }
  const seg = (a, b) => Math.max(0, Math.floor((b - a) / 1000));
  /* Qué toca ahora, lo más urgente primero: [nivel, título, detalle]. "ya" = hazlo; "pronto" = prepárate; "sigue" = nada pendiente. */
  function guia(s, t) {
    const g = [], c = seg(s.ciclo, t), d = desf(s.rit), adr = s.adr.at(-1), anti = s.ami.length + s.lid.length;
    if (s.pend) g.push(["ya", "Descarga", s.des ? "Energía igual o mayor que la anterior. Después, RCP de inmediato" : "Bifásica de 120 a 200 J según el fabricante; si no lo sabes, la máxima. Monofásica, 360 J. Después, RCP de inmediato"]);
    else if (c >= CICLO) g.push(["ya", "Revisa el ritmo", "Cambia a quien comprime. Marca el ritmo abajo"]);
    if (!s.rit) g.push(["ya", "RCP y monitor", "Oxígeno, monitor o desfibrilador. Marca el ritmo apenas lo veas"]);
    if (adr === undefined ? s.rit && (!d || s.des >= 2) : seg(adr, t) >= 180) g.push([adr === undefined || seg(adr, t) >= 300 ? "ya" : "pronto", "Adrenalina 1 mg", adr === undefined ? "IV o IO. Repite cada 3 a 5 minutos" : `La última fue hace ${reloj(seg(adr, t))}`]);
    if (d && !s.pend && s.des >= 3 && !anti) g.push(["ya", "Amiodarona 300 mg o lidocaína", "FV o TV que no cede. Lidocaína: 1 a 1,5 mg/kg"]);
    if (d && !s.pend && s.des >= 5 && anti === 1) g.push(["ya", s.lid.length ? "Lidocaína, segunda dosis" : "Amiodarona 150 mg", s.lid.length ? "0,5 a 0,75 mg/kg" : "Segunda dosis"]);
    if (!s.pend && c >= AVISO && c < CICLO) g.push(["pronto", "Prepara la revisión", "Quién sigue comprimiendo y desfibrilador listo"]);
    return g.length ? g : [["sigue", "RCP de calidad", `100 a 120 por minuto, 5 cm o más, y deja reexpandir el tórax. ${s.otros.via ? "1 ventilación cada 6 segundos" : "30:2 sin vía aérea avanzada"}`]];
  }
  /* Avisos sonoros que ya deberían haber sonado: [clave única, tipo]. */
  function avisos(s, t) {
    if (s.fase !== "paro") return []; const a = [], c = seg(s.ciclo, t), adr = s.adr.at(-1);
    if (!s.pend && c >= AVISO && c < CICLO) a.push([`p${s.ciclo}`, "pronto"]);
    if (!s.pend && c >= CICLO) a.push([`c${s.ciclo}-${Math.floor((c - CICLO) / 20)}`, "ritmo"]);
    if (adr !== undefined) { const h = seg(adr, t); if (h >= 300) a.push([`e5${adr}`, "adrenalina"]); else if (h >= 180) a.push([`e3${adr}`, "adrenalina"]); }
    return a;
  }
  const dos = n => String(n).padStart(2, "0"), reloj = n => `${Math.floor(n / 60)}:${dos(n % 60)}`, hora = t => { const d = new Date(t); return `${dos(d.getHours())}:${dos(d.getMinutes())}`; };
  function linea([t, k, x], i, ev) {
    const n = ev.slice(0, i + 1).filter(e => e[1] === k).length;
    return { ini: "Inicia RCP", rit: `Ritmo: ${RITMOS[x]}`, des: `Descarga ${n}: ${x ? `${x} J` : "___ J"}`, adr: `Adrenalina 1 mg, dosis ${n}`, ami: `Amiodarona ${x} mg`, lid: `Lidocaína ___ mg, dosis ${n}`, otro: OTROS[x], rce: "Recupera la circulación espontánea", rep: "Pierde el pulso de nuevo, reinicia RCP", fin: x === "rce" ? "Cierra el registro" : FIN[x] }[k];
  }
  const registro = ev => ev.map((e, i) => [e[0], linea(e, i, ev)]).filter(x => x[1]);
  function resumen(ev) {
    const s = leer(ev), t = s.fin?.[0] ?? ev.at(-1)[0], min = seg(0, s.rcp * 1000), d = new Date(s.ini), lista = (xs, de) => xs.map(x => de.find(y => y[0] === x)[1].toLowerCase()).join(", "), mg = ev.filter(e => e[1] === "ami").reduce((a, e) => a + e[2], 0);
    return [".::: NOTA DE REANIMACIÓN CARDIOPULMONAR :::.", "", `Fecha: ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`, `Inicio: ${hora(s.ini)}. Fin: ${hora(t)}`, `Tiempo de RCP: ${Math.floor(min / 60)} min ${min % 60} s`, `Ritmo inicial: ${RITMOS[s.rits[0]] ?? "___"}`,
      `Descargas: ${s.des}`, `Adrenalina: ${s.adr.length ? `${s.adr.length} mg en ${s.adr.length} dosis` : "no"}`, mg && `Amiodarona: ${mg} mg`, s.lid.length && `Lidocaína: ___ mg en ${s.lid.length} dosis`, s.causas.length && `Causas reversibles revisadas: ${lista(s.causas, CAUSAS)}`,
      `Desenlace: ${s.fin ? FIN[s.fin[1]].toLowerCase() : "___"}${s.rce && s.fin?.[1] === "rce" ? ` a las ${hora(s.rce)}` : ""}`, s.pos.length && `\nCuidado posparo realizado:\n${s.pos.map(x => "- " + POS.find(y => y[0] === x)[1]).join("\n")}`, "\nCronología:", ...registro(ev).map(([h, x]) => `${hora(h)} (${reloj(seg(s.ini, h))}) ${x}`)].filter(x => x !== 0 && x !== false && x !== undefined).join("\n");
  }
  return { leer, guia, avisos, resumen, registro, reloj, hora, seg, desf, RITMOS, CAUSAS, OTROS, POS, FIN, CICLO, AVISO,
    refs: [["Algoritmos AHA 2025 de paro, cuidado posparo y embarazo (AHA International)", "https://irishheart.ie/wp-content/uploads/2026/02/JN-2788_ACLS-Posters-International-English.pdf"], ["Guía AHA de soporte vital avanzado. Circulation 2025;152:S538", "https://doi.org/10.1161/CIR.0000000000001376"], ["Guía AHA de cuidado posparo. Circulation 2025;152:S673", "https://doi.org/10.1161/CIR.0000000000001375"], ["Resumen de las recomendaciones AHA 2025. EMCrit", "https://emcrit.org/emcrit/2025-aha-acls-guidelines/"]] };
})();

/* Pantalla, sonido y reloj. app.js entrega sus ayudas. */
function PantallaParo({ $, V, guardar, cargar, quitar, copiar, mayusculas, confirmar, aviso, linea, titulo, fuentes, icono, peso }) {
  const P = Paro, aqui = () => location.hash === "#paro", vib = x => { try { navigator.vibrate?.(x); } catch { /* sin vibración */ } };
  let st = cargar("paro", null), sonados = new Set(), audio = null, metro = false, prox = 0, pantalla = null, abiertos = new Set(), desde = "inicio", tic = null;
  if (st && !(Array.isArray(st.ev) && st.ev[0]?.[1] === "ini" && Date.now() - st.ev.at(-1)[0] < 24 * 36e5)) { quitar("paro"); st = null; }
  const ajuste = { son: true, j: "" }, activo = () => !!st && st.ev.at(-1)[1] !== "fin", salvar = () => { if (!guardar("paro", st)) aviso("No se pudo guardar: no cierres la app"); };
  if (st) { ajuste.son = st.son !== false; ajuste.j = st.j ?? ""; }

  /* Sonido: el iPhone solo lo permite tras un toque, y lo calla si está en silencio. */
  const despertar = () => { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume(); } catch { audio = null; } };
  const pito = (t, hz, dura, vol) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = "square"; o.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dura); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dura); };
  const sonar = tipo => { vib(tipo === "ritmo" ? [300, 100, 300] : 200); if (!ajuste.son || audio?.state !== "running") return; const t = audio.currentTime + 0.02; for (const [i, hz] of (tipo === "ritmo" ? [1320, 1320, 1320] : tipo === "adrenalina" ? [740, 988] : [880]).entries()) pito(t + i * 0.22, hz, 0.18, 0.25); };
  const compas = () => { if (!metro || audio?.state !== "running") return; const paso = 60 / 110; if (prox < audio.currentTime) prox = audio.currentTime + 0.05; while (prox < audio.currentTime + 1.2) { pito(prox, 1600, 0.035, 0.3); prox += paso; } };
  const vigilia = async () => { try { if (activo() && aqui() && document.visibilityState === "visible") { if (!pantalla || pantalla.released) pantalla = await navigator.wakeLock?.request("screen"); } else { await pantalla?.release(); pantalla = null; } } catch { pantalla = null; } };

  const nodo = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; };
  const guiaHtml = xs => xs.map(([n, t, d]) => `<div class="p-paso ${n}"><b>${t}</b><span>${d}</span></div>`).join("");
  function latido() {
    const b = $("#paro-b"); b.classList.toggle("vivo", activo()); if (!activo()) { nodo("#paro-b span", "RCP"); return; }
    const t = Date.now(), s = P.leer(st.ev); nodo("#paro-b span", P.reloj(P.seg(s.fase === "rce" ? s.rce : s.ini, t))); compas();
    for (const [k, tipo] of P.avisos(s, t)) if (!sonados.has(k)) { sonados.add(k); sonar(tipo); if (!aqui()) aviso(tipo === "ritmo" ? "RCP: revisa el ritmo" : tipo === "pronto" ? "RCP: en 15 segundos revisa el ritmo" : "RCP: toca adrenalina"); }
    if (!aqui() || !$("#p-total")) return;
    nodo("#p-total", P.reloj(P.seg(s.fase === "rce" ? s.rce : s.ini, t))); if (s.fase !== "paro") return;
    const c = P.seg(s.ciclo, t), falta = P.CICLO - c, caja = $("#p-ciclo"), nivel = s.pend || falta <= 0 ? "ya" : c >= P.AVISO ? "pronto" : "";
    if (caja.dataset.nivel !== nivel) caja.dataset.nivel = nivel;
    nodo("#p-cuenta", falta > 0 ? P.reloj(falta) : `+${P.reloj(-falta)}`); nodo("#p-que", s.pend ? "Descarga pendiente" : falta > 0 ? `Ciclo ${s.n}: faltan para revisar el ritmo` : "Tiempo de revisar el ritmo"); $("#p-barra").style.width = Math.min(100, c / P.CICLO * 100) + "%";
    const g = guiaHtml(P.guia(s, t)); if ($("#p-guia").dataset.g !== g) { $("#p-guia").innerHTML = g; $("#p-guia").dataset.g = g; }
    nodo("#p-adr", s.adr.length ? `${s.adr.length} dosis, hace ${P.reloj(P.seg(s.adr.at(-1), t))}` : "IV o IO");
  }
  const plegado = (id, t, n, dentro) => `<details class="plegable p-det" data-pd="${id}"${abiertos.has(id) ? " open" : ""}><summary><b>${t}</b><span>${n || ""}</span></summary>${dentro}</details>`;
  const bitacora = () => plegado("reg", "Registro", st.ev.length, `<ol class="p-reg">${P.registro(st.ev).reverse().map(([h, x]) => `<li><time>${P.hora(h)}</time> ${x}</li>`).join("")}</ol>`);
  const pieParo = () => fuentes(P.refs);
  const descargo = `<section class="p-descargo"><h2>Disclaimer</h2><p>Hice esta herramienta como apoyo para personal de salud entrenado en reanimación de adultos. Los avisos son una guía: no reemplazan tu juicio clínico, al líder del equipo ni el protocolo de tu institución.</p><p>Verifica siempre el ritmo, los tiempos y las dosis. Si la app falla o te distrae, déjala y sigue con el paciente.</p><p class="p-firma">Joe Lambert</p></section>`;
  const chip = (k, x, t, on, sub = "") => `<button data-pe="${k}" data-px="${x}" aria-pressed="${!!on}">${t}${sub}</button>`;
  function pintar() {
    if (!aqui()) return; titulo("Modo RCP", true, "paro"); vigilia();
    if (!st) { V.innerHTML = `<p class="mut">Cronómetro, avisos y registro de una reanimación en adultos. El conteo empieza cuando toques Iniciar.</p><button class="p-rojo ancho p-inicio" data-pa="iniciar">${linea("paro")} Iniciar ahora</button>${descargo}<section class="p-fuentes"><h2>Fuentes</h2><ul>${P.refs.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")}</ul></section>`; return; }
    const s = P.leer(st.ev), kg = peso(), mg = (a, b) => kg ? `${Math.round(a * kg)} a ${Math.round(b * kg)} mg` : `${String(a).replace(".", ",")} a ${String(b).replace(".", ",")} mg/kg`;
    const ajustes = `<div class="p-fila"><button data-pa="son" aria-pressed="${ajuste.son}">${linea(ajuste.son ? "sonido" : "mudo")} Avisos</button>${s.fase === "paro" ? `<button data-pa="metro" aria-pressed="${metro}">${linea("compas")} 110/min</button>` : ""}<button data-pa="deshacer"${st.ev.length < 2 ? " disabled" : ""}>${linea("deshacer")} Deshacer</button></div>`;
    if (s.fase === "fin") V.innerHTML = `<div class="res"><p class="texto" id="p-texto"></p><div class="acc pares"><button class="copia" data-pa="copiar">Copiar normal</button><button class="copia" data-pa="copiarm">Copiar en MAYÚSCULAS</button></div></div><p class="mut">Revisa las horas y completa los espacios ___ antes de pasarlo a la historia.</p><div class="acc"><button data-pa="deshacer">Volver a la RCP</button><button data-pa="borrar">${linea("papelera")} Borrar y salir</button></div>`;
    else if (s.fase === "rce") V.innerHTML = `<div class="p-tarjeta rce"><span>Tiempo desde que recuperó el pulso</span><b id="p-total"></b></div>
      <section class="proc"><h2>Cuidado posparo</h2>${P.POS.map(([k, t]) => `<label class="marca-paso"><input type="checkbox" data-ppos="${k}"${s.pos.includes(k) ? " checked" : ""}><span>${t}</span></label>`).join("")}</section>
      <button class="p-rojo ancho" data-pe="rep">${linea("paro")} Perdió el pulso: reiniciar RCP</button><button class="ancho pri p-sep" data-pe="fin" data-px="rce">Terminar y ver el resumen</button>${ajustes}
      <div class="acc"><a class="p-ir" href="#calc-g-norepinefrina">Norepinefrina</a><a class="p-ir" href="#sis-vent">Ventilación</a><a class="p-ir" href="#calc-gases">Gases</a></div>${bitacora()}${pieParo()}`;
    else V.innerHTML = `<div class="p-tarjeta" id="p-ciclo"><div class="p-arriba"><span>Inicio ${P.hora(s.ini)}</span><span>Total <b id="p-total"></b></span></div><b id="p-cuenta"></b><span id="p-que"></span><i><i id="p-barra"></i></i></div>
      <div id="p-guia" aria-live="polite"></div>
      <h2>Ritmo</h2><div class="p-ritmos">${Object.entries(P.RITMOS).map(([k, t]) => `<button data-pe="rit" data-px="${k}" aria-pressed="${s.rit === k}">${k === "tv" ? "TV" : t}<small>${P.desf(k) ? "Desfibrilable" : "No desfibrilable"}</small></button>`).join("")}</div>
      <button class="p-verde ancho" data-pe="rce">${linea("cardio")} Recuperó el pulso</button>
      <h2>Acciones</h2><div class="p-acc"><button data-pe="des" class="${s.pend ? "toca" : ""}"><b>Descarga</b><small>${s.des ? `${s.des} ${s.des > 1 ? "dadas" : "dada"}` : "Ninguna"}</small></button><button data-pe="adr"><b>Adrenalina 1 mg</b><small id="p-adr"></small></button>
        <button data-pe="ami"><b>Amiodarona ${s.ami.length ? 150 : 300} mg</b><small>${s.ami.length > 1 ? "Completa: la AHA no indica más" : s.ami.length ? "Segunda dosis" : "Primera dosis"}</small></button><button data-pe="lid"><b>Lidocaína</b><small>${s.lid.length > 1 ? "Completa: la AHA no indica más" : s.lid.length ? `1 dosis. Sigue ${mg(0.5, 0.75)}` : mg(1, 1.5)}</small></button></div>
      <label class="p-energia">Energía de la descarga<select id="p-j"><option value="">Sin anotar</option>${[120, 150, 200, 270, 300, 360].map(j => `<option value="${j}"${+ajuste.j === j ? " selected" : ""}>${j} J</option>`).join("")}</select></label>${ajustes}
      ${plegado("cau", "Causas reversibles", `${s.causas.length} de ${P.CAUSAS.length}`, `<p class="mut">5 H y 5 T. Toca cada una al descartarla o tratarla.</p><div class="p-lista">${P.CAUSAS.map(([k, t, d]) => chip("cau", k, `<b>${t}</b>`, s.causas.includes(k), `<small>${d}</small>`)).join("")}</div><p><a href="#antidotos">Abrir Reversión y antídotos</a></p><p class="mut">Embarazo: si el fondo uterino llega al ombligo, desplaza el útero a la izquierda y prepara la cesárea de reanimación, idealmente antes de 5 minutos.</p>`)}
      ${plegado("otr", "Otras acciones", Object.values(s.otros).reduce((a, b) => a + b, 0), `<div class="ops p-otros">${Object.entries(P.OTROS).map(([k, t]) => `<button data-pe="otro" data-px="${k}" class="${s.otros[k] ? "hecho" : ""}">${t}${s.otros[k] > 1 ? ` (${s.otros[k]})` : ""}</button>`).join("")}</div>`)}
      ${bitacora()}<button class="ancho p-sep" data-pa="terminar">Terminar</button>${pieParo()}`;
    if (s.fase === "fin") $("#p-texto").textContent = P.resumen(st.ev);
    V.querySelectorAll("h2:not(:has(*))").forEach(e => { e.className = "p-h"; }); latido();
  }
  const anotar = (k, x) => { const e = [Date.now(), k]; if (x !== undefined) e.push(x); st = { ...st, ev: [...st.ev, e] }; salvar(); };
  const repintar = () => { const y = scrollY; pintar(); scrollTo(0, y); };
  const salir = () => { st = null; metro = false; sonados = new Set(); abiertos = new Set(); quitar("paro"); latido(); vigilia(); location.hash = desde || "inicio"; };
  function iniciar() { if (st && !activo()) { location.hash = "paro"; pintar(); return; } if (!st) { st = { ev: [[Date.now(), "ini"]], son: ajuste.son, j: "" }; ajuste.j = ""; sonados = new Set(); salvar(); } if (aqui()) { pintar(); scrollTo(0, 0); } else location.hash = "paro"; }
  function terminar() {
    const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "conf-t");
    d.innerHTML = `${icono("paro")}<h2 id="conf-t">¿Cómo termina?</h2><div class="p-fin"><button value="rce">Recuperó el pulso</button><button value="fall">Fallecimiento</button><button value="tras">Traslado con RCP en curso</button><button value="error">Fue un error: borrar todo</button><button value="" class="pri" autofocus>Seguir en RCP</button></div>`;
    d.addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) { ev.stopPropagation(); d.close(b.value); } else if (ev.target === d) d.close(""); });
    d.addEventListener("close", () => { d.remove(); const r = d.returnValue; if (!r) return; if (r === "error") return confirmar("¿Borrar este registro?", "Se pierden las horas y todo lo anotado.", "Borrar", salir); anotar(r === "rce" ? "rce" : "fin", r === "rce" ? undefined : r); metro = false; pintar(); scrollTo(0, 0); });
    document.body.append(d); d.showModal();
  }
  /* Devuelve true si el botón era del modo paro. */
  function clic(b) {
    const { pe, px, pa } = b.dataset; if (b.id === "paro-b") { despertar(); if (!aqui()) desde = location.hash.slice(1); if (st) iniciar(); else location.hash = "paro"; return true; } // abre la pantalla; el conteo empieza con "Iniciar ahora"
    if (b.id === "volver" && aqui()) { location.hash = desde || "inicio"; return true; } if (!pe && !pa) return false; despertar(); vib(30);
    if (pe) { const s = P.leer(st.ev); if (pe === "des") anotar("des", +ajuste.j || 0); else if (pe === "ami") anotar("ami", s.ami.length ? 150 : 300); else anotar(pe, px); if (pe === "rce" || pe === "rep" || pe === "fin") { if (pe !== "rep") metro = false; pintar(); scrollTo(0, 0); } else repintar(); }
    else if (pa === "iniciar") iniciar(); else if (pa === "terminar") terminar();
    else if (pa === "son") { ajuste.son = !ajuste.son; st = { ...st, son: ajuste.son }; salvar(); repintar(); if (ajuste.son) sonar("pronto"); }
    else if (pa === "metro") { metro = !metro; prox = 0; repintar(); }
    else if (pa === "deshacer") { if (st.ev.length > 1) { const ev = st.ev, i = ev.length - 1, q = P.registro(ev).at(-1)[1]; st = { ...st, ev: ev.slice(0, i) }; salvar(); repintar(); aviso(/^(cau|pos)$/.test(ev[i][1]) ? "Última marca quitada" : `Quitado: ${q}`); } }
    else if (pa === "copiar" || pa === "copiarm") { const t = P.resumen(st.ev); copiar(pa === "copiarm" ? mayusculas(t) : t, b); }
    else if (pa === "borrar") confirmar("¿Borrar este registro?", "Cópialo antes si lo necesitas: no se podrá recuperar.", "Borrar", salir);
    return true;
  }
  V.addEventListener("change", ev => { const e = ev.target; if (e.id === "p-j") { ajuste.j = e.value; st = { ...st, j: e.value }; salvar(); } else if (e.dataset.ppos) { anotar("pos", e.dataset.ppos); } });
  V.addEventListener("toggle", ev => { const k = ev.target.dataset?.pd; if (k) ev.target.open ? abiertos.add(k) : abiertos.delete(k); }, true);
  document.addEventListener("visibilitychange", () => { vigilia(); if (document.visibilityState === "visible" && activo()) { if (audio) despertar(); latido(); } });
  document.addEventListener("pointerdown", () => { if (activo() && audio?.state !== "running") despertar(); });
  tic = setInterval(latido, 250);
  return { clic, pintar, activo, latido, vigilia };
}
if (typeof module !== "undefined") module.exports = { Paro };
