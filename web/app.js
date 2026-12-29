{
const $ = s => document.querySelector(s), V = $("#vista");
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const coma = t => String(t).replace(/\b0\.(\d+)/g, "0,$1").replace(/(\d)\.(\d{1,2})(?!\d)/g, "$1,$2");
/* Íconos de línea: por sistema, y sueltos. "libreta" es el de las libretas propias. */
const ICONOS = {
  anest: "m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6",
  cardio: "M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7ZM3.2 12h6.3l.5-1 2 4.5 2-7 1.5 3.5h5.3",
  resp: "M9.5 8.5C9.5 6.5 8 6 6.8 7.2 4 10 2.5 14 2.5 17.5c0 3 2 3.5 4 2.5l2-1c.7-.4 1-1 1-1.8ZM14.5 8.5c0-2 1.5-2.5 2.7-1.3 2.8 2.8 4.3 6.8 4.3 10.3 0 3-2 3.5-4 2.5l-2-1c-.7-.4-1-1-1-1.8ZM12 3v8l-2.5 2M12 11l2.5 2",
  trauma: "M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM7 6v12M17 6v12M10.5 10.5h.01M13.5 10.5h.01M10.5 13.5h.01M13.5 13.5h.01",
  neuro: "M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-5 .4 2.5 2.5 0 0 1-2.9-3 3 3 0 0 1-.4-5.6A2.5 2.5 0 0 1 5 7a2.5 2.5 0 0 1 2-3 2.5 2.5 0 0 1 2.5-2ZM14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 5 .4 2.5 2.5 0 0 0 2.9-3 3 3 0 0 0 .4-5.6A2.5 2.5 0 0 0 19 7a2.5 2.5 0 0 0-2-3 2.5 2.5 0 0 0-2.5-2Z",
  qx: "M8.5 3v4.5C8.5 10 4 10.5 4 15.5 4 19 7 21 11 21c5.5 0 9-4 9-9 0-4-2-6.5-4.5-6.5S12 7.5 12 9.5M4 15.5c3-1.5 5 0 5.5 2",
  sepsis: "M12 2.7 17.7 8.3a8 8 0 1 1-11.4 0ZM8 14a4 4 0 0 0 4 4",
  renal: "M15 3c4 0 6 4 6 9s-2 9-6 9c-3 0-4-2-4-4 0-1.5 1-2.5 1-4s-1-3-1-5c0-3 1.5-5 4-5ZM12 13H7a3 3 0 0 0-3 3v5",
  via: "M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2",
  tox: "M10 2v7.5L4.7 19a2 2 0 0 0 1.8 3h11a2 2 0 0 0 1.8-3L14 9.5V2M8.5 2h7M7 16h10",
  gine: "M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1",
  palia: "M12 11.5 8.5 8A2.3 2.3 0 0 1 12 5a2.3 2.3 0 0 1 3.5 3ZM3 15l3-1.7c2-1 3.5 0 5 .7h2.5a1.5 1.5 0 0 1 0 3H10M14.7 16l4.3-2.5c1.5-.8 3 1 1.5 2.2L14 21H7l-4-1.5",
  vent: "M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM5.5 13c2 0 1.5-6 3.5-6s1.5 6 3.5 6 1.5-6 3.5-6 1 6 2.5 6M8 21h8M12 17v4",
  libreta: "M20 17H6a2 2 0 0 0 0 4h14V3H6a2 2 0 0 0-2 2v14M9 7.5h7",
  /* Íconos sueltos, de Lucide (licencia ISC). */
  esteto: "M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15a6 6 0 0 0 12 0v-3M18 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  estrella: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
  corazon: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
  flor: "M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12 9.5a3.7 3.7 0 1 1 2.5 2.5a3.7 3.7 0 1 1-2.5 2.5a3.7 3.7 0 1 1-2.5-2.5a3.7 3.7 0 1 1 2.5-2.5",
  atardecer: "M12 9V3M15 6l-3 3-3-3M16 17a4 4 0 0 0-8 0M19.07 9.93l-1.41 1.41M2 17h2M20 17h2M22 21H2M4.93 9.93l1.41 1.41",
  cafe: "M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2",
  libretaMas: "M12 7v6M9 10h6M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",
  proc: "M9 3h6v4H9ZM15 5h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h3M9 14l2 2 4-4",
  papelera: "M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 11v6M14 11v6",
  idea: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4",
  lapiz: "M21.2 6.8a2.8 2.8 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6L7 20.7a2 2 0 0 0 .8-.5ZM15 5l4 4",
  copia: "M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2",
  comparte: "M12 2v13M16 6l-4-4-4 4M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8",
  clip: "M13.2 7.8 6.6 14.4a2 2 0 0 0 2.8 2.8l8.4-8.4a4 4 0 1 0-5.6-5.7l-8.4 8.5a6 6 0 1 0 8.5 8.5l8.4-8.5",
  onda: "M2 12h4l3-8 6 16 3-8h4",
  tubo: "M14.5 2v17.5a2.5 2.5 0 0 1-5 0V2M8 2h8M9.5 14h5",
  controles: "M3 6h9M18 6h3M12 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 17h3M12 17h9M6 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  gota: "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7",
};
/* Ícono dentro de un texto, del tamaño de la letra. Sin nombre es decorativo. */
const linea = (id, nombre = "") => `<svg class="lin" viewBox="0 0 24 24" ${nombre ? `role="img" aria-label="${nombre}"` : `aria-hidden="true"`}><path d="${ICONOS[id]}"/></svg>`;
const guardar = (k, v) => { try { localStorage.setItem("urg-" + k, JSON.stringify(v)); return true; } catch { return false; } };
const cargar = (k, d) => { try { return JSON.parse(localStorage.getItem("urg-" + k)) ?? d; } catch { return d; } };
/* Se conserva en el dispositivo: favoritos, notas y anotaciones. Los datos del paciente viven solo en memoria. */
let fav = cargar("fav", []), notas = cargar("notas", PLANTILLAS), anot = cargar("anot", {}), papelera = cargar("papelera", []);
let libretas = cargar("libretas", []), cuentas = null;
let ideas = cargar("ideas", []), idea = { id: "", t: "" }, docs = null; // apartado Ideas y documentos
let gas = "", rep = "", repMay = cargar("rep-mayus", false);
let pac = {}, sel = {}, ext = {}, ruta = {}, borrar = null, reloj;
/* Mismos temas que la app Rutinas; "auto" es noche de 19:00 a 6:00. */
const COLORES = [["clasico", "Clásico", "gota"], ["lila", "Lila", "corazon"], ["rosa", "Rosa", "flor"], ["atardecer", "Atardecer", "atardecer"]], TEMAS = [["auto", "Automática"], ["dia", "Día"], ["noche", "Noche"]];
let apar = { color: "clasico", tema: "auto", ...cargar("aspecto", {}) };
const esNoche = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
const vestir = () => { const e = document.documentElement; e.dataset.color = apar.color; e.dataset.tema = apar.tema === "noche" || (apar.tema === "auto" && esNoche()) ? "noche" : "dia";
  $("[name=theme-color]").content = getComputedStyle(e).getPropertyValue("--hero").trim(); };
vestir(); setInterval(vestir, 60000); document.addEventListener("visibilitychange", vestir);
const aviso = t => { $("#aviso").textContent = t; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").textContent = "", 2600); };
const persistir = (k, v) => { const bien = guardar(k, v); if (!bien) aviso("No se pudo guardar en este dispositivo"); else if (["fav", "notas", "libretas", "anot", "papelera"].includes(k)) cuentas?.hubo(); };
/* El botón que copió queda destacado hasta que se use el otro o cambie el contenido. */
const copiar = async (t, b) => { try { await navigator.clipboard.writeText(t); aviso("Copiado"); if (b) { b.parentElement.querySelectorAll(".copia").forEach(x => x.setAttribute("aria-pressed", x === b)); } } catch { aviso("No se pudo copiar"); } };
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const estrella = id => `<button class="estrella" data-fav="${id}" aria-pressed="${fav.includes(id)}" aria-label="Favorito">${linea("estrella")}</button>`;
const lista = (cs, ico) => `<div class="lista">${cs.map(c => `<div class="fila${c.destaca ? " destacada" : ""}">${c.destaca || ico ? icono(c.destaca || c[ico]) : ""}<a href="#calc-${c.id}"><b>${c.n}</b><span class="mut">${c.sub}</span></a>${estrella(c.id)}</div>`).join("")}</div>`;
/* "gasesav" se unió con "gases": conserva su estrella y sus anotaciones. */
const unirGases = () => { fav = [...new Set(fav.map(id => id === "gasesav" ? "gases" : id))]; if (anot.gasesav) { const { gasesav, ...o } = anot; anot = { ...o, gases: o.gases && o.gases !== gasesav ? `${o.gases}\n\n${gasesav}` : gasesav }; } };
if (fav.includes("gasesav") || anot.gasesav) { unirGases(); guardar("fav", fav); guardar("anot", anot); }
const favs = () => fav.map(id => CALCS.find(c => c.id === id)).filter(Boolean);
/* Títulos: las palabras de enlace van finas para que resalten las importantes. */
const fino = t => esc(t).replace(/(?<= )(y|e|de|del|la|los|las|en|con|and) /g, "<i>$1</i>&nbsp;");
const titulo = (t, volver = true, ic = "") => { $("#titulo").innerHTML = (ic && linea(ic) + "&nbsp;") + fino(t); $("#volver").hidden = !volver; };

const PIE = () => `<p class="mut credito" lang="en">Made with ${linea("corazon", "love")} and ${linea("cafe", "coffee")} by Joe A. Lambert</p>`;
const icono = id => `<i class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONOS[id] ?? ICONOS.libreta}"/></svg></i>`;
const EN_PARA = "vent"; // sistema que vive en la pestaña Paraclínica y no en el inicio
const MARCA = `<span class="marca">${linea("esteto")} Scores <i>and</i> tools</span>`;
function inicio() {
  titulo("", false); $("#titulo").innerHTML = MARCA;
  V.innerHTML = `<div class="busca"><input id="buscar" type="search" placeholder="Buscar: dolor torácico, TEP, dosis…" aria-label="Buscar calculadora"><button class="limpiar" data-limpiar>Limpiar</button></div><div id="hallado"></div>
  <div id="portada"><a class="favs" href="#favoritos"><b>${linea("estrella")} Favoritos</b><span>${favs().length || "Ninguno"}</span></a><h2>Sistemas</h2><div class="sis">${SISTEMAS.filter(s => s[0] !== EN_PARA).map(([id, n]) => { const k = CALCS.filter(c => c.sis.includes(id)).length; return `<a href="#sis-${id}" class="${k ? "" : "vacio"}">${icono(id)}<b>${n}</b><span>${k ? k + (k > 1 ? " herramientas" : " herramienta") : "Por agregar"}</span></a>`; }).join("")}</div>
  ${PIE()}</div>`;
}
function buscar(q) {
  const t = norm(q).split(/\s+/).filter(Boolean); $("#portada").hidden = !!t.length;
  const h = CALCS.filter(c => { const s = norm([c.n, c.sub, c.tags, ...c.sis.map(i => SISTEMAS.find(x => x[0] === i)[1])].join(" ")); return t.every(w => s.includes(w)); });
  const ps = PROCS.filter(c => { const s = norm([c.n, c.sub, c.tags, "procedimiento"].join(" ")); return t.every(w => s.includes(w)); });
  $("#hallado").innerHTML = !t.length ? "" : `<h2>Resultados</h2>` + (h.length || ps.length ? (ps.length ? listaProc(ps) : "") + (h.length ? lista(h) : "") : `<p class="mut">Sin resultados.</p>`);
}
const campo = (k, opc) => LISTAS[k] ? `<label>${LISTAS[k][0]}${opc ? ", opcional" : ""}<select id="p-${k}">${LISTAS[k][2] ? "" : `<option value="">Elegir</option>`}${LISTAS[k][1].map(o => `<option>${o}</option>`).join("")}</select></label>` : k === "sexo" ? `<label>Sexo<select id="p-sexo"><option value="">Elegir</option><option value="F">Femenino</option><option value="M">Masculino</option></select></label>`
  : `<label>${CAMPOS[k][0]}${opc ? ", opcional" : ""}${CAMPOS[k][1] ? ` (${CAMPOS[k][1]})` : ""}<input id="p-${k}" inputmode="decimal" autocomplete="off"></label>`;

/* Procedimientos: ver procedimientos.js. "hecho" guarda en memoria los renglones marcados. */
let hecho = {};
const listaProc = ps => `<div class="lista para">${[...ps].sort((a, b) => !!b.destaca - !!a.destaca || porNombre(a.n, b.n)).map(c => `<div class="fila${c.destaca ? " destacada" : ""}">${icono(c.ico)}<a href="#proc-${c.id}"><b>${c.n}</b><span class="mut">${c.sub}</span></a></div>`).join("")}</div>`;
function procedimiento(c) {
  titulo(c.n); const m = hecho[c.id] ??= {};
  V.innerHTML = `<p class="mut">${c.sub}</p><div class="campos">${c.campos.map(k => campo(k)).join("")}</div><div id="proc-res" aria-live="polite"></div>` + coma(c.sec.map(([t, tipo, xs, niv], i) => `<section class="proc ${niv ?? ""}"><h2>${t}</h2>${tipo === "texto" ? `<ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul>`
    : xs.map((x, k) => `<label class="marca-paso"><input type="checkbox" data-hecho="${i}-${k}"${m[`${i}-${k}`] ? " checked" : ""}>${tipo === "pasos" ? `<b>${k + 1}</b>` : ""}<span>${x}</span></label>`).join("")}</section>`).join("")) +
    `<div class="acc centro"><button data-desmarcar="${c.id}">Desmarcar todo</button><button data-nuevo="1">Borrar datos del paciente</button></div>${c.sig.length ? `<h2>Herramientas relacionadas</h2>${lista(c.sig.map(id => CALCS.find(x => x.id === id)))}` : ""}
  <h2>Limitaciones</h2><p>${c.lim}</p><h2>Fuentes</h2><ul>${c.refs.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")}</ul>`;
  for (const k of c.campos) $("#p-" + k).value = pac[k] || ""; pintarProc(c);
}
function pintarProc(c) {
  const p = {}, mal = []; for (const k of c.campos) if (k === "sexo") p.sexo = pac.sexo || undefined; else { const [n, u, a, b] = CAMPOS[k], v = leer(pac[k], a, b); if (v === null) mal.push(`${n}: escribe un valor entre ${a} y ${b} ${u}.`); else p[k] = v; }
  const f = mal.length ? [] : c.calc(p);
  $("#proc-res").innerHTML = mal.length ? `<div class="res error"><p>${coma(mal.join(" "))}</p></div>` : f.length ? coma(`<div class="res info">${f.map(x => `<div class="dato"><b>${x[0]}</b><b>${x[1]}</b><span class="mut">${x[2]}</span></div>`).join("")}</div>`) : `<p class="mut">${c.pide}</p>`;
}

function calculadora(c) {
  titulo(c.n);
  sel[c.id] ??= {}; ext[c.id] ??= c.conc ? Object.fromEntries(c.conc.map(d => [d.id, d.conc ?? ""])) : c.extra ? {} : { droga: 0 };
  let extra = "";
  if (c.tipo === "infusion") extra = `<label>Medicamento<select id="x-droga">${INFUSIONES.map((d, i) => `<option value="${i}">${d.n}</option>`).join("")}</select></label>
    <div class="campos"><label><span id="u-dosis"></span><input id="x-dosis" inputmode="decimal" autocomplete="off"></label><label><span id="u-masa"></span><input id="x-masa" inputmode="decimal" autocomplete="off"></label><label>Volumen total (mL)<input id="x-vol" inputmode="decimal" autocomplete="off"></label></div>`;
  const cajaExtra = e => `<label>${e.n}${e.u ? ` (${e.u})` : ""}${e.ops ? `<select id="x-${e.id}"><option value="">Elegir</option>${e.ops.map(o => `<option>${o}</option>`).join("")}</select>` : `<input id="x-${e.id}" inputmode="decimal" autocomplete="off">`}</label>`;
  if (c.extra && !c.grupos) extra = `<div class="campos">${c.extra.map(cajaExtra).join("")}</div>`;
  const cajas = c.grupos ? c.grupos.map(([t, ks]) => `<h3 class="grupo">${t}</h3><div class="campos">${ks.map(k => { const e = c.extra.find(x => x.id === k); return e ? cajaExtra(e) : campo(k); }).join("")}</div>`).join("") : "";
  if (c.conc) extra = `<h2>Concentraciones (mg/mL)</h2><div class="campos">${c.conc.map(d => `<label>${d.n}<input id="x-${d.id}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><label class="check"><input type="checkbox" id="x-ok">Las comparé con las ampollas que tengo</label>`;
  V.innerHTML = `<p class="mut">${c.sub}</p>
  ${c.lector ? `<label>Pega aquí el resultado, o llena los datos<textarea id="g-txt"></textarea></label><p class="mut" id="g-leido" aria-live="polite"></p>` : ""}
  ${cajas || c.campos.length ? cajas || `<div class="campos">${c.campos.map(k => campo(k, !c.libre && c.opc?.includes(k))).join("")}</div>` : ""}${c.campos.length || c.extra || c.items.length ? `<button class="borrar" data-nuevo="1">Borrar datos del paciente</button>` : ""}${extra}
  ${c.items.map(i => `<fieldset data-item="${i.id}"><legend>${i.txt}<small></small></legend>${i.nota ? `<p class="mut">${i.nota}</p>` : ""}<div class="ops">${i.ops.map((o, k) => `<button data-i="${i.id}" data-k="${k}">${o[1]}${o[0] === null ? "" : ` (${coma(o[0])})`}</button>`).join("")}</div></fieldset>`).join("")}
  <div id="res" aria-live="polite"></div>
  ${c.sig ? `<h2>Continuar con los mismos datos</h2>${lista(c.sig.map(id => CALCS.find(x => x.id === id)))}` : ""}
  <h2>Limitaciones</h2><p>${c.lim}</p><h2>Fuentes</h2><ul>${c.refs.map(([t, u]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t}</li>`).join("")}</ul>
  <h2>Mis anotaciones</h2><textarea id="anot" aria-label="Mis anotaciones" placeholder="Perlas, protocolo de tu servicio, dosis que usas…"></textarea><p class="mut">Se guardan en este dispositivo. No escribas datos de pacientes.</p>
  <div class="acc"><button data-fav="${c.id}" data-txt="1"></button></div>`;
  $("#anot").value = anot[c.id] ?? "";
  for (const k of c.campos) $("#p-" + k).value = pac[k] || LISTAS[k]?.[2] || "";
  if (c.lector) $("#g-txt").value = gas;
  V.querySelectorAll("[id^=x-]").forEach(e => { const v = ext[c.id][e.id.slice(2)]; if (e.type === "checkbox") e.checked = !!v; else e.value = v ?? ""; });
  pintar(c);
}
const datosExtra = c => { if (c.extra) return { ...ext[c.id], ...c.hereda?.(ext[c.id], ext, pac) }; const o = { ...ext[c.id] }; for (const k in o) if (k !== "droga" && k !== "ok") { const n = leer(o[k], 1e-6, 1e6); o[k] = n ?? undefined; } o.droga = +(o.droga ?? 0); return o; };
const resumen = (c, e) => coma([`${c.n}: ${e.res.valor}${e.res.unidad.startsWith("/") ? "" : " "}${e.res.unidad}`.trim() + ".", e.res.titulo + ".",
  ...c.items.map(i => `- ${i.txt}: ${i.ops[e.idx[i.id]][1]}`), ...(e.res.filas ?? []).map(f => f.length < 2 ? `\n${f[0]}` : `- ${f[0]}: ${f[1]}${c.tipo ? ` (${f[2]})` : ""}`)].join("\n"));

function pintar(c) {
  const bf = V.querySelector("[data-txt]"), es = fav.includes(c.id); bf.classList.toggle("es-fav", es); bf.innerHTML = linea("estrella") + (es ? " En favoritos" : " Agregar a favoritos");
  if (c.tipo === "algoritmo") return algoritmo(c);
  if (c.tipo === "infusion") { const d = INFUSIONES[+ext[c.id].droga || 0]; $("#u-dosis").textContent = `Dosis (${d.u})`; $("#u-masa").textContent = `Cantidad en la mezcla (${d.m})`; }
  const e = evaluar(c, sel[c.id], pac, datosExtra(c));
  for (const i of c.items) { V.querySelector(`[data-item="${i.id}"] small`).textContent = e.auto[i.id] ? "según los datos" : ""; V.querySelectorAll(`[data-i="${i.id}"]`).forEach(b => b.setAttribute("aria-pressed", e.idx[i.id] === +b.dataset.k)); }
  $("#res").innerHTML = e.error.length ? `<div class="res error">${e.error.map(x => `<p>${x}</p>`).join("")}</div>`
    : !e.res ? `<div class="res"><p><b>Falta para calcular:</b> ${e.falta.join(", ")}.</p></div>`
    : coma(`<div class="res ${e.res.nivel}"><div class="n${/[a-z]{4}/i.test(e.res.valor) ? " txt" : ""}">${e.res.valor} <small>${e.res.unidad}</small></div><p class="t">${e.res.titulo}</p>${(e.res.filas ?? []).map(f => f.length < 2 ? `<h3 class="grupo">${f[0]}</h3>` : `<div class="dato${f[3] ? " mal" : ""}"><b>${f[0]}</b><b>${f[1]}</b><span class="mut">${f[2]}</span></div>`).join("")}<ul>${e.res.conducta.map(x => `<li>${x}</li>`).join("")}</ul><div class="acc"><button class="copia" data-copia="n">Copiar normal</button><button class="copia" data-copia="m">Copiar en MAYÚSCULAS</button></div></div>`);
}
/* Un gas pegado reemplaza al anterior: lo que no traiga queda vacío para no mezclar muestras. */
function leerPegado(c, t) {
  gas = t; const { datos, so2, hb, venosa, arterial } = leerGases(t), x = ext[c.id], poner = (id, v) => { if (v === undefined) delete x[id]; else x[id] = v; const e = $("#x-" + id); if (e) e.value = v ?? ""; };
  /* Muestra solo venosa: va a los campos venosos y no toca los arteriales. */
  if (venosa && !arterial && (datos.pco2 || datos.po2 || so2)) { poner("pvco2", datos.pco2); poner("pvo2", datos.po2); poner("svo2", so2); if (hb) poner("hb", hb);
    $("#g-leido").textContent = `Muestra venosa. Leí ${[["PvCO₂", datos.pco2], ["PvO₂", datos.po2], ["saturación venosa", so2], ["hemoglobina", hb]].filter(q => q[1]).map(q => q.join(" ")).join(", ")}. Debe ser central o mixta. Compara con el original.`; pintar(c); return; }
  const ks = Object.keys(datos); if (!ks.length) { $("#g-leido").textContent = t.trim() ? "No reconocí ningún valor. Escríbelos abajo." : ""; return; }
  for (const k of ["ph", "pco2", "po2", "hco3", "na", "cl", "lact"]) delete pac[k];
  Object.assign(pac, datos); poner("sao2", so2); if (hb) poner("hb", hb); for (const k of c.campos) if (!LISTAS[k]) $("#p-" + k).value = pac[k] ?? "";
  $("#g-leido").textContent = `${venosa ? "El texto menciona sangre venosa: revisa que los datos sean arteriales. " : ""}Leí ${[...ks.map(k => `${CAMPOS[k][0]} ${datos[k]}`), ...(so2 ? [`SaO₂ ${so2}`] : []), ...(hb ? [`hemoglobina ${hb}`] : [])].join(", ")}. Compara con el original.`; pintar(c);
}
function algoritmo(c) {
  const pasos = ruta[c.id] ??= []; let id = "ini", h = "";
  for (const k of pasos) { const n = c.nodos[id]; h += `<p class="paso">${n[0]} <b>${n[2][k][0]}</b></p>`; id = n[2][k][1]; }
  const [t, d, ops, niv = "info"] = c.nodos[id];
  $("#res").innerHTML = `${h}<div class="res ${niv}"><p class="t">${t}</p><p>${d}</p><div class="ops">${ops.map((o, k) => `<button data-paso="${k}">${o[0]}</button>`).join("")}</div>${pasos.length ? `<div class="acc"><button data-atras="1">Paso anterior</button><button data-atras="99">Empezar de nuevo</button></div>` : ""}</div>`;
}
/* Toda nota va en una libreta (lib). Los sistemas son libretas fijas; las demás las crea la persona. */
const porNombre = (a, b) => a.localeCompare(b, "es", { numeric: true });
const FIJAS = SISTEMAS.map(([id, n]) => ({ id, n, fija: true }));
const letras = t => t.replace(/^[^\p{L}\d]+/u, "") || t; // un emoji o símbolo inicial no altera el orden alfabético
const todasLib = () => [...FIJAS, ...libretas].sort((a, b) => porNombre(letras(a.n), letras(b.n)));
/* Pasa datos anteriores (nota con sistema y libreta) a una sola libreta; si tenía ambas, queda la libreta propia. */
function unificar() {
  const igual = new Map(libretas.map(l => [l.id, FIJAS.find(f => norm(f.n) === norm(l.n))?.id]));
  libretas = libretas.filter(l => !igual.get(l.id));
  notas = notas.map(({ sis, ...n }) => { if (n.id === "sutura" && sis === undefined && n.lib === undefined) sis = "trauma";
    const lib = igual.get(n.lib) ?? n.lib, hay = id => todasLib().some(l => l.id === id); return { ...n, lib: hay(lib) ? lib : hay(sis) ? sis : "general", ...(n.c === mayusculas(PLANTILLAS[0].c) && { c: PLANTILLAS[0].c }) }; });
  if (notas.some(n => n.lib === "general") && !libretas.some(l => l.id === "general")) { // notas que no tenían libreta
    const g = libretas.find(l => norm(l.n) === "general"); if (g) notas = notas.map(n => n.lib === "general" ? { ...n, lib: g.id } : n); else libretas = [...libretas, { id: "general", n: "General" }]; }
  notas = notas.map(n => ({ ...n, t: tituloCompleto(n.t) }));
}
{ const previo = JSON.stringify([notas, libretas]); unificar(); if (JSON.stringify([notas, libretas]) !== previo) { guardar("notas", notas); guardar("libretas", libretas); } }
const enLibreta = id => notas.filter(n => n.lib === id), nomLib = n => todasLib().find(l => l.id === n.lib)?.n;
/* Papelera: las notas eliminadas esperan aquí 30 días (del = cuándo se eliminaron) y luego se borran solas. */
const DIA = 864e5, DIAS_PAPELERA = 30, quedan = n => Math.max(1, Math.ceil((n.del + DIAS_PAPELERA * DIA - Date.now()) / DIA));
function depurar() { const v = papelera.filter(n => n.del + DIAS_PAPELERA * DIA > Date.now()); if (v.length !== papelera.length) { papelera = v; persistir("papelera", papelera); } }
function aPapelera(n) {
  const vacia = !n.t.trim() && !n.c.trim();
  if (!vacia) { const antesP = papelera; papelera = [{ id: n.id, t: n.t, c: n.c, lib: n.lib, del: Date.now() }, ...papelera.filter(x => x.id !== n.id)]; if (!guardar("papelera", papelera)) { papelera = antesP; aviso("No hay espacio en este dispositivo: la nota no se eliminó"); return false; } }
  notas = notas.filter(x => x.id !== n.id); persistir("notas", notas); aviso(vacia ? "Nota vacía eliminada" : "Nota en la papelera"); return true;
}
function restaurar(n) {
  notas = [{ id: notas.some(x => x.id === n.id) ? "n" + Date.now().toString(36) : n.id, t: n.t, c: n.c, lib: n.lib }, ...notas]; unificar();
  if (!guardar("notas", notas)) { notas = cargar("notas", notas); aviso("No hay espacio en este dispositivo: la nota sigue en la papelera"); return; }
  persistir("libretas", libretas); papelera = papelera.filter(x => x !== n); persistir("papelera", papelera); aviso("Nota restaurada en " + (nomLib(notas.find(x => x.t === n.t && x.c === n.c) ?? notas[0]) ?? "su libreta"));
}
function verPapelera() {
  depurar(); titulo("Papelera", true, "papelera");
  V.innerHTML = `<p class="mut">Las notas eliminadas se conservan ${DIAS_PAPELERA} días y luego se borran solas.</p>` + (papelera.length ? [...papelera].sort((a, b) => b.del - a.del).map(n => { const q = quedan(n);
    return `<details class="plegable"><summary><b>${esc(n.t || "Sin título")}</b><span>${q} ${q > 1 ? "días" : "día"}</span></summary><p class="mut">${esc(nomLib(n) ?? "Libreta eliminada: volvería a General")}</p><p class="texto">${esc(n.c)}</p><div class="acc"><button class="pri" data-restaurar="${n.id}">Restaurar</button><button data-definitivo="${n.id}">Eliminar para siempre</button></div></details>`; }).join("") + `<div class="acc centro"><button id="vaciar">Vaciar papelera</button></div>` : `<p>La papelera está vacía.</p>`);
}
const pedirEliminar = (n, luego) => confirmar("¿Eliminar esta nota?", `“${n.t || "Sin título"}” irá a la papelera durante ${DIAS_PAPELERA} días.`, "Eliminar", () => { const x = notas.find(y => y.id === n.id); if (x && aPapelera(x)) luego(); });
/* Pregunta antes de una acción; hacer() corre solo si la persona acepta. */
/* "otro" es una tercera salida opcional: [texto del botón, qué hacer]. */
function confirmar(pregunta, detalle, boton, hacer, ic = "papelera", otro) {
  const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "conf-t");
  d.innerHTML = `${icono(ic)}<h2 id="conf-t">${esc(pregunta)}</h2><p>${esc(detalle)}</p><div class="acc"><button value="no" autofocus>${otro ? "Seguir editando" : "Cancelar"}</button>${otro ? `<button value="otro">${otro[0]}</button>` : ""}<button class="pri" value="si">${boton}</button></div>`;
  d.addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) d.close(b.value); else if (ev.target === d) d.close("no"); });
  d.addEventListener("close", () => { d.remove(); if (d.returnValue === "si") hacer(); else if (d.returnValue === "otro") otro[1](); }); document.body.append(d); d.showModal();
}
/* Ventana flotante para ponerle nombre a una libreta nueva. */
function crearLibreta() {
  const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "conf-t");
  d.innerHTML = `${icono("libretaMas")}<h2 id="conf-t">Nueva libreta</h2><form><input id="l-nueva" maxlength="60" placeholder="Nombre de la libreta" aria-label="Nombre de la libreta" autocomplete="off" autofocus><p class="error" role="alert"></p><div class="acc"><button type="button">Cancelar</button><button class="pri">Crear</button></div></form>`;
  d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("button[type=button]")) d.close(); });
  d.addEventListener("close", () => d.remove());
  d.addEventListener("submit", ev => { ev.preventDefault(); ev.stopPropagation(); const t = d.querySelector("input").value.trim(), mal = !t ? "Escribe el nombre de la libreta." : todasLib().some(l => norm(l.n) === norm(t)) ? "Ya existe una libreta con ese nombre." : "";
    if (mal) { d.querySelector(".error").textContent = mal; d.querySelector("input").focus(); return; }
    const id = "l" + Date.now().toString(36); libretas = [...libretas, { id, n: t }]; persistir("libretas", libretas); d.close(); pintarNotas(""); V.querySelector(`[data-grupo="${id}"]`)?.scrollIntoView({ block: "center" }); aviso("Libreta creada"); });
  document.body.append(d); d.showModal();
}
const filasNotas = (ns, conLib) => `<div class="lista">${[...ns].sort((a, b) => !a.t.trim() - !b.t.trim() || porNombre(letras(a.t), letras(b.t))).map(n => `<div class="fila"><a href="#nota-${n.id}"><b>${esc(n.t || "Sin título")}</b>${conLib ? `<span class="mut">${esc(nomLib(n) ?? "")}</span>` : ""}</a><button class="estrella" data-eliminar="${n.id}" aria-label="Eliminar ${esc(n.t || "nota sin título")}">${linea("papelera")}</button></div>`).join("")}</div>`;
const grupo = (t, ns, conLib) => ns.length ? `<h2>${t}</h2>${filasNotas(ns, conLib)}` : "";
/* Libreta desplegable; se recuerda en el dispositivo cuáles quedaron abiertas. */
let abiertos = cargar("notas-abiertas", []);
const plegable = ({ id, n, fija }) => { const ns = enLibreta(id); return `<details class="plegable" data-grupo="${id}"${abiertos.includes(id) ? " open" : ""}><summary>${icono(id)}<b>${esc(n)}</b><span>${ns.length}</span></summary>${filasNotas(ns)}<div class="acc"><button data-crear="${id}">Nueva nota</button>${fija ? "" : `<button data-ir="libreta-${id}">Editar libreta</button>`}</div></details>`; };
function listaNotas() {
  titulo("Plantillas, planes y manejos", false, "libreta");
  V.innerHTML = `<div class="busca"><input id="buscar-nota" type="search" placeholder="Buscar nota: TEP, embolia…" aria-label="Buscar en mis notas"><button class="limpiar" data-limpiar>Limpiar</button></div>
  <div id="notas-res"></div><p class="mut">${cuentas?.sesion() ? "Se guardan en este dispositivo y en tu cuenta." : "Se guardan en este dispositivo; el respaldo está en Ajustes."} No escribas datos de pacientes.</p>`;
  pintarNotas("");
}
function pintarNotas(q) {
  if (/[\p{L}\d]/u.test(q)) { const tit = notas.filter(n => coincide(n.t, q)), otras = notas.filter(n => !tit.includes(n) && coincide([n.t, n.c, nomLib(n)].join(" \n "), q));
    $("#notas-res").innerHTML = grupo("En el título", tit, true) + grupo("En el texto o la libreta", otras, true) || `<p class="mut">Sin resultados.</p>`; return; }
  $("#notas-res").innerHTML = `<div class="cab"><h2>Libretas</h2><button id="crear-lib" aria-label="Crear libreta" title="Crear libreta">${linea("libretaMas")}</button></div>${todasLib().map(plegable).join("")}<a class="plegable papelera" href="#papelera">${icono("papelera")}<b>Papelera</b><span>${papelera.length}</span></a>`;
}
function libreta(l) {
  titulo("Editar libreta", true, "libreta");
  V.innerHTML = `<label>Nombre<input id="l-n" maxlength="60"></label><div class="acc"><button id="l-borrar">Eliminar libreta</button></div><p class="mut">Para eliminarla debe estar vacía: antes mueve sus notas a otra libreta o elimínalas.</p>`;
  $("#l-n").value = l.n;
}
/* Las notas abren en solo lectura. Al editar se trabaja sobre "borr", una copia que solo pasa a la nota al confirmar Guardar;
   también queda en el dispositivo para no perderla si el teléfono cierra la app. */
let borr = cargar("borrador", null);
const ponBorr = x => { borr = x; if (x) guardar("borrador", x); else localStorage.removeItem("urg-borrador"); };
const sinGuardar = () => { const n = borr && notas.find(x => x.id === borr.id); return !!n && ["t", "c", "lib"].some(k => borr[k] !== n[k]); };
/* Termina la edición. Una nota nueva que quedó vacía no se conserva. */
function dejarEdicion() { const n = borr && notas.find(x => x.id === borr.id); ponBorr(null); if (n && !n.t.trim() && !n.c.trim()) { notas = notas.filter(x => x !== n); persistir("notas", notas); } }
function guardarNota() {
  const previas = notas, { id, t, c, lib } = borr; notas = notas.map(x => (x.id === id ? { ...x, t: tituloCompleto(t), c, lib } : x));
  if (!guardar("notas", notas)) { notas = previas; aviso("No hay espacio en este dispositivo: no se guardó"); return false; }
  persistir("notas", notas); dejarEdicion(); aviso("Nota guardada"); return true;
}
const altoNota = () => { const c = $("#n-c"); c.style.height = "auto"; c.style.height = c.scrollHeight + 2 + "px"; };
function nota(n) {
  const ed = borr?.id === n.id, x = ed ? borr : n;
  titulo("Nota", true, "libreta");
  V.innerHTML = `<div class="acc pares"><button class="copia" id="n-copiar">Copiar normal</button><button class="copia" id="n-may">Copiar en MAYÚSCULAS</button></div><div class="acc pares">${ed ? `<button class="pri" id="n-guardar">Guardar</button><button id="n-cancelar">Cancelar</button>` : `<button id="n-editar">Habilitar edición</button>`}</div>
  <p class="mut">${ed ? "Edición habilitada: toca Guardar para conservar los cambios." : "Solo lectura."}</p><label>Título<input id="n-t"></label><label>Libreta<select id="n-lib">${todasLib().map(l => `<option value="${l.id}">${esc(l.n)}</option>`).join("")}</select></label>
  <label>Texto<textarea id="n-c"></textarea></label>${ed ? `<div class="acc">${enMayuscula(x.c) ? `<button id="n-min">Pasar a minúscula</button>` : ""}<button id="n-borrar">Eliminar nota</button></div>` : ""}`;
  $("#n-t").value = x.t; $("#n-c").value = x.c; $("#n-lib").value = x.lib;
  $("#n-t").readOnly = $("#n-c").readOnly = $("#n-lib").disabled = !ed; altoNota();
}
/* Lo pegado son datos de un paciente: vive solo en memoria, nunca en el dispositivo. */
function reportador() {
  titulo("Reportador de paraclínicos e imágenes", false, "tubo");
  V.innerHTML = `<label>Pega aquí los paraclínicos o la lectura de la imagen<textarea id="r-txt"></textarea></label><p class="mut">Para adicionar resultados, pégalos debajo de lo que ya está. Si es una foto, copia antes su texto con Texto en vivo del iPhone.</p><div class="ops" role="group" aria-label="Texto del reporte"><button data-may="no" aria-pressed="${!repMay}">Normal</button><button data-may="si" aria-pressed="${repMay}">MAYÚSCULA</button></div><button class="ancho" id="r-limpiar">${linea("papelera")} Limpiar todo</button><div id="rep-res" aria-live="polite"></div>`;
  $("#r-txt").value = rep; pintarReporte();
}
function pintarReporte() {
  $("#r-limpiar").hidden = !rep;
  const r = reporteDe(rep, repMay);
  const lista = (t, xs) => (xs.length ? `<div class="revisa"><b>${t}</b><ul>${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "");
  $("#rep-res").innerHTML = !r.texto && !r.dudas.length ? "" : `${lista("Revisa antes de copiar", r.avisos)}${lista("No entró al reporte", r.dudas)}${r.texto ? `<div class="res"><p class="texto">${esc(r.texto)}</p><button class="copia ancho" data-rep="1">Copiar reporte</button></div>
  <p class="mut">Compara con el original antes de copiar.</p>` : ""}${r.omitidas.length ? `<details><summary>Omitido a propósito: ${r.omitidas.length}</summary><p class="mut texto">${esc(r.omitidas.join("\n"))}</p></details>` : ""}`;
}
/* Ideas y documentos. Las ideas van en localStorage y en el respaldo; los documentos, en IndexedDB, solo en este dispositivo. */
const MAX_DOC = 50;
const almacen = (modo, f) => new Promise((si, no) => { const a = indexedDB.open("urg-docs", 1); a.onupgradeneeded = () => a.result.createObjectStore("docs", { keyPath: "id" }); a.onerror = () => no(a.error);
  a.onsuccess = () => { const db = a.result, t = db.transaction("docs", modo), r = f(t.objectStore("docs")); t.oncomplete = () => { db.close(); si(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
const peso = n => (n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + " KB" : (n / 1e6).toFixed(1).replace(".", ",") + " MB"), cuando = f => new Date(f).toLocaleDateString("es-CO", { day: "2-digit", month: "2-digit", year: "numeric" });
function verIdeas() {
  titulo("Ideas y documentos", true, "idea");
  V.innerHTML = `<label>Idea o nota corta<textarea id="idea-t" placeholder="Escribe o pega un texto…"></textarea></label><div class="acc" id="idea-acc"></div><div id="ideas-res"></div>
  <h2>Documentos</h2><button class="ancho" id="doc-mas">${linea("clip")} Adjuntar documento</button><input type="file" id="doc-f" multiple hidden><div id="docs-res"></div>
  <p class="mut">Se guardan solo en este dispositivo. No subas datos de pacientes.</p>`;
  $("#idea-t").value = idea.t; pintarIdeas(); pintarDocs(); if (!docs) cargarDocs();
}
const cargarDocs = () => almacen("readonly", s => s.getAll()).then(x => { docs = x; pintarDocs(); }, () => { docs = []; pintarDocs("Este navegador no permite guardar documentos aquí."); });
function pintarIdeas() {
  if (!$("#ideas-res")) return;
  $("#idea-acc").innerHTML = `<button class="pri" id="idea-ok">${idea.id ? "Guardar cambios" : "Guardar"}</button>${idea.id ? `<button id="idea-no">Cancelar</button>` : ""}`;
  $("#ideas-res").innerHTML = [...ideas].sort((a, b) => b.f - a.f).map(x => `<article class="idea"><p class="texto">${esc(x.t)}</p><div><span class="mut">${cuando(x.f)}</span>${[["copiar", "copia", "Copiar"], ["editar", "lapiz", "Editar"], ["borrar", "papelera", "Eliminar"]].map(([k, i, n]) => `<button class="estrella" data-idea="${k}" data-id="${x.id}" aria-label="${n}" title="${n}">${linea(i)}</button>`).join("")}</div></article>`).join("");
}
function pintarDocs(error) {
  const e = $("#docs-res"); if (!e) return;
  e.innerHTML = error ? `<p class="mut">${error}</p>` : !docs ? "" : docs.length ? `<div class="lista">${[...docs].sort((a, b) => b.f - a.f).map(x => `<div class="fila doc"><button class="abre" data-doc="abrir" data-id="${x.id}"><b>${esc(x.n)}</b><span class="mut">${peso(x.blob.size)}, ${cuando(x.f)}</span></button><button class="estrella" data-doc="enviar" data-id="${x.id}" aria-label="Compartir o descargar ${esc(x.n)}" title="Compartir o descargar">${linea("comparte")}</button><button class="estrella" data-doc="borrar" data-id="${x.id}" aria-label="Eliminar ${esc(x.n)}">${linea("papelera")}</button></div>`).join("")}</div>` : `<p class="mut">Todavía no hay documentos.</p>`;
}
async function adjuntar(fs) {
  let bien = 0, mal = ""; navigator.storage?.persist?.().catch(() => {});
  for (const f of fs) { if (f.size > MAX_DOC * 1e6) { mal = `${f.name} pesa más de ${MAX_DOC} MB`; continue; }
    const x = { id: "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: f.name, f: Date.now(), blob: new Blob([await f.arrayBuffer().catch(() => { mal = `No se pudo leer ${f.name}`; return new ArrayBuffer(0); })], { type: f.type }) };
    if (f.size && !x.blob.size) continue;
    try { await almacen("readwrite", s => s.put(x)); docs = [...(docs ?? []), x]; bien++; } catch { mal = "No hay espacio en este dispositivo"; } }
  pintarDocs(); aviso(mal || (bien > 1 ? `${bien} documentos guardados` : "Documento guardado"));
}
/* Las imágenes se ven aquí mismo; PDF y texto, en otra pestaña. Lo demás, y todo en la app instalada del iPhone, sale por la hoja de compartir. */
function abrirDoc(x) {
  if (/^image\/(png|jpe?g|gif|webp|heic)$/.test(x.blob.type)) { const u = URL.createObjectURL(x.blob), d = document.createElement("dialog"); d.className = "visor"; d.setAttribute("aria-label", x.n); d.innerHTML = `<img src="${u}" alt="${esc(x.n)}"><div class="acc"><button class="pri">Cerrar</button></div>`;
    d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("button")) d.close(); }); d.addEventListener("close", () => { d.remove(); URL.revokeObjectURL(u); }); document.body.append(d); d.showModal(); return; }
  if (/^(application\/pdf|text\/plain)$/.test(x.blob.type) && !navigator.standalone) { const u = URL.createObjectURL(x.blob); if (open(u, "_blank")) { setTimeout(() => URL.revokeObjectURL(u), 6e4); return; } URL.revokeObjectURL(u); }
  enviarDoc(x);
}
async function enviarDoc(x) {
  const f = new File([x.blob], x.n, { type: x.blob.type });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const u = URL.createObjectURL(x.blob), a = document.createElement("a"); a.href = u; a.download = x.n; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
}
function tocarIdeas(b, d) {
  if (b.id === "idea-ok") { const t = idea.t.trim(), previas = ideas; if (!t) { aviso("Escribe algo primero"); $("#idea-t").focus(); return; }
    ideas = ideas.some(x => x.id === idea.id) ? ideas.map(x => (x.id === idea.id ? { ...x, t } : x)) : [{ id: "i" + Date.now().toString(36), t, f: Date.now() }, ...ideas];
    if (!guardar("ideas", ideas)) { ideas = previas; aviso("No hay espacio en este dispositivo"); return; } idea = { id: "", t: "" }; $("#idea-t").value = ""; pintarIdeas(); aviso("Guardada"); return; }
  if (b.id === "idea-no") { idea = { id: "", t: "" }; $("#idea-t").value = ""; pintarIdeas(); return; }
  if (b.id === "doc-mas") { $("#doc-f").click(); return; }
  const i = ideas.find(x => x.id === d.id), x = docs?.find(y => y.id === d.id);
  if (d.idea === "copiar" && i) copiar(i.t);
  else if (d.idea === "editar" && i) { const abre = () => { idea = { id: i.id, t: i.t }; $("#idea-t").value = i.t; pintarIdeas(); $("#idea-t").focus(); }; idea.t.trim() && idea.id !== i.id ? confirmar("¿Descartar lo que escribías?", "El texto sin guardar se perderá.", "Descartar", abre) : abre(); }
  else if (d.idea === "borrar" && i) confirmar("¿Eliminar esta idea?", "No se podrá recuperar.", "Eliminar", () => { ideas = ideas.filter(y => y.id !== i.id); if (idea.id === i.id) { idea = { id: "", t: "" }; $("#idea-t").value = ""; } persistir("ideas", ideas); pintarIdeas(); aviso("Idea eliminada"); });
  else if (d.doc === "abrir" && x) abrirDoc(x); else if (d.doc === "enviar" && x) enviarDoc(x);
  else if (d.doc === "borrar" && x) confirmar("¿Eliminar este documento?", `“${x.n}” no se podrá recuperar.`, "Eliminar", () => almacen("readwrite", s => s.delete(x.id)).then(() => { docs = docs.filter(y => y.id !== x.id); pintarDocs(); aviso("Documento eliminado"); }, () => aviso("No se pudo eliminar")));
}
document.addEventListener("change", ev => { if (ev.target.id === "doc-f" && ev.target.files.length) { adjuntar([...ev.target.files]); ev.target.value = ""; } });
/* Cada ajuste nuevo es una sección más de esta pantalla. */
/* Página de entrada: sin una sesión en el dispositivo no se muestra nada más. Una sesión vencida sigue abierta, para no frenar una urgencia; se renueva en Ajustes. */
const camposEntrar = v => `<label>Usuario<input id="c-usuario" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required value="${esc(v)}"></label><label>Contraseña<input id="c-clave" type="password" autocomplete="current-password" required></label>
    <p class="error" role="alert"></p>`;
function entrada() {
  $("#titulo").textContent = "Scores and tools";
  V.innerHTML = `<form class="entrada" id="f-entrar"><img src="icono-192.png" alt="" width="76" height="76"><h2>${MARCA}</h2>${camposEntrar("")}<button class="pri">Entrar</button><p class="mut">Si no tienes cuenta u olvidaste la contraseña, pídele ayuda a quien administra la app.</p></form>`;
}
/* Cuenta: ver cuentas.js. Sin configurar en config.js, esta sección no aparece. */
const cuentaHtml = () => { if (!cuentas) return ""; const s = cuentas.sesion();
  return `<h2>Cuenta</h2>` + (s.vencida ? `<form id="f-entrar"><p class="mut">${esc(cuentas.estado() || "La sesión venció. Entra de nuevo.")}</p>
    ${camposEntrar(cuentas.usuario())}<div class="acc"><button class="pri">Entrar</button><button type="button" id="c-salir">Cerrar sesión</button></div></form>`
  : `<p>Entraste como <b>${esc(cuentas.usuario())}</b></p><p class="mut" id="c-estado" role="status">${esc(cuentas.estado() || "Sincronizando…")}</p><div class="acc"><button id="c-sinc">Sincronizar ahora</button><button id="c-salir">Cerrar sesión</button></div>
    <details><summary>Cambiar contraseña</summary><form id="f-clave"><input type="text" autocomplete="username" value="${esc(cuentas.usuario())}" hidden><label>Nueva contraseña, mínimo 8 caracteres<input id="c-nueva" type="password" autocomplete="new-password" minlength="8" required></label><label>Repítela<input id="c-repite" type="password" autocomplete="new-password" minlength="8" required></label><p class="error" role="alert"></p><div class="acc"><button>Cambiar contraseña</button></div></form></details>`); };
function ajustes() {
  titulo("Ajustes", true, "controles");
  V.innerHTML = `${cuentaHtml()}<h2>Pantalla</h2><div class="ops">${TEMAS.map(([k, n]) => `<button data-asp="tema" data-v="${k}" aria-pressed="${apar.tema === k}">${n}</button>`).join("")}</div>
  <h2>Color</h2><div class="ops">${COLORES.map(([k, n, i]) => `<button data-asp="color" data-v="${k}" aria-pressed="${apar.color === k}">${linea(i)} ${n}</button>`).join("")}</div>
  <h2>Copia de seguridad</h2><p class="mut">Incluye libretas, notas, ideas, anotaciones y favoritos. Los documentos no van aquí: compártelos desde su apartado. Cópiala y guárdala en otro lugar; para restaurar, pégala aquí.</p><textarea id="copia" aria-label="Copia de seguridad"></textarea><div class="acc"><button id="exportar">Copiar respaldo</button><button id="importar">Restaurar lo pegado</button></div>
  <h2>Acerca de</h2>${PIE()}`;
}
const calcActual = () => CALCS.find(c => location.hash === "#calc-" + c.id), notaActual = () => notas.find(n => location.hash === "#nota-" + n.id), libActual = () => libretas.find(l => location.hash === "#libreta-" + l.id);
const procActual = () => PROCS.find(c => location.hash === "#proc-" + c.id);
const trasNota = () => /^sis-/.test(antes) ? antes : "notas";
function pagina() {
  const fuera = !!cuentas && !cuentas.sesion(); document.body.classList.toggle("fuera", fuera); if (fuera) return entrada();
  const h = location.hash.slice(1), c = calcActual(), n = notaActual(), l = libActual(), s = SISTEMAS.find(x => h === "sis-" + x[0]); borrar = null;
  if (c) calculadora(c); else if (n) nota(n); else if (l) libreta(l); else if (h === "notas") listaNotas(); else if (h === "papelera") verPapelera(); else if (procActual()) procedimiento(procActual());
  else if (h === "procedimientos") { titulo("Procedimientos", false, "proc"); V.innerHTML = listaProc(PROCS); }
  else if (h === "ajustes") ajustes(); else if (h === "ideas") verIdeas(); else if (h === "reportador") reportador();
  else if (h === "paraclinica") { titulo("Paraclínica", false, "onda"); V.innerHTML = `<div class="para">${lista(CALCS.filter(x => x.para).sort((a, b) => !!b.destaca - !!a.destaca || porNombre(a.n, b.n)), "para").replace(/<\/div>$/, "")}<div class="fila destacada">${icono(EN_PARA)}<a href="#sis-${EN_PARA}"><b>${SISTEMAS.find(x => x[0] === EN_PARA)[1]}</b><span class="mut">${CALCS.filter(x => x.sis.includes(EN_PARA)).length} herramientas</span></a></div></div></div>`; }
  else if (s) { titulo(s[1], true, s[0]); const cs = CALCS.filter(x => x.sis.includes(s[0])).sort((a, b) => !!b.pri - !!a.pri || porNombre(a.n, b.n)); V.innerHTML = (cs.length ? lista(cs) : `<p>Todavía no hay herramientas en este sistema.</p>`) + grupo("Mis notas", enLibreta(s[0])); }
  else if (h === "favoritos") { titulo("Favoritos", true, "estrella"); V.innerHTML = favs().length ? lista(favs().sort((a, b) => porNombre(a.n, b.n))) : `<p>Toca la estrella ${linea("estrella")} de una herramienta para tenerla aquí.</p>`; }
  else inicio();
  V.querySelectorAll("h2:not(:has(*))").forEach(e => { e.innerHTML = fino(e.textContent); });
  for (const k of ["ajustes", "ideas"]) $("#" + k).toggleAttribute("aria-current", h === k);
  const act = h === "ajustes" || h === "ideas" ? "" : /^proc/.test(h) ? "procedimientos" : h === "reportador" || h === "paraclinica" ? h : h === "sis-" + EN_PARA || c && antes === "sis-" + EN_PARA || c?.para && antes !== "inicio" && !/^sis-|^favoritos/.test(antes) ? "paraclinica" : /^(nota|libreta|papelera)/.test(h) ? "notas" : "inicio";
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + act ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return; const c = calcActual(), n = notaActual(), d = b.dataset;
  if (d.fav) { fav = fav.includes(d.fav) ? fav.filter(x => x !== d.fav) : [...fav, d.fav]; persistir("fav", fav);
    if (c) pintar(c); else if ($("#buscar")?.value) buscar($("#buscar").value); else { const y = scrollY; pagina(); scrollTo(0, y); } }
  else if (d.limpiar !== undefined) { const e = b.previousElementSibling; e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); e.focus(); }
  else if (d.asp) { apar = { ...apar, [d.asp]: d.v }; persistir("aspecto", apar); vestir(); const y = scrollY; pagina(); scrollTo(0, y); }
  else if (d.i) { const o = sel[c.id]; if (o[d.i] === +d.k) delete o[d.i]; else o[d.i] = +d.k; pintar(c); }
  else if (d.copia) { const t = resumen(c, evaluar(c, sel[c.id], pac, datosExtra(c))); copiar(d.copia === "m" ? mayusculas(t) : t, b); }
  else if (d.paso) { ruta[c.id].push(+d.paso); pintar(c); }
  else if (d.atras) { ruta[c.id].splice(-d.atras); pintar(c); }
  else if (b.id === "ajustes") { if (location.hash !== "#ajustes") location.hash = "ajustes"; }
  else if (b.id === "ideas") { if (location.hash !== "#ideas") location.hash = "ideas"; }
  else if (b.id === "volver" && /^#(ajustes|ideas)$/.test(location.hash)) location.hash = origen || "inicio";
  else if (d.idea || d.doc || /^(idea|doc)-/.test(b.id)) tocarIdeas(b, d);
  else if (b.id === "volver") { const s = c && c.sis[0]; location.hash = location.hash === "#sis-" + EN_PARA ? "paraclinica" : procActual() ? (antes === "inicio" ? antes : "procedimientos") : n ? trasNota() : libActual() || location.hash === "#papelera" ? "notas" : s && antes === "sis-" + s ? antes : antes && antes !== location.hash.slice(1) && !/^(calc|nota)-/.test(antes) ? antes : "inicio"; }
  else if (d.desmarcar) { hecho[d.desmarcar] = {}; V.querySelectorAll("[data-hecho]").forEach(x => { x.checked = false; }); aviso("Lista sin marcas"); }
  else if (d.nuevo) { hecho = {}; pac = {}; sel = {}; ext = {}; ruta = {}; rep = ""; gas = ""; pagina(); aviso("Datos del paciente borrados"); }
  else if (d.crear !== undefined) { const id = "n" + Date.now().toString(36); notas = [{ id, t: "", c: "", lib: d.crear }, ...notas]; persistir("notas", notas); ponBorr({ id, t: "", c: "", lib: d.crear }); location.hash = "nota-" + id; }
  else if (b.id === "n-copiar") copiar($("#n-c").value, b); else if (b.id === "n-may") copiar(mayusculas($("#n-c").value), b);
  else if (b.id === "n-min") { ponBorr({ ...borr, c: minusculas(borr.c) }); nota(n); aviso("Revisa siglas y nombres propios"); }
  else if (b.id === "n-editar") { ponBorr({ id: n.id, t: n.t, c: n.c, lib: n.lib }); nota(n); $("#n-c").focus({ preventScroll: true }); }
  else if (b.id === "n-guardar") { const cerrar = () => { dejarEdicion(); const y = notaActual(); y ? nota(y) : location.hash = "notas"; };
    if (!sinGuardar()) { cerrar(); aviso("No había cambios"); } else confirmar("¿Guardar los cambios?", "Reemplazarán el texto anterior de la nota.", "Guardar", () => { if (guardarNota()) { const y = notaActual(); y ? nota(y) : location.hash = "notas"; } }, "libreta"); }
  else if (b.id === "n-cancelar") { const cerrar = () => { dejarEdicion(); const y = notaActual(); y ? nota(y) : location.hash = "notas"; }; sinGuardar() ? confirmar("¿Descartar los cambios?", "La nota quedará como estaba.", "Descartar", cerrar) : cerrar(); }
  else if (b.id === "n-borrar") pedirEliminar(n, () => { ponBorr(null); location.hash = trasNota(); });
  else if (d.eliminar) { const x = notas.find(y => y.id === d.eliminar); if (x) pedirEliminar(x, () => { const q = $("#buscar-nota")?.value; if (q !== undefined) pintarNotas(q); else { const y = scrollY; pagina(); scrollTo(0, y); } }); }
  else if (d.restaurar) { const x = papelera.find(y => y.id === d.restaurar); if (x) restaurar(x); verPapelera(); }
  else if (d.definitivo) { const x = papelera.find(y => y.id === d.definitivo); if (x) confirmar("¿Eliminar para siempre?", `“${x.t || "Sin título"}” no se podrá recuperar.`, "Eliminar", () => { papelera = papelera.filter(y => y.id !== x.id); persistir("papelera", papelera); verPapelera(); aviso("Nota eliminada"); }); }
  else if (b.id === "vaciar") confirmar("¿Vaciar la papelera?", papelera.length > 1 ? `Las ${papelera.length} notas no se podrán recuperar.` : "La nota no se podrá recuperar.", "Vaciar", () => { papelera = []; persistir("papelera", papelera); verPapelera(); aviso("Papelera vacía"); });
  else if (d.rep) copiar(reporteDe(rep, repMay).texto, b);
  else if (b.id === "r-limpiar") { rep = ""; $("#r-txt").value = ""; pintarReporte(); $("#r-txt").focus({ preventScroll: true }); scrollTo(0, 0); }
  else if (b.id === "subir") { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  else if (d.may) { repMay = d.may === "si"; persistir("rep-mayus", repMay); const y = scrollY; pagina(); scrollTo(0, y); }
  else if (d.ir) location.hash = d.ir;
  else if (b.id === "crear-lib") crearLibreta();
  else if (b.id === "l-borrar") { const l = libActual(); if (enLibreta(l.id).length) aviso("Primero mueve o elimina sus notas"); else if (borrar !== l.id) { borrar = l.id; b.textContent = "Tocar otra vez para eliminar"; }
    else { libretas = libretas.filter(x => x !== l); persistir("libretas", libretas); location.hash = "notas"; } }
  else if (b.id === "c-sinc") { b.disabled = true; cuentas.sincronizar().then(() => { b.disabled = false; }); }
  else if (b.id === "c-salir") { b.disabled = true; cuentas.salir(borrar === "salir").then(k => { if (!k) { location.hash = "inicio"; location.reload(); return; }
      borrar = "salir"; const x = $("#c-salir"); x.disabled = false; x.textContent = `Hay ${k} ${k > 1 ? "cambios" : "cambio"} sin subir. Toca otra vez para salir y perder${k > 1 ? "los" : "lo"}`; }); }
  else if (b.id === "exportar") { const t = JSON.stringify({ fav, libretas, notas, anot, papelera, ideas }); $("#copia").value = t; copiar(t); }
  else if (b.id === "importar") { try { const o = JSON.parse($("#copia").value);
      if (!Array.isArray(o.notas) || !o.notas.every(x => /^[\w-]+$/.test(x.id) && typeof x.t === "string" && typeof x.c === "string")) throw 0;
      const ls = o.libretas ?? []; if (!Array.isArray(ls) || !ls.every(x => /^[\w-]+$/.test(x.id) && typeof x.n === "string")) throw 0;
      const ps = o.papelera ?? []; if (!Array.isArray(ps) || !ps.every(x => /^[\w-]+$/.test(x.id) && typeof x.t === "string" && typeof x.c === "string" && Number.isFinite(x.del))) throw 0;
      const is = o.ideas ?? []; if (!Array.isArray(is) || !is.every(x => /^[\w-]+$/.test(x.id) && typeof x.t === "string" && Number.isFinite(x.f))) throw 0;
      ideas = [...is, ...ideas.filter(x => !is.some(y => y.id === x.id))]; persistir("ideas", ideas);
      papelera = [...papelera, ...ps.filter(x => !papelera.some(y => y.id === x.id) && !notas.some(y => y.id === x.id))].filter(x => !o.notas.some(y => y.id === x.id));
      libretas = [...ls, ...libretas.filter(x => !ls.some(y => y.id === x.id))];
      notas = [...o.notas, ...notas.filter(x => !o.notas.some(y => y.id === x.id))]; fav = [...fav, ...(Array.isArray(o.fav) ? o.fav.map(id => id === "gasesav" ? "gases" : id) : [])].filter((id, i, l) => l.indexOf(id) === i && CALCS.some(k => k.id === id));
      anot = { ...anot, ...o.anot }; unirGases(); unificar(); persistir("libretas", libretas);
      persistir("fav", fav); persistir("anot", anot); persistir("notas", notas); persistir("papelera", papelera); depurar(); pagina(); aviso("Respaldo restaurado"); } catch { aviso("El respaldo no es válido"); } }
});
/* Botón flotante para volver arriba: aparece al bajar. */
addEventListener("scroll", () => { $("#subir").hidden = scrollY < 300; }, { passive: true });
document.addEventListener("input", ev => {
  const e = ev.target, c = calcActual(), n = notaActual();
  if (e.id === "buscar") buscar(e.value);
  else if (e.id === "idea-t") idea.t = e.value;
  else if (e.id === "r-txt") { rep = e.value; pintarReporte(); }
  else if (e.id === "g-txt") leerPegado(c, e.value);
  else if (e.id === "buscar-nota") pintarNotas(e.value);
  else if (e.id === "l-n") { const l = libActual(), t = e.value.trim(); if (l && t) { l.n = t; persistir("libretas", libretas); } }
  else if (n && e.id === "n-lib") ponBorr({ ...borr, lib: e.value });
  else if (e.id === "anot") { anot[c.id] = e.value; persistir("anot", anot); }
  else if (n && e.id === "n-t") ponBorr({ ...borr, t: e.value });
  else if (n && e.id === "n-c") { ponBorr({ ...borr, c: e.value }); altoNota(); }
  else if (e.dataset.hecho) { const o = hecho[procActual().id]; if (e.checked) o[e.dataset.hecho] = true; else delete o[e.dataset.hecho]; }
  else if (procActual() && e.id.startsWith("p-")) { pac[e.id.slice(2)] = e.value; pintarProc(procActual()); }
  else if (c && e.id.startsWith("p-")) { pac[e.id.slice(2)] = e.value; pintar(c); }
  else if (c && e.id.startsWith("x-")) { const k = e.id.slice(2), x = ext[c.id];
    if (k === "ok") x.ok = e.checked;
    else { x[k] = e.value; if (c.conc) { x.ok = false; $("#x-ok").checked = false; }
      if (k === "droga") for (const q of ["dosis", "masa", "vol"]) { x[q] = ""; $("#x-" + q).value = ""; } }
    pintar(c); }
});
document.addEventListener("toggle", ev => { const g = ev.target.dataset?.grupo; if (!g || ev.target.open === abiertos.includes(g)) return;
  abiertos = ev.target.open ? [...abiertos, g] : abiertos.filter(x => x !== g); guardar("notas-abiertas", abiertos); }, true);
/* Al terminar de escribir el título se completa con nombre y sigla. */
const completarTitulos = () => { let hubo = false; notas = notas.map(n => { const t = tituloCompleto(n.t); if (t === n.t) return n; hubo = true; return { ...n, t }; }); if (hubo) persistir("notas", notas); };
let antes = "", actual = location.hash.slice(1), origen = /^(ajustes|ideas)$/.test(actual) ? "" : actual;
addEventListener("hashchange", () => {
  /* Salir de una nota con cambios sin guardar: se vuelve a ella y se pregunta. */
  if (borr && actual === "nota-" + borr.id && location.hash !== "#" + actual) { if (sinGuardar()) { const va = location.hash; history.replaceState(null, "", "#" + actual); if (document.querySelector("dialog[open]")) return;
    confirmar("Tienes cambios sin guardar", "¿Qué hacemos con ellos?", "Guardar", () => { if (guardarNota()) location.hash = va; }, "libreta", ["Descartar", () => { dejarEdicion(); location.hash = va; }]); return; } dejarEdicion(); }
  antes = actual; actual = location.hash.slice(1); if (!/^(ajustes|ideas)$/.test(actual)) origen = actual; completarTitulos(); pagina(); });
document.addEventListener("submit", async ev => { ev.preventDefault(); const f = ev.target, b = f.querySelector("button:not([type])"), e = f.querySelector(".error"); e.textContent = "";
  if (f.id === "f-entrar") { b.disabled = true; const mal = await cuentas.entrar($("#c-usuario").value, $("#c-clave").value); b.disabled = false; e.textContent = mal; if (!mal) { pagina(); aviso("Entraste a tu cuenta"); } }
  else if (f.id === "f-clave") { if ($("#c-nueva").value !== $("#c-repite").value) { e.textContent = "Las contraseñas no coinciden."; return; }
    b.disabled = true; const mal = await cuentas.cambiarClave($("#c-nueva").value); b.disabled = false; e.textContent = mal; if (!mal) { f.reset(); aviso("Contraseña cambiada"); } } });
/* Lo que cambió otra pestaña u otro dispositivo se vuelve a leer del almacenamiento. */
const releer = () => { fav = cargar("fav", fav); notas = cargar("notas", notas); libretas = cargar("libretas", libretas); anot = cargar("anot", anot); papelera = cargar("papelera", papelera); };
/* Repinta sin quitarle el teclado a quien está escribiendo. */
function refrescar(claves) {
  const h = location.hash.slice(1), e = document.activeElement, escribe = e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName), y = scrollY;
  if (h === "ajustes") { const x = $("#c-estado"); if (x) x.textContent = cuentas.estado(); if (!!x !== !!(cuentas.sesion() && !cuentas.sesion().vencida) && !escribe) pagina(); return; }
  if (!claves.length || h === "reportador") return;
  if (h.startsWith("nota-") ? claves.includes("nota:" + h.slice(5)) : !escribe) { pagina(); scrollTo(0, y); }
}
addEventListener("storage", ev => { if (ev.key === "urg-ideas") { ideas = cargar("ideas", ideas); if (location.hash === "#ideas") pintarIdeas(); } else if (ev.key === "urg-sesion" && !!ev.newValue !== !!ev.oldValue) location.reload(); else if (/^urg-(fav|notas|libretas|anot|papelera)$/.test(ev.key ?? "")) { releer(); refrescar(["nota:" + (notaActual()?.id ?? "")]); } });
cuentas = typeof Cuentas === "function" ? Cuentas({ guardar, cargar, alCambiar: refrescar,
  leer: () => { releer(); return { fav, notas, libretas, anot, papelera }; },
  poner: d => { ({ fav, notas, libretas, anot, papelera } = d); unificar(); return [["fav", fav], ["notas", notas], ["libretas", libretas], ["anot", anot], ["papelera", papelera]].every(([k, v]) => guardar(k, v)); },
  defecto: () => { const p = PLANTILLAS[0]; return { ["nota:" + p.id]: JSON.stringify([tituloCompleto(p.t), p.c, p.sis]) }; } }) : null;
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ pac, sel, ext, ruta, rep, gas }));
const arrancar = d => { if (d?.pac) { ({ pac, sel, ext, ruta } = d); rep = typeof d.rep === "string" ? d.rep : ""; gas = typeof d.gas === "string" ? d.gas : ""; } depurar(); pagina(); };
if (borr) { if (sinGuardar()) { history.replaceState(null, "", "#nota-" + borr.id); actual = "nota-" + borr.id; aviso("Recuperé cambios sin guardar"); } else dejarEdicion(); }
hot?.ready ? hot.ready(arrancar) : arrancar(hot?.data);
if ("serviceWorker" in navigator && !window.claude) navigator.serviceWorker.register("sw.js").catch(() => {});
}
