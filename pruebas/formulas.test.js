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
const bloque = (n, v, u = "", ref = "") => `** ${n}\n>Resultado: ${v}\n>Unidades: ${u}\n>Valores de Ref.: ${ref}\n-----\n`, dia = "> 28/12/2026:\n", D28 = "Nota 1  Fecha: 28/12/2026\n";
test("reportador: SAHI con el formato de Joe", () => {
  const r = reporteDe(`Nota 1  Fecha: 19/11/2026\nPaciente: Persona Ficticia\nFecha Validacion: 2026-11-20\nEstudio: HEMATOLOGIA\n` + bloque("RECUENTO DE BLANCOS", "7.96", "10^3/uL", "4.5 - 11") + bloque("NEUTROFILOS", "4.3") + bloque("NEUTROFILOS %", "54.8", "%") + bloque("EOSINOFILOS", "0.0", "10^3/uL") + bloque("EOSINOFILOS %", "0.3", "%") + bloque("HEMOGLOBINA", "16.6", "g/dL") + bloque("MCHC", "34") + bloque("RECUENTO DE PLAQUETAS", "345", "10^3/uL") + bloque("PCT", "0.3", "%")
    + "Estudio: QUIMICA\n" + bloque("CREATININA EN SUERO U OTROS FLUIDOS", "0.97", "mg/dL") + bloque("NITROGENO UREICO (BUN)", "14") + bloque("TROPONINA I", "<1.3") + bloque("TROPONINA I", "480") + bloque("POTASIO", "3.9") + bloque("SODIO", "143") + bloque("CLORO", "113") + bloque("ETANOL", "<10")
    + "Estudio: COAGULACION\n" + bloque("TIEMPO DE PROTROMBINA", "14.4") + bloque("CONTROL DIA PT", "11.1") + bloque("INR", "1.3") + bloque("TIEMPO DE TROMBOPLASTINA", "31.6") + bloque("CONTROL DIA PTT", "30.6")
    + "Estudio: GASES ARTERIALES\n" + bloque("PH ARTERIAL", "7.402") + bloque("PCO2 ARTERIAL", "32.2") + bloque("PO2 ARTERIAL", "68.3") + bloque("HCO3 STD", "21") + bloque("HCO3 (C)", "19.6") + bloque("BE(ECF) ARTERIAL", "-5") + bloque("%SO2C ARTERIAL", "72.7") + bloque("FIO2 ARTERIAL", "21") + bloque("LACTATO", "0.8")
    + "Estudio: INMUNOLOGIA\n" + bloque("PRUEBA DE EMBARAZO", "NEGATIVO") + bloque("PRUEBA TREPONEMICA", "NO REACTIVO"), false);
  assert.equal(r.texto, `> 19/11/2026:
Hemograma: Leucocitos: 7.960, N 54.8% (4.300), E 0.3% (0), Hb 16.6, PLQ 345.000
BUN: 14, Crt: 0.97
Troponina: < 1.3
Troponina: 480
Ionograma: Sodio: 143, Cloro: 113, Potasio: 3.9
Lactato: 0.8
TP: 14.4 (control 11.1), INR: 1.3, TPT: 31.6 (control 30.6)
Etanol: Menor a 10
Prueba de embarazo: Negativa
Gases: Arterial, pH: 7.402, PO2: 68.3, PCO2: 32.2, HCO3: 19.6, PaO2/FiO2: 325, SatO2/FiO2: 346 (FiO2 21%)
Prueba treponémica: No reactivo`);
  assert.ok(["MCHC: 34", "PCT: 0.3", "BE(ECF) ARTERIAL: -5"].every(x => r.omitidas.includes(x))); assert.equal(rep(r.texto), r.texto);
});
test("reportador: leucocitos y plaquetas en células, venga como venga", () => {
  for (const v of ["Leucocitos 14.500 /mm3", "Leucocitos 14500", "Leucocitos 14.5 10^3/uL", "Leucocitos 14,5", "RECUENTO DE BLANCOS\t14.5\tx10^3/uL\t4.5-11\tH"]) assert.equal(rep(dia + v), dia + "Hemograma: Leucocitos: 14.500", v);
  for (const v of ["Plaquetas 150 mil", "Plaquetas 150.000", "plt 150 10^3/uL", "Plaquetas 150000 /mm3"]) assert.equal(rep(dia + v), dia + "Hemograma: PLQ 150.000", v);
  assert.equal(reporteDe(dia + "Leucocitos 150", false).avisos.length, 1);
  assert.match(rep("Leucocitos 14.5\nN 88\nL 8"), /N 88%, L 8%/);
});
test("reportador: fechas, repetidos y adicionar", () => {
  assert.equal(rep("29/12/2026 08:00\nHb 8\n28/12/2026 08:00\nHb 10"), dia + "Hemograma: Hb 10\n\n> 29/12/2026:\nHemograma: Hb 8");
  assert.match(reporteDe("Fecha Validacion: 2026-12-28\nHb 10", false).avisos[0], /validación/);
  assert.equal(rep(dia + "Hemograma: Leucocitos: 7.960, N 54.8% (4.300)\nIonograma: Potasio: 3.9\nPotasio 5.1 mEq/L"), dia + "Hemograma: Leucocitos: 7.960, N 54.8% (4.300)\nIonograma: Potasio: 3.9\nIonograma: Potasio: 5.1");
});
test("reportador: líquidos y orina nunca se confunden con sangre", () => {
  const t = rep(D28 + "Estudio: CITOQUIMICO DE LIQUIDO CEFALORRAQUIDEO\n" + bloque("GLUCOSA", "40") + bloque("LEUCOCITOS", "500", "/mm3") + "Estudio: ELECTROLITOS EN ORINA\n" + bloque("SODIO", "40") + "Estudio: ORINAS\n" + bloque("CREATININA", "80") + "Estudio: QUIMICA\n" + bloque("GLUCOSA", "110"));
  assert.equal(t, dia + "Glicemia: 110\nCreatinina en orina: 80\nLCR: Glucosa: 40, Leucocitos: 500\nOrina aislada: Sodio: 40");
});
test("reportador: cualquier examen, aunque no esté en la lista", () => {
  assert.equal(rep(dia + "HLA B27 negativo\nFerritina 300 ng/mL 10-200\nAnti-Ro 12 U/mL\nCA 19-9 37 U/mL\nCreatinina en orina 80 mg/dL\nANA 1:160"), dia + "Perfil de hierro: Ferritina: 300\nHLA B27: Negativo\nAnti-Ro: 12\nCA 19-9: 37\nCreatinina en orina: 80\nANA: 1:160");
  assert.equal(rep(D28 + bloque("FACTOR VIII", "85", "%") + bloque("17 OH PROGESTERONA", "1.2", "ng/mL")), dia + "Factor VIII: 85\n17 OH progesterona: 1.2");
  assert.match(rep(D28 + "MICROBIOLOGIA\n** UROCULTIVO\n>Resultado:\nMicroorganismo   ESCHERICHIA COLI\nAMPICILINA   >=32   Resistente\n>Unidades:\n"), /Urocultivo: Microorganismo: Escherichia coli\. Antibiograma: Ampicilina >=32 resistente/);
});
test("reportador: gases sin inventar relaciones", () => {
  assert.equal(rep(dia + "Gases venosos\npH 7.30\npO2 40\nFiO2 0.4"), dia + "Gases: Venoso, pH: 7.30, PO2: 40 (FiO2 40%)");
  const r = reporteDe(dia + "pH 7.30\npO2 60\nFiO2 40", false); assert.doesNotMatch(r.texto, /PaO2/); assert.equal(r.avisos.length, 1);
});
test("reportador: imágenes en su sección, sin técnica ni firma", () => {
  assert.equal(rep("TOMOGRAFIA DE CRANEO SIMPLE\nFecha: 19/12/2026\nInformación clínica: cefalea.\nTécnica: cortes axiales.\nHALLAZGOS:\nNo hay hemorragia.\nLínea media centrada\nCONCLUSIÓN: Estudio normal.\nJuan Perez\nMédico radiólogo\nRM 123456"), "IMAGEN\n> 19/12/2026:\nTomografía de cráneo simple: No hay hemorragia. Línea media centrada. Conclusión: Estudio normal.");
  assert.equal(rep(dia + "RX DE TORAX: CONSOLIDACION BASAL.\nHb 8\nEKG: RITMO SINUSAL."), dia + "Hemograma: Hb 8\n\nOTROS ESTUDIOS\n" + dia + "EKG: Ritmo sinusal.\n\nIMAGEN\n" + dia + "RX de tórax: Consolidacion basal.");
  assert.equal(rep("NÓDULO DE 8 MM EN LID, 35 UH. SIN TEP."), "Nódulo de 8 mm en LID, 35 UH. Sin TEP."); assert.equal(reporteDe("Nódulo de 5 mm", true).texto, "NÓDULO DE 5 MM");
});
test("reportador: lo que sigue a la firma no entra en la imagen", () => {
  const r = reporteDe(dia + "TAC DE CRANEO: NORMAL.\nDr. Juan Perez\nMuestra hemolizada", false); assert.match(r.texto, /Normal\.$/); assert.deepEqual(r.dudas, ["Muestra hemolizada"]);
});
test("reportador: lo dudoso queda como venía o se avisa", () => {
  assert.match(rep(dia + "Hb 9\nHemoglobina 12-16 g/dL 9.5"), /Hemoglobina 12-16 g\/dL 9\.5/);
  assert.deepEqual(reporteDe(dia + "Hb 9\nMuestra hemolizada", false).dudas, ["Muestra hemolizada"]);
  assert.match(reporteDe(dia + "Creatinina 100 µmol/L", false).avisos[0], /µmol/);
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
