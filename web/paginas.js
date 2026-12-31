/* Páginas de ECG de alto riesgo, dosis por peso, ajuste renal y antibióticos por foco, y paso del reportador a los scores.
   Lo que se escribe vive en memoria, como los demás datos del paciente. app.js entrega en A sus funciones y los datos vivos. */
const PantallaPaginas = A => {
const { $, V, esc, coma, norm, titulo, fuentes, linea, icono, fino, campo, datosExtra, pintarReporte, alertas, esAlerta } = A;
let fil, foco, ren, dos, hecha;
const abiertas = new Set(); // desplegables "Dosis" abiertos: sobreviven a cambiar el peso
const nuevo = () => { fil = { ecg: "", renal: "", dosis: "", est: fil?.est ?? "" }; foco = { id: "neumonia", caso: {}, alergia: "no", samr: false, pseudo: false }; ren = { hd: false, cl: "" }; dos = []; hecha = null; };
nuevo();
const VADE = [{ h: "dosis", ic: "gota", n: "Dosis por peso", d: true, media: true }, { h: "renal", ic: "renal", n: "Ajuste renal", d: true, media: true }, { h: "antibioticos", ic: "infectologia", n: "Antibióticos por foco", d: true, media: true }];
const va = (t, ...x) => { const s = norm(x.join(" ")); return t.every(w => s.includes(w)); }, partir = q => norm(q).split(/\s+/).filter(Boolean);
const paciente = () => { const p = { sexo: A.pac.sexo || undefined }, mal = []; for (const k of ["edad", "peso", "talla", "creat"]) { const [n, u, a, b] = CAMPOS[k], v = leer(A.pac[k], a, b); if (v === null) mal.push(`${n}: escribe un valor entre ${a} y ${b} ${u}.`); else p[k === "peso" ? "kg" : k] = v; } return { p, mal }; };
const error = mal => (mal.length ? `<div class="res error">${mal.map(x => `<p>${coma(x)}</p>`).join("")}</div>` : "");
const poner = () => { for (const k of ["edad", "sexo", "peso", "talla", "creat"]) { const e = $("#p-" + k); if (e) e.value = A.pac[k] ?? ""; } };
const busca = (id, txt, v) => `<div class="busca"><input id="${id}" type="search" placeholder="${txt}" aria-label="Buscar" autocomplete="off" value="${esc(v)}"><button class="limpiar" data-limpiar>Limpiar</button></div>`;
const marca = (id, txt, v) => `<label class="check"><input type="checkbox" id="${id}"${v ? " checked" : ""}>${txt}</label>`;
/* Mismo botón de las calculadoras: borra todo lo del paciente, también foco, alergia y riesgos. */
const LIMPIAR = `<div class="acc centro"><button data-nuevo="1">Limpiar datos (otro paciente)</button></div>`;
const NADA = `<p class="mut">Sin resultados.</p>`;

/* ---------- Estudios y ensayos ---------- */
const enPubmed = q => "https://pubmed.ncbi.nlm.nih.gov/?term=" + encodeURIComponent(q);
function estudios() {
  titulo("Estudios y ensayos clínicos", true, "microscopio");
  V.innerHTML = `${busca("est-q", "Buscar: sepsis, ketamina, TEP…", fil.est)}<div id="est-res"></div>`; pintarEstudios();
}
const estudio = x => `<details class="plegable estudio"><summary><b>${x.n}</b><span class="mut">${x.pregunta}</span><span class="mut"><span class="fallo">${Estudios.VEREDICTO[x.v]}</span> · ${x.anio}</span></summary>
<p><b>Cómo se hizo:</b> ${coma(x.como)}</p><p><b>Qué encontró:</b> ${coma(x.hallo)}</p><p><b>Para la práctica:</b> ${coma(x.lectura)}</p><p class="mut">${x.cita}</p>
<p class="enlaces"><a href="https://doi.org/${x.doi}" target="_blank" rel="noopener">Artículo</a><a href="https://pubmed.ncbi.nlm.nih.gov/${x.pmid}/" target="_blank" rel="noopener">PubMed</a></p></details>`;
const PIE_EST = `<p class="mut credito">Cifras tomadas del resumen de cada artículo en PubMed. Los porcentajes siguen el orden de los grupos. Un estudio no reemplaza la guía.</p>`;
const temaEst = h => Estudios.TEMAS.find(g => h === "estudios-" + g.id), fichasEst = xs => xs.sort((a, b) => b.anio - a.anio).map(estudio).join("");
/* Sin búsqueda, un botón por patología; al buscar, los ensayos de todas. */
function pintarEstudios() {
  const q = fil.est.trim(), t = partir(q), nombres = x => Estudios.TEMAS.filter(g => x.temas.includes(g.id)).map(g => g.n);
  $("#est-res").innerHTML = !t.length ? `<h2>Patologías</h2>${A.rejilla(Estudios.TEMAS.map(g => ({ h: "estudios-" + g.id, ic: g.ic, n: g.n })))}`
    : (fichasEst(Estudios.LISTA.filter(x => va(t, x.n, ...nombres(x), x.pregunta, x.como, x.tags, x.anio, Estudios.VEREDICTO[x.v]))) || NADA)
      + `<p class="pubmed"><a href="${esc(enPubmed(q))}" target="_blank" rel="noopener">Buscar «${esc(q)}» en PubMed</a></p>` + PIE_EST;
}
function patologia(g) { titulo(g.n, true, g.ic); V.innerHTML = fichasEst(Estudios.LISTA.filter(x => x.temas.includes(g.id))) + PIE_EST; }

/* ---------- ECG ---------- */
const uno = h => Ecg.LISTA.find(x => h === "ecg-" + x.id), foto = (x, i, pie = true) => `<img src="ecg/${x.img[i][0]}.webp" alt="${pie ? "ECG: " + esc(x.img[i][1]) : ""}" loading="lazy">`;
const mini = x => `<a href="#ecg-${x.id}">${foto(x, 0, false)}<b>${x.n}</b><span class="mut">${coma(x.sub)}</span></a>`;
function galeria() {
  titulo("ECG de alto riesgo", true, "corazon");
  V.innerHTML = `${busca("ecg-q", "Buscar: Wellens, potasio, síncope…", fil.ecg)}<div id="ecg-res"></div>`; pintarGaleria();
}
function pintarGaleria() {
  const t = partir(fil.ecg), hay = Ecg.LISTA.filter(x => va(t, x.n, x.sub, x.tags, x.g));
  $("#ecg-res").innerHTML = (t.length ? "" : `<details class="plegable"><summary><b>Cómo leerlo en orden</b></summary><ol class="pasos">${Ecg.PASOS.map(x => `<li>${coma(x)}</li>`).join("")}</ol></details>`)
    + (Ecg.GRUPOS.map(g => { const xs = hay.filter(x => x.g === g); return xs.length ? `<h2>${fino(g)}</h2><div class="trazos">${xs.map(mini).join("")}</div>` : ""; }).join("") || NADA)
    + `<p class="mut credito">Trazados de <a href="https://litfl.com/ecg-library/" target="_blank" rel="noopener">LITFL</a>, licencia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-NC-SA</a>.</p>`;
}
function ecg(x) {
  titulo(x.n, true); const lista = (t, xs, c = "") => `<section class="res ${c}"><h2>${t}</h2><ul>${xs.map(y => `<li>${coma(y)}</li>`).join("")}</ul></section>`;
  V.innerHTML = `<p class="mut centrado">${coma(x.sub)}</p>${x.img.map((y, i) => `<figure class="trazo${y[2] ? " chico" : ""}"><button data-trazo aria-label="Ampliar o reducir el ECG" aria-pressed="false">${foto(x, i)}</button><figcaption>${coma(y[1])}</figcaption></figure>`).join("")}
  <p class="mut credito">Toca el ECG para ampliarlo. Trazado de <a href="https://litfl.com/${x.pag}/" target="_blank" rel="noopener">LITFL</a>, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-NC-SA</a>.</p>
  ${lista("Cómo reconocerlo", x.ver)}${lista("Qué hacer", x.hacer, "alto")}${lista("No lo confundas", x.ojo, "medio")}
  ${x.sig.length ? `<div class="acc">${x.sig.map(([h, n]) => `<button data-ir="${h}">${n}</button>`).join("")}</div>` : ""}${fuentes(x.refs)}`;
}

/* ---------- Dosis por peso ---------- */
const ficha = (n, d, nota, c = "", mas = "") => `<div class="dosis ${c}"><b>${n}</b><b>${d}</b>${nota ? `<span class="mut">${nota}</span>` : ""}${mas}</div>`;
const masDosis = (n, kg) => (Posologia.PESO[n] ? `<details class="dosis-d" data-pos="${esc(n)}"${abiertas.has(n) ? " open" : ""}><summary>Dosis</summary>${coma(Posologia.filas(Posologia.PESO[n], kg))}</details>` : "");
function dosis() {
  titulo("Dosis por peso", true, "gota");
  V.innerHTML = `<div class="campos">${campo("peso")}${campo("edad", true)}${campo("talla", true)}${campo("sexo")}${campo("creat", true)}</div>${LIMPIAR}${busca("dosis-q", "Buscar: fentanilo, convulsión, enoxaparina…", fil.dosis)}<div id="dosis-res"></div>${fuentes([...Dosis.FUENTES_PESO, ...Posologia.FUENTES_PESO])}`; poner(); pintarDosis();
}
function pintarDosis() {
  const { p, mal } = paciente(), t = partir(fil.dosis), ab = i => t.length || dos.includes(i);
  $("#dosis-res").querySelectorAll("[data-pos]").forEach(e => (e.open ? abiertas.add(e.dataset.pos) : abiertas.delete(e.dataset.pos)));
  $("#dosis-res").innerHTML = error(mal) + `<p class="mut">${p.kg ? coma(`Dosis para ${p.kg} kg.`) : "Escribe el peso para ver mg y mL. Sin peso verás la dosis por kilo."} La edad, la talla y la creatinina ajustan algunas. <b>Compara la concentración con tu ampolla.</b></p>`
    + (Dosis.POR_PESO.map((g, i) => { const xs = g.xs.filter(x => va(t, x.n, x.tags, g.g)); return xs.length ? `<details class="plegable" data-dos="${i}"${ab(i) ? " open" : ""}><summary><b>${g.g}</b><span>${xs.length}</span></summary>${xs.map(x => { const [d, n] = x.d(p); return ficha(x.n, coma(d), coma(n), "", masDosis(x.n, p.kg)); }).join("")}</details>` : ""; }).join("") || NADA);
}

/* ---------- Ajuste renal ---------- */
const camposRenal = () => `<div class="campos">${campo("edad")}${campo("sexo")}${campo("peso")}${campo("creat")}${campo("talla", true)}<label>O la depuración, si ya la tienes (mL/min)<input id="ren-cl" inputmode="decimal" autocomplete="off" value="${esc(ren.cl)}"></label></div>${marca("ren-hd", "Está en hemodiálisis", ren.hd)}${LIMPIAR}`;
const funcion = () => { const { p, mal } = paciente(), m = leer(ren.cl, 0, 250); if (m === null) mal.push("Depuración: escribe un valor entre 0 y 250 mL/min."); const c = m !== undefined && m !== null ? { cl: m, real: m, dada: true } : Dosis.depurar(p); return { p, mal, c }; };
const dice = (c, hd) => hd ? "Hemodiálisis intermitente." : c ? `Depuración: <b>${Math.round(c.cl)} mL/min</b>${c.dada ? "" : ` (Cockcroft-Gault${c.ajustado ? `, con peso ajustado por obesidad; con peso real, ${Math.round(c.real)}` : ""})`}.` : "";
function renal() {
  titulo("Ajuste renal", true, "renal");
  V.innerHTML = `${camposRenal()}${busca("ren-q", "Buscar: vancomicina, apixabán…", fil.renal)}<div id="ren-res"></div>${fuentes(Dosis.FUENTES_RENAL)}`; poner(); pintarRenal();
}
function pintarRenal() {
  const { p, mal, c } = funcion(), t = partir(fil.renal), listo = c || ren.hd;
  $("#ren-res").innerHTML = error(mal) + (listo ? `<div class="res"><p>${dice(c, ren.hd)}</p><p class="mut">Con creatinina que sube o baja (lesión aguda) la depuración engaña: en sepsis, valora no reducir el antibiótico las primeras 48 horas. La primera dosis va completa.</p></div>` : `<p class="mut">Escribe edad, sexo, peso y creatinina. Mientras tanto verás la dosis con función renal normal.</p>`)
    + (Dosis.GRUPOS_RENAL.map(g => { const xs = Dosis.RENAL.filter(m => m.g === g && va(t, m.n, g)); return xs.length ? `<h2>${fino(g)}</h2><div class="res hoja">${xs.map(m => { const z = listo ? Dosis.renal(m, m.real ? c?.real ?? 0 : c?.cl ?? 0, ren.hd, p) : { dosis: m.t[0][1], nota: m.nota }; return ficha(m.n + (z.cambia ? ` <i class="ajusta">Ajustar</i>` : ""), coma(z.dosis), coma(z.nota ?? "")); }).join("")}</div>` : ""; }).join("") || NADA);
}

/* ---------- Antibióticos por foco ---------- */
const ops = (k, xs, v, n) => `<div class="ops" role="group" aria-label="${n}">${xs.map(([i, t]) => `<button data-foco="${k}" data-v="${i}" aria-pressed="${i === v}">${t}</button>`).join("")}</div>`;
function antibioticos() {
  titulo("Antibióticos por foco", true, "infectologia");
  V.innerHTML = `<div id="foco-ops"></div><details class="plegable" id="foco-pac"${A.pac.creat || A.pac.peso || ren.hd ? " open" : ""}><summary><b>Datos para ajustar la dosis</b></summary>${camposRenal()}</details><div id="foco-res"></div>`; poner(); pintarFoco();
}
/* Miligramos de una primera dosis por kilo: vancomicina con peso real, aciclovir con ideal y los demás con ajustado si hay obesidad. */
const total = (x, p) => { const m = /([\d.]+)(?: a ([\d.]+))? mg\/kg/.exec(x.ini); if (!m || !p.kg) return x.ini; const gordo = Dosis.obeso(p), kg = !gordo || x.id === "vancomicina" ? p.kg : x.id === "aciclovir" ? Dosis.ideal(p) : Dosis.ajustado(p), tope = x.id === "vancomicina" ? 3000 : Infinity, f = k => Math.round(Math.min(kg * k, tope)); const a = f(+m[1]), b = m[2] && f(+m[2]); return `${b && b !== a ? `${a} a ${b}` : a} mg${/IV/.test(x.ini) ? " IV" : ""} (${m[0]})`; };
function pintarFoco() {
  const F = Dosis.FOCOS.find(x => x.id === foco.id), caso = foco.caso[F.id] ?? F.casos[0][0], { p, mal, c } = funcion();
  $("#foco-ops").innerHTML = `<h2>Foco</h2>${ops("id", Dosis.FOCOS.map(x => [x.id, x.n]), F.id, "Foco")}<h2>Situación</h2>${ops("caso", F.casos, caso, "Situación")}<h2>Alergia</h2>${ops("alergia", Dosis.ALERGIAS, foco.alergia, "Alergia")}${Dosis.NOTA_ALERGIA[foco.alergia] ? `<p class="mut">${Dosis.NOTA_ALERGIA[foco.alergia]}</p>` : ""}${marca("foco-samr", "Riesgo de SAMR: infección o colonización previa, drogas inyectadas", foco.samr)}${marca("foco-pseudo", "Riesgo de Pseudomonas o resistencia: cultivo previo, u hospitalización con antibiótico IV en 90 días. En meningitis: inmunosupresión", foco.pseudo)}`;
  const e = F.esquema(caso, { ...foco, edad: p.edad });
  $("#foco-res").innerHTML = error(mal) + `<h2>Esquema</h2>` + (c || ren.hd ? `<p class="mut centrado">${dice(c, ren.hd)} El mantenimiento ya está ajustado.</p>` : `<p class="mut centrado">Mantenimiento con función renal normal.</p>`)
    + e.q.map(([t, xs, n]) => `<section class="res"><h2>${t}</h2>${xs.map(x => { const s = Dosis.seguir(x, c, ren.hd, p); return ficha(x.n + (s.cambia ? ` <i class="ajusta">Ajustado</i>` : ""), coma(total(x, p)), coma(`Sigue: ${(q => q[0].toLowerCase() + q.slice(1))(s.dosis.replace(/^\d.*? y luego /, ""))}.${Dosis.presenta(x) ? ` En Colombia: ${Dosis.presenta(x)}.` : ""}`)); }).join("")}${n ? `<p class="mut">${coma(n)}</p>` : ""}</section>`).join("")
    + `${coma(alertas(e.notas.filter(esAlerta)))}<section class="res"><h2>Ten en cuenta</h2><ul>${e.notas.filter(x => !esAlerta(x)).map(x => `<li>${coma(x)}</li>`).join("")}<li>Ajusta a la resistencia de tu hospital y al cultivo.</li></ul></section>${fuentes([...F.refs, Dosis.INVIMA, ...Dosis.FUENTES_RENAL.slice(2, 4)])}`;
}

/* ---------- Del reportador a los scores ---------- */
const VAN = ["gases", "gap", "osm", "crcl", "ckdepi", "sofa", "sirs", "curb", "psi", "cad", "meld", "child", "gbs", "aims65", "oakland", "bisap", "ranson", "tg18", "asge", "lrinec", "alt70", "alvarado", "air", "isth", "nacorr"];
const llevar = () => { if (hecha?.t !== A.rep) return Object.keys(paraScores(A.rep).pac).length || paraScores(A.rep).usados.length ? `<button class="ancho" data-llevar>${linea("onda")} Llevar a los scores</button>` : "";
  const o = hecha.o, toca = CALCS.filter(c => VAN.includes(c.id)).map(c => { const k = c.campos.some(y => y in o.pac) || o.sel[c.id] || o.ext[c.id]; if (!k) return null; const e = evaluar(c, A.sel[c.id] ?? {}, A.pac, datosExtra(c)); return { c, e, listo: !!e.res }; }).filter(Boolean).sort((a, b) => b.listo - a.listo || VAN.indexOf(a.c.id) - VAN.indexOf(b.c.id));
  return `<section class="res hoja" id="llevado"><h2>Llevado a los scores</h2>${o.usados.map(x => `<div class="dato"><b>${esc(x.n)}</b><b>${esc(x.v)}</b>${x.viejo ? `<span class="mut">Del ${esc(x.f || "día sin fecha")}, no es el más reciente</span>` : ""}</div>`).join("")}</section>
  ${o.avisos.length ? `<div class="revisa"><b>Revisa</b><ul>${o.avisos.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}<p class="mut">Reemplazó los paraclínicos anteriores; edad, peso, signos vitales y lo que marcaste siguen. Si es otro paciente, borra primero los datos en Ajustes.</p>
  <div class="lista">${toca.map(({ c, e, listo }) => `<div class="fila"><a href="#calc-${c.id}"><b>${c.n}</b><span class="mut">${listo ? `Listo${e.res.titulo ? ": " + coma(e.res.titulo) : ""}` : e.error.length ? "Revisa un dato" : `Falta: ${coma(e.falta.slice(0, 3).join(", "))}${e.falta.length > 3 ? ` y ${e.falta.length - 3} más` : ""}`}</span></a></div>`).join("")}<div class="fila"><a href="#renal"><b>Ajuste renal</b><span class="mut">Dosis según la depuración</span></a></div></div>`; };
function pasar() {
  const o = paraScores(A.rep, A.pac.sexo), limpia = (x, ks) => ks.forEach(k => { if (x) delete x[k]; });
  limpia(A.pac, [...Object.values(PAC_LAB), "ph", "pco2", "po2", "hco3", "fio2"]); limpia(A.ext.meld, ["bili", "inr"]); limpia(A.ext.gases, ["hb", "sao2", "svo2", "pvo2", "pvco2"]); ren.cl = "";
  for (const m of [...Object.values(ITEM_LAB), { sofa: ["i0"] }]) for (const [c, [k]] of Object.entries(m)) limpia(A.sel[c], [k]);
  Object.assign(A.pac, o.pac); for (const c in o.ext) Object.assign(A.ext[c] ??= {}, o.ext[c]); for (const c in o.sel) Object.assign(A.sel[c] ??= {}, o.sel[c]);
  hecha = { t: A.rep, o }; pintarReporte(); $("#llevado")?.scrollIntoView({ block: "center" });
}

/* ---------- Enlace con app.js ---------- */
const PAGINAS = { estudios, ecg: galeria, dosis, renal, antibioticos }, REPINTA = { dosis: pintarDosis, renal: pintarRenal, antibioticos: pintarFoco }, aqui = () => location.hash.slice(1);
const pintar = h => { const g = temaEst(h); if (g) { patologia(g); return true; } const x = uno(h), f = Object.hasOwn(PAGINAS, h) && PAGINAS[h]; if (x) ecg(x); else if (f) f(); else return false; return true; };
const volver = h => (h === "ecg" ? (A.antes === "inicio" ? A.antes : "paraclinica") : uno(h) ? (A.antes === "inicio" ? A.antes : "ecg") : Object.hasOwn(REPINTA, h) ? (A.antes === "inicio" || /^reportador/.test(A.antes) || uno(A.antes) ? A.antes : "farmacologia") : "");
/* Resultados para los buscadores: en Scores, solo ECG; en el Vademécum, solo medicamentos. */
function hallar(t, donde) {
  if (!t.length) return ""; const f = (h, ic, n, s) => `<div class="fila">${icono(ic)}<a href="#${h}"><b>${n}</b><span class="mut">${coma(s)}</span></a></div>`, xs = [];
  if (donde === "vade") {
  if (va(t, "dosis por peso mg ml", ...Dosis.POR_PESO.flatMap(g => [g.g])) || Dosis.POR_PESO.some(g => g.xs.some(x => va(t, x.n, x.tags, g.g)))) xs.push(f("dosis", "gota", "Dosis por peso", "mg y mL de medicamentos de urgencias"));
  if (va(t, "ajuste renal depuracion creatinina dosis") || Dosis.RENAL.some(m => va(t, m.n, "ajuste renal"))) xs.push(f("renal", "renal", "Ajuste renal", "Dosis según la depuración"));
  if (va(t, "antibioticos por foco alergia penicilina", ...Dosis.FOCOS.flatMap(x => [x.n, ...x.casos.map(y => y[1])]), "celulitis pielonefritis cistitis itu nac peritonitis apendicitis colecistitis")) xs.push(f("antibioticos", "infectologia", "Antibióticos por foco", "Esquema inicial, alergia y ajuste"));
  } else { if (va(t, "ecg electrocardiograma ekg de alto riesgo")) xs.push(f("ecg", "corazon", "ECG de alto riesgo", `${Ecg.LISTA.length} patrones con imagen`)); else for (const x of Ecg.LISTA.filter(x => va(t, x.n, x.sub, x.tags, "ecg electrocardiograma"))) xs.push(f("ecg-" + x.id, "corazon", x.n, "ECG: " + x.sub)); }
  return xs.length ? `<div class="lista para">${xs.join("")}</div>` : "";
}
const CAJAS = { "est-q": ["est", pintarEstudios], "ecg-q": ["ecg", pintarGaleria], "dosis-q": ["dosis", pintarDosis], "ren-q": ["renal", pintarRenal] };
function escribir(e) {
  const h = aqui(), re = Object.hasOwn(REPINTA, h) && REPINTA[h];
  if (CAJAS[e.id]) { fil[CAJAS[e.id][0]] = e.value; CAJAS[e.id][1](); return true; } if (!re) return false;
  if (e.id === "ren-cl") ren.cl = e.value; else if (e.id === "ren-hd") ren.hd = e.checked; else if (e.id === "foco-samr") foco.samr = e.checked; else if (e.id === "foco-pseudo") foco.pseudo = e.checked; else if (e.id.startsWith("p-")) A.pac[e.id.slice(2)] = e.value; else return false;
  const id = e.id; re(); if (document.activeElement?.id !== id) $("#" + id)?.focus({ preventScroll: true }); return true;
}
function clic(b) {
  const d = b.dataset;
  if (d.trazo !== undefined) { const g = b.getAttribute("aria-pressed") !== "true", x = b.scrollLeft; b.setAttribute("aria-pressed", g); b.scrollLeft = g ? 0 : x; return true; }
  if (d.foco) { if (d.foco === "caso") foco.caso[foco.id] = d.v; else foco[d.foco] = d.v; pintarFoco(); $(`[data-foco="${d.foco}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); return true; }
  if (d.llevar !== undefined) { pasar(); return true; }
  return false;
}
addEventListener("toggle", ev => { const i = ev.target.dataset?.dos; if (i === undefined || fil.dosis) return; dos = dos.filter(x => x !== +i); if (ev.target.open) dos.push(+i); }, true);
return { VADE, pintar, volver, hallar, escribir, clic, llevar, nuevo };
};
