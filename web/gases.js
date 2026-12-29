/* Gases arteriales y ventilación mecánica. Comparten datos por CAMPOS: lo que se escribe en una herramienta aparece en las demás. */
const REFGAS = {
  "Bogotá": { n: "Bogotá", alt: true, pb: 560, ph: [7.36, 7.47], m: 7.43, c: [28, 38], c0: 33, b: [18, 25.6], b0: 22, o: [57, 76], aa: () => 25 },
  "Nivel del mar": { n: "nivel del mar", alt: false, pb: 760, ph: [7.35, 7.45], m: 7.4, c: [35, 45], c0: 40, b: [22, 26], b0: 24, o: [80, 100], aa: e => (e === undefined ? 25 : e / 4 + 4) },
};
(D => {
const { CALCS } = D, r = (x, d = 1) => Number(x.toFixed(d)), pm = n => `https://pubmed.ncbi.nlm.nih.gov/${n}/`;
const bicarbonato = (ph, c) => 0.0307 * c * 10 ** (ph - 6.1);
const OTRO = { vmio: "resp", vminicio: "via", vmrsbi: "via" }; // segundo sistema de algunas
const LUGAR = p => REFGAS[p.lugar], rango = ([a, b]) => `${a} a ${b}`;
const BOG = ["González-García. Gases en adultos a 2.640 m. Eur J Appl Physiol 2020;120:2729", pm(32939642)], BOGT = ["Academia Nacional de Medicina: gases arteriales en las alturas, tabla de Bogotá", "https://encolombia.com/medicina/revistas-medicas/academedicina/vam-123/gases-arteriales-alturas/"];
const BER = ["Berend. N Engl J Med 2014;371:1434", pm(25295502)], BERLIN = ["Definición de Berlín. JAMA 2012;307:2526", pm(22797452)], ATS = ["Guía ATS de SDRA. Am J Respir Crit Care Med 2024;209:24", pm(38032683)];
const ARMA = ["ARDSNet. N Engl J Med 2000;342:1301", pm(10793162)], AMATO = ["Amato. N Engl J Med 2015;372:747", pm(25693014)];

/* ---------- Lector: texto pegado → datos ---------- */
const NUM = "[^\\d]{0,14}?(\\d+(?:[.,]\\d+)?)";
const LEE = { ph: "(?<![a-z])ph(?![a-z])", pco2: "(?<![a-z])pa?\\s?co2(?![a-z])", po2: "(?<![a-z])pa?\\s?o2(?!\\s*[\\/(]\\s*(?:fi|a))(?![a-z])", hco3: "hco3-?(?!\\s*-?\\s*(?:st|std|estandar)(?![a-z]))|bicarbonato(?!\\s*(?:st|est))", na: "(?<![a-z])(?:na\\+?|sodio)(?![a-z])", cl: "(?<![a-z])(?:cl-?|cloro|cloruro)(?![a-z])",
  lact: "(?<![a-z])(?:lactato|lact|lac)(?![a-z])", alb: "(?<![a-z])albumina(?![a-z])", fio2: "(?<![\\/a-z])fi\\s?o2(?![a-z])", peep: "(?<![a-z])peep(?![a-z])" };
const leerGases = txt => {
  const t = String(txt).toLowerCase().replace(/₂/g, "2").replace(/₃/g, "3").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\ba?\s*37([.,]0)?\s*°?\s*c\b/g, " "), o = {};
  for (const k in LEE) { const m = new RegExp(`(?:${LEE[k]})${NUM}\\s*(kpa|%)?`).exec(t); if (!m) continue;
    let n = Number(m[1].replace(",", ".")); if (m[2] === "kpa") n = r(n * 7.50062); if (k === "fio2" && n <= 1) n = r(n * 100, 0); o[k] = String(n).replace(".", ","); }
  return { datos: o, venosa: /venos/.test(t) };
};

/* ---------- Interpretación ---------- */
const interpretar = p => {
  const R = LUGAR(p), { ph, pco2: c } = p, calc = bicarbonato(ph, c), b = p.hco3 ?? calc, filas = [], mas = [], cond = [], F = (...f) => filas.push(f);
  if (p.hco3 !== undefined && Math.abs(b - calc) > 5) return { error: `pH, PaCO₂ y HCO₃ no son coherentes: el HCO₃ calculado es ${r(calc)} y escribiste ${r(b)}. Revisa los datos o repite la muestra.` };
  const cA = c > R.c[1], cB = c < R.c[0], bA = b > R.b[1], bB = b < R.b[0], acido = ph < R.ph[0], alcalo = ph > R.ph[1];
  let tipo = "";
  if (acido) tipo = bB && cA ? "mixta-ac" : bB ? "ma" : cA ? "ra" : (R.b0 - b) / R.b0 > (c - R.c0) / R.c0 ? "ma" : "ra";
  else if (alcalo) tipo = bA && cB ? "mixta-al" : bA ? "ml" : cB ? "rl" : (b - R.b0) / R.b0 > (R.c0 - c) / R.c0 ? "ml" : "rl";
  else if (cA && bA) tipo = ph < R.m ? "ra" : "ml"; else if (cB && bB) tipo = ph < R.m ? "ma" : "rl";
  else tipo = bB ? "ma" : bA ? "ml" : cA ? "ra" : cB ? "rl" : "";
  const N = { ma: "Acidosis metabólica", ml: "Alcalosis metabólica", ra: "Acidosis respiratoria", rl: "Alcalosis respiratoria", "mixta-ac": "Acidosis mixta", "mixta-al": "Alcalosis mixta", "": "Sin trastorno evidente" };
  F("Referencia", R.alt ? "Bogotá" : "Nivel del mar", `pH ${rango(R.ph)}, PaCO₂ ${rango(R.c)}, HCO₃ ${rango(R.b)}`);
  F("pH", ph.toFixed(2), acido ? "Acidemia" : alcalo ? "Alcalemia" : tipo ? "En rango: compensación o trastorno mixto" : "En rango");
  F("PaCO₂", r(c) + " mmHg", cA ? "Alta" : cB ? "Baja" : "En rango");
  F("HCO₃", r(b) + " mEq/L", (p.hco3 === undefined ? "Calculado. " : "") + (bA ? "Alto" : bB ? "Bajo" : "En rango"));
  if (Math.abs(b - calc) > 3) F("Coherencia", `HCO₃ calculado ${r(calc)}`, "Difiere del escrito: confirma que sean de la misma muestra");
  /* Compensación */
  const d = c - R.c0;
  if (tipo === "ma" || tipo === "ml") { const e = tipo === "ml" ? R.c0 + 0.7 * (b - R.b0) : R.alt ? R.c0 - 1.2 * (R.b0 - b) : 1.5 * b + 8, t = tipo === "ml" ? 5 : 2;
    const v = c < e - t ? "Alcalosis respiratoria agregada" : c > e + t ? "Acidosis respiratoria agregada" : ""; if (v) mas.push(v);
    F("PaCO₂ esperada", `${r(e - t, 0)} a ${r(e + t, 0)} mmHg`, v || "Compensación adecuada"); }
  if (tipo === "ra" || tipo === "rl") { const x = Math.abs(d) / 10, s = tipo === "ra" ? 1 : -1, ag = R.b0 + s * x * (s > 0 ? 1 : 2), cr = R.b0 + s * x * (s > 0 ? 4 : 4.5);
    const lo = Math.min(ag, cr) - 2, hi = Math.max(ag, cr) + 2, v = b < lo ? "Acidosis metabólica agregada" : b > hi ? "Alcalosis metabólica agregada" : ""; if (v) mas.push(v);
    const cA2 = Math.abs(b - ag) <= 2, cC = Math.abs(b - cr) <= 2;
    F("HCO₃ esperado", `Agudo ${r(ag, 0)}, crónico ${r(cr, 0)} mEq/L`, v || (cA2 && cC ? "Compatible con agudo o crónico" : cA2 ? "Compatible con proceso agudo" : cC ? "Compatible con proceso crónico" : "Entre agudo y crónico: agudización o transición")); }
  /* Anión gap */
  let gap;
  if (p.na !== undefined && p.cl !== undefined) { gap = p.na - p.cl - b + (p.alb === undefined ? 0 : 2.5 * (4 - p.alb));
    F("Anión gap", r(gap) + " mEq/L", (p.alb === undefined ? "Sin corregir por albúmina. " : "Corregido por albúmina. ") + (gap > 12 ? "Elevado (más de 12)" : "No elevado"));
    const met = tipo === "ma" || tipo === "mixta-ac";
    if (met && gap > 12 && b < R.b0) { const q = (gap - 12) / (R.b0 - b), t = q < 0.4 ? "Predomina acidosis hiperclorémica" : q < 0.8 ? "Anión gap elevado más acidosis hiperclorémica" : q <= 2 ? "Acidosis con anión gap elevado pura" : "Alcalosis metabólica agregada, o HCO₃ alto de base";
      F("Delta-delta", r(q, 2), t); if (q < 0.8) mas.push("Componente hiperclorémico"); else if (q > 2) mas.push("Posible alcalosis metabólica agregada"); }
    else if (!met && gap >= 16) { const k = mas.indexOf("Acidosis metabólica agregada"); if (k >= 0) mas[k] = "Acidosis metabólica con anión gap elevado agregada"; else mas.push("Acidosis metabólica con anión gap elevado oculta"); }
  } else if (/ma|mixta-ac/.test(tipo) || !tipo) F("Anión gap", "Falta", "Agrega sodio y cloro para buscar una acidosis oculta");
  if (p.lact !== undefined) F("Lactato", r(p.lact) + " mmol/L", p.lact >= 4 ? "Muy elevado: busca hipoperfusión" : p.lact > 2 ? "Elevado" : "No elevado");
  /* Oxigenación */
  let pafi, hipox = false;
  if (p.po2 !== undefined) { hipox = p.po2 < R.o[0]; F("PaO₂", r(p.po2) + " mmHg", `${p.fio2 === undefined || p.fio2 === 21 ? `Referencia al aire: ${rango(R.o)}. ` : ""}${hipox ? "Baja" : ""}`.trim() || "Con oxígeno suplementario");
    if (p.fio2 !== undefined) { const f = p.fio2 / 100, A = f * (R.pb - 47) - c * (f + (1 - f) / 0.8), aa = A - p.po2;
      if (aa < -10) return { error: `Con FiO₂ de ${p.fio2} % la PaO₂ no puede pasar de ${r(A, 0)} mmHg en ${R.n}. Revisa la FiO₂, la PaO₂ y el lugar.` };
      const med = p.po2 / f; pafi = R.alt ? med * R.pb / 760 : med; F("Diferencia A-a", r(Math.max(aa, 0), 0) + " mmHg", p.fio2 === 21 ? (aa > R.aa(p.edad) ? "Elevada: alteración V/Q, cortocircuito o difusión" : hipox && cA ? "Normal: la hipoxemia se explica por hipoventilación" : "No elevada") : "Sube con la FiO₂: interprétala al aire ambiente");
      F(R.alt ? "PaFi ajustada de Berlín" : "PaFi", r(pafi, 0), pafi <= 100 ? "Rango grave de Berlín" : pafi <= 200 ? "Rango moderado de Berlín" : pafi <= 300 ? "Rango leve de Berlín" : "Mayor de 300");
      if (R.alt) F("PaFi medida", r(med, 0), "Ajuste: PaFi × 560 / 760. En Bogotá una persona sana al aire queda cerca de 235 ajustada: no la uses sola"); } }
  /* Conducta */
  if (tipo === "ma" || tipo === "mixta-ac") cond.push(gap > 12 ? "Busca lactato, cetonas, uremia y tóxicos. Si no se explica, calcula la brecha osmolar." : gap !== undefined ? "Con anión gap normal: diarrea, acidosis tubular renal o exceso de solución salina." : "Pide sodio, cloro y albúmina para el anión gap.");
  if (tipo === "ma") cond.push("Si vas a intubar, conserva la ventilación minuto: subir la PaCO₂ puede causar colapso.");
  if (tipo === "ra" || tipo === "mixta-ac") cond.push("Evalúa el trabajo respiratorio, la consciencia y la necesidad de soporte ventilatorio.");
  if (tipo === "ml" || tipo === "mixta-al") cond.push("Busca vómito, diuréticos e hipopotasemia; el cloro urinario orienta la causa.");
  if (tipo === "rl" || tipo === "mixta-al") cond.push("Busca hipoxemia, TEP, sepsis, dolor, ansiedad, embarazo o salicilatos.");
  if (mas.some(x => /elevado (oculta|agregada)/.test(x))) cond.push("El anión gap elevado indica una acidosis metabólica adicional: pide lactato, cetonas y función renal.");
  if (hipox) cond.push("Trata la hipoxemia y busca su causa.");
  if (!cond.length) cond.push("Correlaciona con la clínica.");
  return { valor: N[tipo], unidad: "", nivel: ph < 7.2 || ph > 7.6 || p.lact >= 4 || pafi <= 150 || c > 80 ? "alto" : tipo || mas.length || hipox ? "medio" : "ok", titulo: mas.length ? "Además: " + mas.join(". ") : /^mixta/.test(tipo) ? "Componente metabólico y respiratorio" : tipo ? "Trastorno único según estos datos" : "Valores en rango", filas, conducta: cond };
};

/* ---------- Mecánica ventilatoria ---------- */
const pbw = p => (p.sexo === "F" ? 45.5 : 50) + 0.91 * (p.talla - 152.4);
const poder = p => 0.098 * p.fr * p.vt / 1000 * (p.modo === "Volumen control" ? p.ppico - (p.pplat - p.peep) / 2 : p.ppico);
const razon = p => p.vt * p.fr * p.pco2 / (pbw(p) * 100 * 37.5);
const presiones = p => p.pplat !== undefined && p.peep !== undefined && p.pplat <= p.peep ? "La presión meseta debe ser mayor que la PEEP." : p.ppico !== undefined && p.pplat !== undefined && p.ppico < p.pplat ? "La presión pico no puede ser menor que la meseta." : p.ppico !== undefined && p.peep !== undefined && p.ppico <= p.peep ? "La presión pico debe ser mayor que la PEEP." : "";
const T = (id, n, sub, tags, campos, opc, extra, calc, lim, refs, x = {}) => CALCS.push({ id, n, sub, sis: ["vent", OTRO[id]].filter(Boolean), tags: "ventilador ventilacion mecanica " + tags, campos, opc, items: [], ...(extra.length ? { extra } : {}), calc: v => { const e = presiones(Object.fromEntries(campos.map(k => [k, v.p[k]]))); return e ? { error: e } : calc(v.p, v.x ?? {}); }, lim, refs, ...x });
const PASIVO = "Solo es válido con el paciente pasivo, sin esfuerzo respiratorio, y con pausa inspiratoria. Si hay auto-PEEP, usa la PEEP total.";

CALCS.push({ id: "gases", destaca: "gota", para: "gota", n: "Lector e intérprete de gases arteriales", sub: "Ácido-base, anión gap, compensación y oxigenación", sis: ["resp", "renal", "vent", "sepsis"], tags: "gasometria gasimetria agv ga acidosis alcalosis winter delta pafi bicarbonato ph pco2 po2 lactato bogota",
  campos: ["lugar", "ph", "pco2", "po2", "fio2", "hco3", "na", "cl", "alb", "lact", "edad"], opc: ["po2", "fio2", "hco3", "na", "cl", "alb", "lact", "edad"], items: [], lector: true, pri: true, calc: v => interpretar(v.p), sig: ["vmpanel", "vmajuste", "berlin", "osm", "cad"],
  lim: "Para sangre arterial. Bogotá usa pH 7,36 a 7,47, PaCO₂ 28 a 38, HCO₃ 18 a 25,6 y presión de 560 mmHg. Las reglas de compensación se derivaron a nivel del mar: en Bogotá se aplican sobre los valores locales, y eso es una extrapolación. No reemplaza la correlación clínica.",
  refs: [BER, BOG, BOGT, ["Gases en adultos jóvenes a 1.605 m, con valores de Bogotá. Rev Colomb Anestesiol 2018;46:222", "https://www.redalyc.org/journal/1951/195159729007/"], BERLIN] });

T("vmpanel", "Panel de ventilación mecánica", "Driving pressure, poder mecánico, distensibilidad y gases en un solo lugar", "todo mecanica pulmonar compliance elastancia resistencia proteccion", ["talla", "sexo", "modo", "vt", "fr", "peep", "pplat", "ppico", "flujo", "pco2", "po2", "fio2", "lugar"], ["modo", "ppico", "flujo", "pco2", "po2", "fio2"], [], p => {
  const w = pbw(p), k = p.vt / w, dp = p.pplat - p.peep, cst = p.vt / dp, mal = [], filas = [], F = (n, v, d, m) => { filas.push([n, v, d]); if (m) mal.push(m); };
  F("Volumen por peso predicho", r(k) + " mL/kg", `Peso predicho ${r(w)} kg. Meta en SDRA: 6 (4 a 8)`, k > 8 && "Baja el volumen corriente a 8 mL/kg o menos; 6 en SDRA.");
  F("Presión meseta", p.pplat + " cmH₂O", "Meta: 30 o menos", p.pplat > 30 && "Baja la presión meseta a 30 cmH₂O o menos.");
  F("Distensibilidad estática", r(cst, 0) + " mL/cmH₂O", cst < 40 ? "Baja" : "No reducida de forma importante");
  if (p.modo && p.ppico !== undefined) { const m = poder(p); F("Poder mecánico", r(m) + " J/min", "Mayor riesgo por encima de 17", m > 17 && "Baja el poder mecánico: reduce volumen, frecuencia o presiones."); } else F("Poder mecánico", "Falta", "Agrega modo y presión pico");
  if (p.modo === "Volumen control" && p.ppico !== undefined && p.flujo !== undefined) { const x = (p.ppico - p.pplat) / (p.flujo / 60); F("Resistencia", r(x, 0) + " cmH₂O/L/s", x > 15 ? "Alta" : "No elevada de forma importante", x > 15 && "Resistencia alta: revisa tubo, secreciones y broncoespasmo."); }
  F("4 × driving pressure + FR", r(4 * dp + p.fr, 0), "Sin límite validado: compara antes y después de un ajuste");
  if (p.pco2 !== undefined) { const v = razon(p); F("Razón ventilatoria", r(v, 2), "Cercana a 1 en pulmón sano", v >= 2 && "Espacio muerto aumentado: busca sobredistensión, TEP o bajo gasto."); }
  if (p.po2 !== undefined && p.fio2 !== undefined) { const R = LUGAR(p), m = p.po2 / (p.fio2 / 100), q = R.alt ? m * R.pb / 760 : m; F(R.alt ? "PaFi ajustada de Berlín" : "PaFi", r(q, 0), (R.alt ? `Medida: ${r(m, 0)}. ` : "") + ( q <= 150 ? "150 o menos" : q <= 300 ? "300 o menos" : "Mayor de 300"), q <= 150 && "PaFi de 150 o menos: optimiza PEEP y valora posición prono si hay SDRA."); }
  if (dp > 15) mal.unshift("Baja la driving pressure: reduce volumen o ajusta la PEEP según la respuesta.");
  return { valor: r(dp), unidad: "cmH₂O de driving pressure", nivel: mal.length ? "alto" : dp >= 14 ? "medio" : "ok", titulo: mal.length ? `${mal.length === 1 ? "Un punto" : mal.length + " puntos"} por corregir` : "Dentro de metas de protección", filas, conducta: mal.length ? mal : ["Repite tras cada ajuste y con los gases de control."] }; },
  PASIVO + " Las filas se completan según los datos que tengas.", [AMATO, ["Serpa Neto. Poder mecánico. Intensive Care Med 2018;44:1914", pm(30291378)], ["Costa. Am J Respir Crit Care Med 2021;204:303", pm(33784486)], ["Sinha. Razón ventilatoria. Am J Respir Crit Care Med 2019;199:333", pm(30211618)], ARMA], { pri: true, sig: ["gases", "vmajuste", "vmpeep", "vmpresion"] });

T("vmvt", "Volumen corriente por peso predicho", "De 4 a 8 mL/kg", "vt pbw ardsnet proteccion", ["talla", "sexo", "vt"], ["vt"], [], p => { const w = pbw(p), k = p.vt && p.vt / w; return { valor: r(6 * w, 0), unidad: "mL a 6 mL/kg", nivel: k > 8 ? "alto" : "info", titulo: k ? `El volumen actual es ${r(k)} mL/kg` : `Peso predicho: ${r(w)} kg`, filas: [["4 mL/kg", r(4 * w, 0) + " mL", "Si la meseta sigue mayor de 30"], ["8 mL/kg", r(8 * w, 0) + " mL", "Límite superior habitual"]], conducta: ["Usa el peso predicho por talla, no el peso real."] }; }, "Fórmula de ARDSNet según talla y sexo.", [ARMA], { tipo: "dosis", sig: ["vminicio", "vmpanel"] });

T("vmdp", "Driving pressure y distensibilidad", "Meseta menos PEEP", "presion de distension delta p compliance elastancia", ["pplat", "peep", "vt"], ["vt"], [], p => { const d = p.pplat - p.peep, c = p.vt && p.vt / d; return { valor: r(d), unidad: "cmH₂O", nivel: d > 15 ? "alto" : d >= 14 ? "medio" : "ok", titulo: d > 15 ? "Elevada (más de 15)" : "15 o menos", filas: [["Presión meseta", p.pplat + " cmH₂O", p.pplat > 30 ? "Mayor de 30: bájala" : "30 o menos"], ...(c ? [["Distensibilidad estática", r(c, 0) + " mL/cmH₂O", c < 40 ? "Baja" : "No reducida de forma importante"], ["Elastancia", r(1000 / c, 0) + " cmH₂O/L", "Inverso de la distensibilidad"]] : [])], conducta: d > 15 ? ["Reduce el volumen corriente.", "Ajusta la PEEP y conserva el nivel que baje la driving pressure."] : ["Repite tras cada cambio de PEEP o volumen."] }; }, PASIVO + " El límite de 15 viene de asociaciones, no de un ensayo que lo use como meta.", [AMATO], { sig: ["vmpoder", "vmpanel", "gases"] });

T("vmpoder", "Poder mecánico", "Energía que recibe el pulmón por minuto", "mechanical power energia julios vili", ["modo", "vt", "fr", "ppico", "pplat", "peep"], ["pplat"], [], p => { if (p.modo === "Volumen control" && p.pplat === undefined) return { error: "En volumen control falta la presión meseta." }; const m = poder(p), dp = p.pplat === undefined ? undefined : p.pplat - p.peep;
  return { valor: r(m), unidad: "J/min", nivel: m > 17 ? "alto" : m > 12 ? "medio" : "ok", titulo: m > 17 ? "Mayor de 17: se asocia con más mortalidad" : "17 o menos", filas: [["Fórmula", p.modo, p.modo === "Volumen control" ? "0,098 × FR × Vt × (pico − driving pressure / 2)" : "0,098 × FR × Vt × (PEEP + presión inspiratoria), igual a la presión pico"], ...(dp === undefined ? [] : [["4 × driving pressure + FR", r(4 * dp + p.fr, 0), "Alternativa simple; sin límite validado"]])], conducta: m > 17 ? ["Reduce primero volumen y driving pressure; luego la frecuencia si la PaCO₂ y el pH lo permiten."] : ["Sigue la tendencia más que un valor aislado."] }; },
  PASIVO + " Son fórmulas simplificadas. En volumen control asumen flujo constante. El límite de 17 es observacional.", [["Gattinoni. Intensive Care Med 2016;42:1567", pm(27620287)], ["Chiumello. Crit Care 2020;24:417", pm(32653011)], ["Becher. Presión control. Intensive Care Med 2019;45:1321", pm(31101961)], ["Serpa Neto. Intensive Care Med 2018;44:1914", pm(30291378)]], { sig: ["vmdp", "vmpanel", "vmajuste"] });

T("vmajuste", "Ajustar el ventilador según los gases", "FR para la PaCO₂ meta y FiO₂ para la PaO₂ meta", "gases hipercapnia frecuencia respiratoria paco2 correccion", ["pco2", "ph", "fr", "vt", "po2", "fio2", "lugar"], ["vt", "po2", "fio2"], [{ id: "mc", n: "PaCO₂ meta", u: "mmHg", min: 15, max: 100 }, { id: "mo", n: "PaO₂ meta, opcional", u: "mmHg", min: 40, max: 150, opc: true }], (p, x) => {
  const f = p.fr * p.pco2 / x.mc, b = bicarbonato(p.ph, p.pco2), ph2 = 6.1 + Math.log10(b / (0.0307 * x.mc)), filas = [["pH esperado", ph2.toFixed(2), "Si el HCO₃ no cambia"]], cond = [], R = LUGAR(p);
  if (p.vt) filas.push(["Ventilación minuto", `${r(p.vt * p.fr / 1000)} a ${r(p.vt * f / 1000)} L/min`, `O volumen de ${r(p.vt * p.pco2 / x.mc, 0)} mL con la misma FR, si respeta 8 mL/kg y meseta de 30`]);
  if (x.mo !== undefined && p.po2 !== undefined && p.fio2 !== undefined) { const n = x.mo * p.fio2 / p.po2; filas.push(["FiO₂ estimada", n > 100 ? "Más de 100 %" : Math.max(Math.ceil(n), 21) + " %", n > 100 ? "La FiO₂ sola no alcanza: ajusta la PEEP" : "Supone que la PaFi no cambia"]); }
  if (f > 35) cond.push("La FR estimada supera 35: vigila auto-PEEP y acepta hipercapnia permisiva si no hay contraindicación."); if (ph2 > R.ph[1]) cond.push("Esa meta produciría alcalemia: elige una PaCO₂ más alta."); if (ph2 < 7.2) cond.push("El pH quedaría por debajo de 7,20.");
  cond.push(`Referencia de PaCO₂ en ${R.n}: ${rango(R.c)} mmHg. En retención crónica, apunta a la PaCO₂ de base.`, "Repite gases a los 20 a 30 minutos.");
  return { valor: r(f, 0), unidad: "rpm de FR estimada", nivel: f > 35 || ph2 > R.ph[1] || ph2 < 7.2 ? "alto" : "info", titulo: `Para PaCO₂ de ${x.mc} mmHg con el mismo volumen`, filas, conducta: cond }; },
  "Es una estimación: supone producción de CO₂ y espacio muerto constantes. Con frecuencias altas el espacio muerto pesa más y la PaCO₂ baja menos.", [BER, ARMA, BOGT], { sig: ["gases", "vmpanel", "vmtiempo"] });

T("vmvr", "Razón ventilatoria", "Espacio muerto a partir de gases y ventilador", "ventilatory ratio vr espacio muerto", ["talla", "sexo", "vt", "fr", "pco2", "lugar"], [], [], p => { const v = razon(p); return { valor: r(v, 2), unidad: "", nivel: v >= 2 ? "alto" : v > 1.3 ? "medio" : "ok", titulo: v >= 2 ? "Ventilación muy ineficiente" : v > 1.3 ? "Ventilación ineficiente" : "Cercana a lo normal", filas: [["Ventilación minuto", r(p.vt * p.fr / 1000) + " L/min", `${r(p.vt * p.fr / pbw(p), 0)} mL/kg/min; referencia 100`]], conducta: v > 1.3 ? ["Busca sobredistensión, TEP, bajo gasto o hipermetabolismo."] : ["Sigue la tendencia."] }; }, "Usa PaCO₂ ideal de 37,5 mmHg, derivada a nivel del mar: en Bogotá, con PaCO₂ basal cercana a 33, el valor normal es algo menor. Los cortes de color son orientativos.", [["Sinha. Br J Anaesth 2009;102:692", pm(19346233)], ["Sinha. Am J Respir Crit Care Med 2019;199:333", pm(30211618)]], { sig: ["gases", "vmajuste"] });

T("vmio", "Índice de oxigenación", "Hipoxemia ajustada por presión media", "oi oxygenation index", ["po2", "fio2"], [], [{ id: "pm", n: "Presión media de vía aérea", u: "cmH₂O", min: 1, max: 60 }], (p, x) => { const o = x.pm * p.fio2 / p.po2; return { valor: r(o), unidad: "", nivel: "info", titulo: "Más alto es peor", filas: [["PaFi", r(p.po2 / (p.fio2 / 100), 0), "No tiene en cuenta la presión aplicada"]], conducta: ["Compáralo con valores previos del mismo paciente."] }; }, "En adultos no hay un corte único aceptado. La PaO₂ menor de la altitud eleva el índice.", [["Definición global de SDRA. Am J Respir Crit Care Med 2024;209:37", pm(37487152)]], { sig: ["berlin", "vmpeep", "gases"] });

T("vmpeep", "Tabla PEEP y FiO₂ de ARDSNet", "PEEP sugerida para la FiO₂ actual", "peep fio2 sdra ards tabla", ["fio2", "peep"], ["peep"], [], p => { const f = Math.min(Math.max(Math.ceil(p.fio2 / 10 - 1e-9) * 10, 30), 100), B = { 30: [5, 5], 40: [5, 8], 50: [8, 10], 60: [10, 10], 70: [10, 14], 80: [14, 14], 90: [14, 18], 100: [18, 24] }[f], A = { 30: [5, 14], 40: [14, 16], 50: [16, 20], 60: [20, 20], 70: [20, 20], 80: [20, 22], 90: [22, 22], 100: [22, 24] }[f], t = ([a, b]) => (a === b ? `${a}` : `${a} a ${b}`), q = p.peep;
  return { valor: t(B), unidad: "cmH₂O, tabla de PEEP baja", nivel: "info", titulo: q === undefined ? `Para FiO₂ de ${f} %` : q < B[0] ? "La PEEP actual está por debajo de la tabla" : q > A[1] ? "La PEEP actual está por encima de ambas tablas" : "La PEEP actual está dentro de las tablas", filas: [["Tabla de PEEP alta", t(A) + " cmH₂O", "La guía ATS 2024 sugiere PEEP más alta en SDRA moderado a grave"]], conducta: ["Meta de ARDSNet: PaO₂ de 55 a 80 mmHg o SpO₂ de 88 a 95 %.", "Vigila presión arterial y driving pressure después de cada cambio.", "Evita maniobras de reclutamiento prolongadas."] }; }, "Solo para SDRA; no para asma ni EPOC. La FiO₂ se aproxima al escalón superior de la tabla.", [ARMA, ATS], { sig: ["vmdp", "gases"] });

T("vmtiempo", "Relación I:E, constante de tiempo y auto-PEEP", "Atrapamiento aéreo", "autopeep peep intrinseca espiratorio asma epoc", ["fr", "peep", "vt", "pplat", "ppico", "flujo"], ["peep", "vt", "pplat", "ppico", "flujo"], [{ id: "ti", n: "Tiempo inspiratorio con pausa", u: "s", min: 0.2, max: 5 }, { id: "pt", n: "PEEP total en pausa espiratoria, opcional", u: "cmH₂O", min: 0, max: 50, opc: true }], (p, x) => { const te = 60 / p.fr - x.ti; if (te <= 0) return { error: "El tiempo inspiratorio es mayor que el ciclo respiratorio." }; if (x.pt !== undefined && p.peep === undefined) return { error: "Para la auto-PEEP escribe también la PEEP programada." }; if (x.pt < p.peep) return { error: "La PEEP total no puede ser menor que la programada." };
  const a = x.pt === undefined ? undefined : x.pt - p.peep, filas = [["Tiempo espiratorio", r(te, 2) + " s", `Ciclo de ${r(60 / p.fr, 2)} s`]]; let falta = false;
  if ([p.vt, p.pplat, p.ppico, p.flujo, p.peep].every(k => k !== undefined)) { const rc = (p.vt / 1000 / (p.pplat - (x.pt ?? p.peep))) * ((p.ppico - p.pplat) / (p.flujo / 60)); if (rc > 0) { falta = te < 3 * rc; filas.push(["Constante de tiempo", r(rc, 2) + " s", `Tres constantes: ${r(3 * rc, 2)} s. ${falta ? "El tiempo espiratorio no alcanza" : "El tiempo espiratorio alcanza"}`]); } }
  if (a !== undefined) filas.push(["Auto-PEEP", r(a) + " cmH₂O", a > 5 ? "Significativa" : a > 0 ? "Presente" : "Ausente"]);
  const mal = falta || a > 5; return { valor: te >= x.ti ? `1:${String(r(te / x.ti)).replace(".", ",")}` : `${String(r(x.ti / te)).replace(".", ",")}:1`, unidad: "I:E", nivel: mal ? "alto" : te < x.ti ? "medio" : "ok", titulo: mal ? "Riesgo de atrapamiento aéreo" : te < x.ti ? "Relación invertida" : "Sin atrapamiento evidente con estos datos", filas, conducta: mal ? ["Baja primero la frecuencia; luego el volumen o el tiempo inspiratorio.", "Trata el broncoespasmo y las secreciones.", "Si hay colapso, desconecta del ventilador y descarta neumotórax a tensión."] : ["Confirma que el flujo espiratorio llegue a cero."] }; }, "La resistencia supone flujo inspiratorio constante; la espiratoria suele ser mayor, así que la constante real puede ser más larga. Presión y flujo solo aplican en volumen control.", [["Fisiología respiratoria estándar; pendiente de tu fuente", ""]], { sig: ["vmpresion", "vmpanel", "gases"] });

T("vmrsbi", "Respiración rápida superficial (Tobin)", "Predicción de destete", "rsbi destete extubacion weaning", [], [], [{ id: "fe", n: "FR espontánea", u: "rpm", min: 4, max: 80 }, { id: "ve", n: "Volumen corriente espontáneo", u: "mL", min: 50, max: 1500 }], (p, x) => { const q = x.fe / (x.ve / 1000); return { valor: r(q, 0), unidad: "rpm/L", nivel: q > 105 ? "alto" : "ok", titulo: q > 105 ? "Mayor de 105: probable falla del destete" : "105 o menos: favorece el destete", conducta: ["Confirma con prueba de respiración espontánea.", "Evalúa tos, secreciones, consciencia y permeabilidad de la vía aérea."] }; }, "Se midió sin soporte ventilatorio: con presión de soporte el índice baja y puede dar falsa tranquilidad.", [["Yang y Tobin. N Engl J Med 1991;324:1445", pm(2023603)]], { sig: ["gases"] });

T("vmesfuerzo", "Esfuerzo respiratorio: P0,1 y Pocc", "Riesgo de lesión autoinducida", "p0.1 pocc drive impulso esfuerzo p-sili asincronia", ["ppico", "peep"], [], [{ id: "po", n: "Caída en oclusión (Pocc), sin signo", u: "cmH₂O", min: 0, max: 60 }, { id: "p1", n: "P0,1 sin signo, opcional", u: "cmH₂O", min: 0, max: 30, opc: true }], (p, x) => { const m = 0.75 * x.po, l = p.ppico - p.peep + 2 / 3 * x.po, alto = m > 10 || l > 15; return { valor: r(m), unidad: "cmH₂O de presión muscular", nivel: alto ? "alto" : "ok", titulo: alto ? "Esfuerzo o distensión excesivos" : "Sin esfuerzo excesivo", filas: [["Driving pressure transpulmonar dinámica", r(l) + " cmH₂O", "Excesiva si es mayor de 15"], ...(x.p1 === undefined ? [] : [["P0,1", r(x.p1) + " cmH₂O", "Más de 3,5 sugiere esfuerzo alto; 1 o menos, esfuerzo bajo"]])], conducta: alto ? ["Trata dolor, fiebre, acidosis, hipoxemia y asincronía.", "Ajusta el soporte y valora sedación."] : ["Repite si cambia el soporte o la sedación."] }; }, "Solo con esfuerzo espontáneo. Son estimaciones a partir de una oclusión breve; el estudio original incluyó 16 pacientes.", [["Bertoni. Crit Care 2019;23:346", pm(31694692)], ["Telias. Am J Respir Crit Care Med 2020;201:1086", pm(32097569)]], { sig: ["gases", "vmpanel"] });

const ESC = { "Pulmón sin lesión": [[6, 8], [14, 18], "5", "Titula a SpO₂", "1:2"], "SDRA": [[4, 8], [20, 35], "Según tabla PEEP y FiO₂", "Inicia en 100 % y baja pronto", "1:1 a 1:2"], "Asma o EPOC": [[6, 8], [8, 12], "0 a 5", "Titula a SpO₂; 88 a 92 % en EPOC", "1:4 o más"], "Acidosis metabólica grave": [[8, 8], [24, 30], "5", "Titula a SpO₂", "Vigila auto-PEEP"] };
T("vminicio", "Parámetros iniciales del ventilador", "Según el escenario clínico", "programar inicio intubacion parametros sdra asma epoc", ["talla", "sexo"], [], [{ id: "e", n: "Escenario", ops: Object.keys(ESC) }], (p, x) => { const w = pbw(p), [v, f, peep, o, ie] = ESC[x.e], k = x.e === "SDRA" ? 6 : v[0]; return { valor: r(k * w, 0), unidad: "mL de volumen inicial", nivel: "info", titulo: `${k} mL/kg de peso predicho (${String(r(w)).replace(".", ",")} kg)`, filas: [["Rango de volumen", v[0] === v[1] ? r(v[0] * w, 0) + " mL" : `${r(v[0] * w, 0)} a ${r(v[1] * w, 0)} mL`, v[0] === v[1] ? "8 mL/kg" : `${v[0]} a ${v[1]} mL/kg`], ["FR", `${f[0]} a ${f[1]} rpm`, "Ajusta con gases"], ["PEEP", peep, "cmH₂O"], ["FiO₂", o, ""], ["I:E", ie, ""]],
  conducta: ["Meseta de 30 cmH₂O o menos y driving pressure de 15 o menos.", ...(x.e === "Asma o EPOC" ? ["Acepta hipercapnia permisiva y vigila auto-PEEP."] : x.e === "Acidosis metabólica grave" ? ["Iguala la ventilación minuto previa a la intubación; si no, el pH cae."] : []), "Gases a los 20 a 30 minutos."] }; }, "Los valores de SDRA siguen ARDSNet. Los de asma, EPOC, acidosis y pulmón sin lesión son práctica habitual y no tienen aquí una fuente individual: contrástalos con tu protocolo.", [ARMA, ATS], { tipo: "dosis", sig: ["gases", "vmajuste", "vmpanel"] });

CALCS.push({ id: "vmpresion", n: "Algoritmo: alarma de presión alta", sub: "Pico, meseta y deterioro del paciente ventilado", sis: ["vent"], tags: "ventilador ventilacion mecanica dope desaturacion neumotorax broncoespasmo alarma", tipo: "algoritmo", campos: [], items: [], nodos: {
  ini: ["¿El paciente está inestable?", "Hipotensión, bradicardia o desaturación grave.", [["Sí", "dope"], ["No", "pausa"]]],
  dope: ["Desconecta y ventila con bolsa y oxígeno al 100 %", "Permite que exhale. Revisa: tubo desplazado, obstrucción, neumotórax, equipo y auto-PEEP.", [["Mejora al desconectar", "auto"], ["No pasa la sonda o cuesta ventilar", "tubo"], ["Ruidos ausentes de un lado", "ntx"], ["Se estabiliza: medir meseta", "pausa"]], "alto"],
  pausa: ["Mide la presión meseta con pausa inspiratoria", "Compara la presión pico con la meseta.", [["Pico alta, meseta normal", "res"], ["Pico y meseta altas", "dis"]]],
  res: ["Problema de resistencia", "Busca mordida o acodamiento del tubo, secreciones, broncoespasmo o filtro obstruido.", [], "medio"],
  dis: ["Problema de distensibilidad", "Busca neumotórax, intubación selectiva, atelectasia, edema, SDRA, auto-PEEP o distensión abdominal. Pide ecografía o radiografía.", [], "alto"],
  auto: ["Probable auto-PEEP o falla del ventilador", "Reinicia con menor frecuencia y más tiempo espiratorio. Revisa el equipo y el circuito.", [], "alto"],
  tubo: ["Obstrucción o desplazamiento del tubo", "Confirma con capnografía, aspira y, si no se corrige, cambia el tubo.", [], "alto"],
  ntx: ["Sospecha neumotórax a tensión o intubación selectiva", "Verifica la profundidad del tubo. Si hay choque, descomprime sin esperar la imagen.", [], "alto"] },
  sig: ["vmtiempo", "vmdp", "gases"], lim: "Síntesis de práctica habitual, sin fuente individual: contrástala con el protocolo de tu servicio.", refs: [["Práctica habitual (regla DOPE); pendiente de tu fuente", ""]] });

if (typeof module !== "undefined") module.exports = { interpretar, leerGases, REFGAS, bicarbonato };
else { window.leerGases = leerGases; window.GASES = { interpretar, REFGAS, bicarbonato }; }
})(typeof module !== "undefined" ? require("./datos.js") : { CALCS });
