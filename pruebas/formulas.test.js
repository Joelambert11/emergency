// node --test pruebas/formulas.test.js
const test = require("node:test"), assert = require("node:assert");
const { CALCS, INFUSIONES, SISTEMAS, evaluar, mlHora, pesoIdeal } = require("../web/datos.js");
const ev = (id, sel = {}, p = {}, x = {}) => evaluar(CALCS.find(c => c.id === id), sel, p, x);
const todos = (id, k) => Object.fromEntries(CALCS.find(c => c.id === id).items.map(i => [i.id, k(i)]));
const cerca = (a, b, t = 0.05) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test("mínimos y máximos de los scores", () => {
  for (const [id, max] of [["heart", 10], ["wells", 12.5], ["perc", 8], ["curb", 5], ["qsofa", 3], ["alvarado", 10]]) {
    assert.equal(ev(id, todos(id, () => 0)).res.valor, 0, id);
    assert.equal(ev(id, todos(id, i => i.ops.length - 1)).res.valor, max, id);
  }
  assert.equal(ev("glasgow", todos("glasgow", () => 0)).res.valor, 15);
  assert.equal(ev("glasgow", todos("glasgow", i => i.ops.length - 2)).res.valor, 3);
  assert.equal(ev("glasgow", { o: 0, v: 5, m: 0 }).res.valor, "O4 VNV M6");
});
test("cortes", () => {
  const h = todos("heart", () => 0);
  assert.equal(ev("heart", { ...h, h: 2, e: 1 }).res.nivel, "ok");
  assert.equal(ev("heart", { ...h, h: 2, e: 2 }).res.nivel, "medio");
  assert.equal(ev("heart", { ...h, h: 2, e: 2, t: 2, r: 1 }).res.nivel, "alto");
  const w = todos("wells", () => 0);
  assert.match(ev("wells", { ...w, tvp: 1, ca: 1 }).res.titulo, /poco probable/);
  assert.match(ev("wells", { ...w, tvp: 1, fc: 1 }).res.titulo, /^TEP probable/);
});
test("autocompletado en los bordes", () => {
  assert.equal(ev("wells", {}, { fc: "100" }).idx.fc, 0); assert.equal(ev("wells", {}, { fc: "101" }).idx.fc, 1);
  assert.equal(ev("perc", {}, { fc: "100" }).idx.fc, 1); assert.equal(ev("perc", {}, { spo2: "95" }).idx.sat, 0);
  assert.equal(ev("perc", {}, { edad: "49" }).idx.ed, 0); assert.equal(ev("perc", {}, { edad: "50" }).idx.ed, 1);
  assert.equal(ev("curb", {}, { bun: "19" }).idx.u, 0); assert.equal(ev("curb", {}, { bun: "20" }).idx.u, 1);
  assert.equal(ev("curb", {}, { tas: "120", tad: "60" }).idx.b, 1); assert.equal(ev("curb", {}, { tas: "120" }).idx.b, undefined);
  assert.equal(ev("curb", {}, { tas: "85" }).idx.b, 1); assert.equal(ev("qsofa", {}, { tas: "100" }).idx.tas, 1);
  assert.equal(ev("heart", {}, { edad: "45" }).idx.a, 1); assert.equal(ev("heart", {}, { edad: "65" }).idx.a, 2);
});
test("no calcula con datos faltantes, imposibles o pediátricos", () => {
  assert.equal(ev("heart", { h: 0 }).res, null);
  assert.equal(ev("crcl", {}, { edad: "17", peso: "60", creat: "1", sexo: "F" }).res, null);
  assert.equal(ev("choque", {}, { fc: "90", tas: "80", tad: "90" }).res, null);
  assert.equal(ev("crcl", {}, { edad: "60", peso: "70", creat: "0", sexo: "M" }).res, null);
});
test("fórmulas", () => {
  assert.equal(ev("crcl", {}, { edad: "60", peso: "72", creat: "1", sexo: "M" }).res.valor, 80);
  assert.equal(ev("crcl", {}, { edad: "60", peso: "72", creat: "1,0", sexo: "F" }).res.valor, 68);
  assert.equal(ev("gap", {}, { na: "140", cl: "100", hco3: "20", alb: "2" }).res.valor, 25);
  const c = ev("choque", {}, { fc: "120", tas: "90", tad: "60" }).res; assert.equal(c.valor, 1.33); assert.equal(c.filas[0][1], "70 mmHg");
});
test("intubación e infusiones", () => {
  cerca(pesoIdeal({ sexo: "M", talla: 175, peso: 100 }), 70.57); cerca(pesoIdeal({ sexo: "F", talla: 160, peso: 45 }), 45);
  const p = { sexo: "M", talla: "175", peso: "100" }, x = { etomidato: 2, ketamina: 50, propofol: 10, rocuronio: 10 };
  const f = ev("rsi", {}, p, { ...x, ok: true }).res.filas;
  assert.deepEqual(f.map(a => a[1]), ["30 mg", "71 a 141 mg", "106 a 176 mg", "85 mg", "150 mg"]);
  assert.match(f[0][2], /15 mL/); assert.match(f[4][2], /Falta la concentración/);
  assert.doesNotMatch(ev("rsi", {}, p, x).res.filas[0][2], /15 mL/);
  // Norepinefrina 0,1 mcg/kg/min, 70 kg, 4 mg en 250 mL (16 mcg/mL) = 26,25 mL/h
  cerca(mlHora(INFUSIONES[0], 0.1, 70, 4, 250), 26.25, 1e-9);
  // Nitroglicerina 10 mcg/min, 50 mg en 250 mL = 3 mL/h; vasopresina 0,03 U/min, 20 U en 100 mL = 9 mL/h
  cerca(mlHora(INFUSIONES[4], 10, undefined, 50, 250), 3, 1e-9); cerca(mlHora(INFUSIONES[5], 0.03, undefined, 20, 100), 9, 1e-9);
  assert.equal(ev("infusion", {}, {}, { droga: 5, dosis: 0.03, masa: 20, vol: 100 }).res.valor, 9);
  assert.equal(ev("infusion", {}, {}, { droga: 0, dosis: 0.1, masa: 4, vol: 250 }).res, null);
});
test("integridad del contenido", () => {
  for (const c of CALCS) { assert.ok(c.lim && c.refs.length && c.sis.every(s => SISTEMAS.some(x => x[0] === s)), c.id);
    for (const n of Object.values(c.nodos ?? {})) for (const o of n[2]) assert.ok(c.nodos[o[1]]); }
});

const { reporteDe, analizar, mayusculas, minusculas, enMayuscula } = require("../web/reportes.js"), rep = t => reporteDe(t, false).texto;
test("reportador: tabla de laboratorio con rangos e identificación", () => {
  const r = reporteDe(`Paciente: Persona Ficticia\nDocumento: 123\nFecha de toma: 29/12/2026 14:05\nExamen\tResultado\tUnidades\tValores de referencia
HEMOGRAMA\nLeucocitos\t14.500\t/mm3\t4.500 - 11.000\tH\nHemoglobina (Hb)\t9,5\tg/dL\t12 - 16\tL\nPlaquetas 150 10^3/uL 150-450\nNeutrófilos % 82
Creatinina en suero: 1.2 mg/dL (0.6 - 1.1)\nPotasio 5.9 mEq/L 3.5-5.1 *\nTroponina I ultrasensible 12 ng/L < 14\nTroponina I ultrasensible 48 ng/L < 14\nVIH 1 y 2: No reactivo`, false);
  assert.equal(r.texto, `Paraclínicos (29/12/2026 14:05):\nHemograma: Leucocitos 14.500 /mm3 (alto), Hemoglobina 9,5 g/dL (bajo), Plaquetas 150 10^3/uL, Neutrófilos 82%.
Función renal y electrolitos: Creatinina 1.2 mg/dL, Potasio 5.9 mEq/L*.\nCardíacos: Troponina I ultrasensible 12 ng/L, Troponina I ultrasensible 48 ng/L.\nInfección e inflamación: VIH No reactivo.`);
  assert.deepEqual(r.omitidas.length, 3);
});
test("reportador: texto corrido, vertical, gases y orina", () => {
  assert.equal(rep("Hb 9,5, Leu 14500, plt 150 mil, Cr 1.2, K 4.1"), "Paraclínicos:\nHemograma: Hemoglobina 9,5, Leucocitos 14500, Plaquetas 150 mil.\nFunción renal y electrolitos: Creatinina 1.2, Potasio 4.1.");
  assert.equal(rep("Hemoglobina\n9.5\ng/dL\n12.0 - 16.0\nHematocrito\n30\n%"), "Paraclínicos:\nHemograma: Hemoglobina 9.5 g/dL, Hematocrito 30%.");
  assert.equal(rep("Gases arteriales\npH 7.30\npCO2 50 mmHg\npO2 80 mmHg\nHCO3 20 mEq/L\nBE -5\nFiO2 40 %"), "Paraclínicos:\nGases arteriales: pH 7.30, pCO₂ 50 mmHg, pO₂ 80 mmHg, HCO₃ 20 mEq/L, Base exceso -5, FiO₂ 40%, PaFi calculada 200.");
  assert.match(rep("Gases venosos\npH 7.30\npO2 40\nFiO2 0.4"), /^Paraclínicos:\nGases venosos: pH 7.30, pO₂ 40, FiO₂ 0.4\.$/);
  assert.equal(rep("Uroanálisis\nColor: amarillo\nDensidad 1.015\npH 6.0\nGlucosa negativo\nNitritos POSITIVO Negativo\nLeucocitos 5-10 x campo\nGlucosa 110 mg/dL"),
    "Paraclínicos:\nUroanálisis: Color amarillo, Densidad 1.015, pH 6.0, Glucosa negativo, Nitritos positivo, Leucocitos 5-10 por campo, Glucosa 110 mg/dL.");
});
test("reportador: lo dudoso queda como venía, nunca se interpreta", () => {
  for (const l of ["Hemoglobina 12-16 g/dL 9.5", "Creatinina en orina 80 mg/dL", "Potasio hemolizado 6.8", "Neutrófilos 80 % 8.5 10^3/uL", "Sodio 12/12/2026", "TP control 11.2", "Cáncer 5", "Hemoglobina 9.5 8.1"]) assert.equal(rep(l), l);
  assert.equal(rep("Hb - 9.5"), "Paraclínicos:\nHemograma: Hemoglobina 9.5.");
});
test("reportador: imágenes conservan el texto", () => {
  const t = "RADIOGRAFÍA DE TÓRAX\nHistoria clínica: dolor torácico\nSilueta cardíaca normal.\nCa pulmonar conocido.\nCONCLUSIÓN: Consolidación basal derecha de 12 mm.";
  assert.equal(rep(t), t.replace("RADIOGRAFÍA DE TÓRAX", "Radiografía de tórax"));
  assert.equal(rep("TAC DE TÓRAX: NÓDULO DE 8 MM EN LID, 35 UH. FRACTURA DE L4.\nBI-RADS 2. SIN TEP."), "TAC de tórax: Nódulo de 8 mm en LID, 35 UH. Fractura de L4.\nBI-RADS 2. Sin TEP.");
  assert.match(rep("VDRL NO REACTIVO"), /VDRL no reactivo/);
  assert.equal(reporteDe("Nódulo de 5 mm", true).texto, "NÓDULO DE 5 MM");
  assert.equal(mayusculas("5 µg/mL"), "5 µG/ML");
  assert.equal(reporteDe("Dímero D 500 ng/mL FEU", true).texto, "PARACLÍNICOS:\nCOAGULACIÓN: DÍMERO D 500 ng/mL FEU.");
});
test("reportador: separa por fechas", () => {
  assert.equal(rep("28/12/2026 08:00\nHb 10\n29/12/2026 08:00\nHb 8"), "Paraclínicos (28/12/2026 08:00):\nHemograma: Hemoglobina 10.\n\nParaclínicos (29/12/2026 08:00):\nHemograma: Hemoglobina 8.");
});

test("QTc: valores de la página de torsades y elección de fórmula", () => {
  const q = (qt, fc, sexo = "F", basal) => ev("qtc", {}, { fc, sexo }, { qt, basal }).res, a = q("440", "100");
  assert.equal(a.valor, 522); assert.equal(a.nivel, "alto"); assert.deepEqual(a.filas.slice(1, 5).map(f => f[1]), ["568 ms", "522 ms", "502 ms", "510 ms"]);
  assert.match(q("400", "75").unidad, /Bazett/); assert.match(q("400", "90").unidad, /Fridericia/);
  assert.equal(q("600", "40").nivel, "alto"); // Bazett daría 490
  assert.equal(q("455", "60", "M").nivel, "medio"); assert.equal(q("455", "60", "F").nivel, "ok");
  assert.equal(q("440", "60", "F", "370").nivel, "alto"); assert.equal(ev("qtc", {}, { fc: "80", sexo: "M" }, {}).res, null);
  assert.equal(ev("qtc", {}, { fc: "80", sexo: "M" }, { qt: "0,4" }).res, null);
});
test("magnesio en torsades", () => {
  const m = x => ev("magnesio", {}, {}, x);
  assert.equal(m({}).res.valor, "2 g"); assert.match(m({ amp: "20" }).res.filas[0][1], /10 mL/);
  assert.equal(m({ inf: "1,5", g: "10", ml: "500" }).res.filas[2][1], "75 mL/h"); assert.match(m({ inf: "1,5" }).res.filas[2][2], /25 mg\/min/);
  assert.equal(m({ inf: "5" }).res.nivel, "alto"); assert.equal(m({ mg: "3" }).res, null);
  assert.equal(m({ mg: "3", um: "mg/dL" }).res.valor, "2 g"); assert.equal(m({ mg: "3", um: "mmol/L" }).res.valor, "Suspender"); assert.equal(m({ mg: "8,6", um: "mg/dL" }).res.valor, "Suspender");
});

test("notas: pasar a minúscula conserva encabezados, siglas y unidades", () => {
  assert.equal(minusculas("EXAMEN FÍSICO\nPACIENTE CON TA 120/80 MMHG, SPO2 92%, DOLOR EN L4. GLASGOW 15/15. SE ADMINISTRA DIPIRONA 2 G IV. TAC DE CRÁNEO NORMAL."),
    "EXAMEN FÍSICO\nPaciente con TA 120/80 mmHg, SpO2 92%, dolor en L4. Glasgow 15/15. Se administra dipirona 2 g IV. TAC de cráneo normal.");
  const mixto = "NOTA:\nPaciente estable, SIN dolor."; assert.equal(minusculas(mixto), mixto); assert.equal(enMayuscula(mixto), false);
});

const { PATOLOGIAS, tituloCompleto, coincide } = require("../web/siglas.js");
test("notas: título con nombre y sigla", () => {
  const T = { "TEP": "Tromboembolismo pulmonar (TEP)", "tep": "Tromboembolismo pulmonar (TEP)", "Manejo de TEP": "Manejo de tromboembolismo pulmonar (TEP)", "tromboembolismo pulmonar masivo": "tromboembolismo pulmonar (TEP) masivo",
    "TEP: tromboembolismo pulmonar": "TEP: tromboembolismo pulmonar", "Infarto agudo de miocardio con elevación del ST": "Infarto agudo de miocardio con elevación del ST (IAMCEST)", "TEP y TVP": "Tromboembolismo pulmonar (TEP) y trombosis venosa profunda (TVP)",
    "PLAN DE MANEJO TEP": "PLAN DE MANEJO TROMBOEMBOLISMO PULMONAR (TEP)", "Sutura en sala de reanimación": "Sutura en sala de reanimación", "Estepa y cadera": "Estepa y cadera", "": "" };
  for (const [a, b] of Object.entries(T)) { assert.equal(tituloCompleto(a), b); assert.equal(tituloCompleto(b), b); }
  for (const [s, n] of PATOLOGIAS) { assert.equal(tituloCompleto(s), `${n} (${s})`); assert.equal(tituloCompleto(n), `${n} (${s})`); assert.equal(tituloCompleto(`${n} (${s})`), `${n} (${s})`); }
});
test("notas: el buscador entiende sigla y nombre", () => {
  for (const q of ["TEP", "tep", "tromboembolismo pulmonar", "Tromboembolía", "embolia pulmonar", "manejo tep"]) assert.ok(coincide("Manejo de TEP", q), q);
  assert.ok(coincide("Tromboembolismo pulmonar", "TEP")); assert.ok(coincide("Fibrilación auricular", "fa")); assert.ok(!coincide("Estepa", "tep")); assert.ok(!coincide("Familia", "fa")); assert.ok(!coincide("Asma", "tep"));
});
