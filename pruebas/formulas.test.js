// node --test pruebas/formulas.test.js
const test = require("node:test"), assert = require("node:assert");
const { CALCS, SISTEMAS, evaluar, pesoIdeal } = require("../web/datos.js");
require("../web/farmacologia.js"); // agrega los goteos a CALCS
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
  assert.deepEqual(f.map(a => a[1]), ["30 mg", "71 a 141 mg", "106 a 176 mg", "7 a 21 mg", "85 mg", "150 mg"]);
  assert.match(f[0][2], /15 mL/); assert.match(f[5][2], /Falta la concentración/);
  assert.doesNotMatch(ev("rsi", {}, p, x).res.filas[0][2], /15 mL/);
  const g = (id, x, p = {}) => ev("g-" + id, {}, p, x).res, kg = { peso: "70" };
  // Norepinefrina 0,1 mcg/kg/min, 70 kg, 4 mg en 250 mL (16 mcg/mL) = 26,25 mL/h
  assert.equal(g("norepinefrina", { dosis: "0,1", masa: 4, vol: 250 }, kg).valor, 26.3); cerca(g("norepinefrina", { ml: "26,25", masa: 4, vol: 250 }, kg).valor, 0.1, 1e-9);
  // Nitroglicerina 10 mcg/min, 50 mg en 250 mL = 3 mL/h; vasopresina 0,03 U/min, 20 U en 100 mL = 9 mL/h
  assert.equal(g("nitroglicerina", { dosis: 10, masa: 50, vol: 250 }).valor, 3); assert.equal(g("vasopresina", { dosis: 0.03, masa: 20, vol: 100 }).valor, 9);
  // Propofol 20 mcg/kg/min, 70 kg, 10 mg/mL = 8,4 mL/h; milrinona 0,5 con 200 mcg/mL = 10,5 (tabla de la etiqueta); labetalol 2 mg/min a 1 mg/mL = 120; insulina 0,1 U/kg/h a 1 U/mL = 7; fentanilo 100 mcg/h a 10 mcg/mL = 10
  assert.equal(g("propofol", { dosis: 20, masa: 1000, vol: 100 }, kg).valor, 8.4); assert.equal(g("milrinona", { dosis: 0.5, masa: 20, vol: 100 }, kg).valor, 10.5); assert.equal(g("labetalol", { dosis: 2, masa: 200, vol: 200 }).valor, 120); assert.equal(g("insulina", { dosis: 0.1, masa: 100, vol: 100 }, kg).valor, 7); assert.equal(g("fentanilo", { dosis: 100, masa: 1000, vol: 100 }).valor, 10); assert.equal(g("dexmedetomidina", { dosis: 0.4, masa: 400, vol: 100 }, kg).valor, 7); assert.equal(g("heparina", { dosis: 18, masa: 25000, vol: 250 }, kg).valor, 12.6); assert.equal(g("amiodarona", { dosis: 1, masa: 450, vol: 250 }).valor, 33.3);
  assert.equal(g("norepinefrina", { dosis: 1.2, masa: 4, vol: 250 }, kg).nivel, "alto"); assert.equal(g("norepinefrina", { dosis: 0.01, masa: 4, vol: 250 }, kg).nivel, "medio");
  assert.equal(ev("g-norepinefrina", {}, {}, { dosis: 0.1, masa: 4, vol: 250 }).res, null); assert.deepEqual(ev("g-vasopresina", {}, {}, { masa: 20, vol: 100 }).falta, ["Dosis o velocidad"]);
  // Todos los goteos: ida y vuelta, y la mezcla de partida es la concentración de ASHP
  const F = require("../web/farmacologia.js"), ASHP = { norepinefrina: 0.016, vasopresina: 0.2, epinefrina: 0.02, fenilefrina: 0.08, dobutamina: 2, dopamina: 1.6, milrinona: 0.2, nitroglicerina: 0.2, nitroprusiato: 0.2, labetalol: 1, nicardipino: 0.1, esmolol: 10, diltiazem: 1, amiodarona: 1.8, propofol: 10, dexmedetomidina: 4, midazolam: 1, fentanilo: 10, ketamina: 2, insulina: 1, insulinaalta: 16, heparina: 100, octreotido: 5 };
  for (const d of F.GOTEOS) { cerca(d.masa / d.vol, d.propia ? 0.2 : ASHP[d.id], 1e-9); for (const p of d.pasos) { assert.ok(p >= d.min && p <= d.max, d.id); cerca(F.aDosis(d, F.aMl(d, p, 83, d.masa, d.vol), 83, d.masa, d.vol) / p, 1, 1e-9); } }
});
test("antídotos por peso y con tope", () => {
  const { ANTIDOTOS, GRUPOS_ANT } = require("../web/farmacologia.js"), v = (id, kg, inr) => ANTIDOTOS.find(c => c.id === id).d(kg, inr).map(f => f[1]);
  for (const c of ANTIDOTOS) { assert.ok(GRUPOS_ANT.includes(c.g) && c.refs.length && c.notas.length, c.id);  for (const kg of [undefined, 40, 70, 130]) for (const inr of [undefined, 1, 1.5, 3, 5, 9]) for (const f of c.d(kg, inr)) assert.ok(f.length === 3 && f.every(x => x && !/NaN|undefined/.test(x)), c.id + f); }
  assert.equal(v("warfarina", 70, 2)[1], "1750 U"); assert.equal(v("warfarina", 70, 4)[1], "2450 U"); assert.equal(v("warfarina", 70, 6)[1], "2450 U"); assert.equal(v("warfarina", 70, 6.1)[1], "3500 U"); assert.equal(v("warfarina", 130, 8)[1], "5000 U"); assert.equal(v("warfarina", 130, 3)[1], "2500 U");
  assert.deepEqual(v("paracetamol", 70), ["10500 mg", "3500 mg", "7000 mg"]); assert.deepEqual(v("paracetamol", 130), ["15000 mg", "5000 mg", "10000 mg"]);
  assert.equal(v("anestesicos", 60)[0], "90 mL"); assert.equal(v("anestesicos", 90)[0], "100 mL"); assert.equal(v("anestesicos", 70)[1], "17.5 mL/min"); assert.equal(v("hipertermia", 70)[0], "175 mg"); assert.equal(v("alcoholes", 70)[0], "1050 mg"); assert.equal(v("digoxina", 70)[0], "0.7 frascos"); assert.equal(v("dabigatran", 100)[1], "4000 U"); assert.equal(v("opioides")[0], "0.2 a 2 mg IV, IM o IO");
});
test("notas que se llenan", () => {
  const { NOTAS_PROC, espacios, llenar } = require("../web/plantillas.js"), { PROCS } = require("../web/procedimientos.js");
  assert.deepEqual(NOTAS_PROC.map(n => n.id), PROCS.map(p => "np-" + p.id));
  assert.deepEqual(espacios("a {Peso} b {Lado: derecho/izquierdo} {Peso}"), [{ n: "Peso", ops: null }, { n: "Lado", ops: ["derecho", "izquierdo"] }]);
  assert.equal(llenar("{Peso} kg, lado {Lado: derecho/izquierdo}", { Peso: "70 $& <b>" }), "70 $& <b> kg, lado ___"); assert.deepEqual(espacios("sin espacios, {a\nb} {}"), []);
  for (const n of NOTAS_PROC) { assert.ok(espacios(n.c).length > 5, n.id); assert.doesNotMatch(llenar(n.c, {}), /[{}]/, n.id); }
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
Electrolitos: Sodio: 143, Cloro: 113, Potasio: 3.9
Prueba treponémica: No reactivo
Lactato: 0.8
TP: 14.4 (control 11.1), INR: 1.3, TPT: 31.6 (control 30.6)
Etanol: Menor a 10
Prueba de embarazo: Negativa
Gases: Arterial, pH: 7.402, PO2: 68.3, PCO2: 32.2, HCO3: 19.6, PaO2/FiO2: 325, SatO2/FiO2: 346 (FiO2 21%)`);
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
  assert.equal(rep(dia + "Hemograma: Leucocitos: 7.960, N 54.8% (4.300)\nElectrolitos: Potasio: 3.9\nPotasio 5.1 mEq/L"), dia + "Hemograma: Leucocitos: 7.960, N 54.8% (4.300)\nElectrolitos: Potasio: 3.9\nElectrolitos: Potasio: 5.1");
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
  assert.equal(rep(dia + "RX DE TORAX: CONSOLIDACION BASAL.\nHb 8\nEKG: RITMO SINUSAL."), dia + "Hemograma: Hb 8\n\nOTROS ESTUDIOS\n" + dia + "Electrocardiograma: Ritmo sinusal.\n\nIMAGEN\n" + dia + "Radiografía de tórax: Consolidación basal.");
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
test("modo paro: sigue el algoritmo AHA 2025", () => {
  const { Paro: P } = require("../web/paro.js"), M = 60000, t0 = new Date(2026, 11, 30, 14, 5).getTime(), en = (m, k, x) => [t0 + m * M, k, ...(x === undefined ? [] : [x])], g = (ev, m) => P.guia(P.leer(ev), t0 + m * M).map(x => x[1]);
  let ev = [en(0, "ini")]; assert.deepEqual(g(ev, 0.5), ["RCP y monitor"]);
  // No desfibrilable: adrenalina apenas se pueda, luego cada 3 a 5 min
  const no = [...ev, en(1, "rit", "aesp")]; assert.deepEqual(g(no, 1), ["Adrenalina 1 mg"]);
  const no2 = [...no, en(1.5, "adr")]; assert.deepEqual(g(no2, 2), ["RCP de calidad"]); assert.deepEqual(g(no2, 3.1), ["Revisa el ritmo"]);
  const no3 = [...no2, en(3.1, "rit", "asis")]; assert.deepEqual(g(no3, 4), ["RCP de calidad"]); assert.equal(P.guia(P.leer(no3), t0 + 4.6 * M)[0][0], "pronto"); assert.equal(P.guia(P.leer([...no3, en(5, "rit", "asis")]), t0 + 6.6 * M)[0][0], "ya");
  // Desfibrilable: descarga; adrenalina tras la 2.ª; antiarrítmico tras la 3.ª y segunda dosis tras la 5.ª
  ev = [en(0, "ini"), en(1, "rit", "fv")]; assert.deepEqual(g(ev, 1), ["Descarga"]);
  ev.push(en(1.1, "des", 200)); assert.deepEqual(g(ev, 2), ["RCP de calidad"]); assert.deepEqual(g(ev, 2.9), ["Prepara la revisión"]); assert.deepEqual(g(ev, 3.2), ["Revisa el ritmo"]);
  ev.push(en(3.2, "rit", "fv"), en(3.3, "des", 200)); assert.deepEqual(g(ev, 3.4), ["Adrenalina 1 mg"]);
  ev.push(en(3.5, "adr"), en(5.4, "rit", "fv"), en(5.5, "des", 0)); assert.deepEqual(g(ev, 5.6), ["Amiodarona 300 mg o lidocaína"]);
  ev.push(en(5.7, "ami", 300), en(7.6, "rit", "tv"), en(7.7, "des", 200), en(7.8, "adr"), en(9.8, "rit", "fv"), en(9.9, "des", 200)); assert.deepEqual(g(ev, 10), ["Amiodarona 150 mg"]); assert.equal(P.leer(ev).n, 5);
  ev.push(en(10, "ami", 150), en(10.5, "cau", "hipox"), en(10.6, "cau", "tep"), en(10.7, "cau", "tep"), en(12, "rce")); let s = P.leer(ev); assert.equal(s.fase, "rce"); assert.equal(s.rcp, 720); assert.deepEqual(s.causas, ["hipox"]); assert.deepEqual(P.avisos(s, t0 + 60 * M), []);
  ev.push(en(20, "rep"), en(22, "rce"), en(30, "pos", "ecg"), en(31, "fin", "rce")); s = P.leer(ev); assert.equal(s.rcp, 840);
  const r = P.resumen(ev); for (const x of ["Fecha: 30/12/2026", "Inicio: 14:05. Fin: 14:36", "Tiempo de RCP: 14 min 0 s", "Ritmo inicial: FV", "Descargas: 5", "Adrenalina: 2 mg en 2 dosis", "Amiodarona: 450 mg", "revisadas: hipoxia", "Desenlace: recuperó la circulación a las 14:27", "Descarga 3: ___ J", "- ECG de 12 derivaciones"]) assert.ok(r.includes(x), x + "\n" + r); assert.doesNotMatch(r, /undefined|NaN|null|false/);
  // Avisos: 15 s antes, al cumplir 2 min (se repite cada 20 s) y adrenalina a los 3 y 5 min; nada con descarga pendiente
  const a = (e, m) => P.avisos(P.leer(e), t0 + m * M).map(x => x[1]); assert.deepEqual(a(no2, 2), []); assert.deepEqual(a(no2, 2.8), ["pronto"]); assert.deepEqual(a(no2, 3.1), ["ritmo"]); assert.deepEqual(a(no2, 4.6), ["ritmo", "adrenalina"]); assert.deepEqual(a([en(0, "ini"), en(0.1, "rit", "fv")], 5), []);
  assert.equal(new Set([3, 3.4].map(m => P.avisos(P.leer(no2), t0 + m * M)[0][0])).size, 2);
});

test("cada herramienta dice para qué sirve y en quién", () => {
  const { USOS } = require("../web/usos.js"); require("../web/scores.js");
  for (const c of CALCS) assert.equal(USOS[c.id]?.filter(x => x.length > 6).length, 2, c.id);
});
test("reportador: no salen granulocitos inmaduros, NRBC ni rangos sueltos", () => {
  const { reporteDe } = require("../web/reportes.js"), f = t => reporteDe("29/12/2026\n" + t, false).texto.replace("> 29/12/2026:\n", "");
  for (const j of [": 0.8", " 0.8 %", "\t0.0\t10^3/uL\t0-1", "\n0.8\n%"]) assert.equal(f(`HB 13.2 g/dL\nIMG (GRANULOCITOS IN${j}\nNRBC (eritrocitos NU${j}\nBUN 18 mg/dL\nRango de Referencia: 6-20`), "Hemograma: Hb 13.2\nBUN: 18", j);
  assert.equal(f("BUN: 18\nRango de Referencia:\n6-20\nIgG: 900\nValor de referencia: 700 - 1600"), "BUN: 18\nIgG: 900");
});
test("reportador: nombres repetidos y encabezados se omiten; los comentarios de la muestra no", () => {
  const { reporteDe } = require("../web/reportes.js"), h = x => `PACIENTE FICTICIO DE PRUEBA\nNombre Examen\tResultado\tUnidades\tV.Ref/P.Corte\nMUESTRA HEMOLIZADA\n${x}\n`;
  const o = reporteDe("29/12/2026\n" + h("SODIO 138 mmol/L") + h("BUN 18 mg/dL") + "DOCTOR: NOMBRE FICTICIO | Medicina de Urgencias\nReg. Médico: 1234567", false);
  assert.deepEqual([...new Set(o.dudas)], ["MUESTRA HEMOLIZADA"]); assert.equal(o.texto, "> 29/12/2026:\nBUN: 18\nElectrolitos: Sodio: 138");
});
test("reportador: P embarazo EIA sale como Prueba de embarazo, en femenino", () => {
  const { reporteDe } = require("../web/reportes.js"), f = t => reporteDe("29/12/2026\n" + t, false).texto.split("\n")[1];
  assert.equal(f("P EMBARAZO. EIA\tNEGATIVO"), "Prueba de embarazo: Negativa"); assert.equal(f("P embarazo. EIA: Positivo"), "Prueba de embarazo: Positiva"); assert.equal(f("P EMBARAZO. EIA INDETERMINADO"), "Prueba de embarazo: Indeterminada");
});
test("reportador: nombres que SAHI corta a 20 letras", () => {
  const { reporteDe } = require("../web/reportes.js"), f = t => reporteDe("29/12/2026\nSODIO 138\n" + t, false).texto.split("\n").slice(1).filter(l => l !== "Electrolitos: Sodio: 138").join("\n");
  for (const x of ["Nitrogeno ureico (BU: 18", "NITROGENO UREICO (BU\t18\tmg/dL", "NITROGENO UREICO (BU\n18\nmg/dL", "** NITROGENO UREICO (BU\n>Resultado: 18\n>Unidades: mg/dL"]) assert.equal(f(x), "BUN: 18", x);
  for (const x of ["PCT (plaquetocrito): 0.2", "PCT (PLAQUETOCRITO 0.2", "PCT (PLAQUETOCRITO)\t0.2\t%", "** PCT (PLAQUETOCRITO)\n>Resultado: 0.2\n>Unidades: %"]) assert.equal(f(x), "", x);
  assert.equal(f("COLESTEROL DE ALTA D 40"), "Perfil lipídico: HDL: 40"); assert.equal(f("PROCALCITONINA 0.5"), "Procalcitonina: 0.5");
});
test("reportador: un reporte anterior con Ionograma sale como Electrolitos", () => {
  const { reporteDe } = require("../web/reportes.js"), f = t => reporteDe("> 29/12/2026:\n" + t, false).texto;
  for (const n of ["Ionograma", "Electrolitos"]) assert.equal(f(`BUN: 18, Crt: 1.1\n${n}: Sodio: 137, Cloro: 103, Potasio: 4.2`), "> 29/12/2026:\nBUN: 18, Crt: 1.1\nElectrolitos: Sodio: 137, Cloro: 103, Potasio: 4.2");
});

test("reportador: Sistema AGFA no va en las imágenes", () => {
  const { reporteDe } = require("../web/reportes.js"), f = t => reporteDe("29/12/2026\n" + t, false), fin = "Tomografía axial computada de tórax: Sin derrame pleural. Conclusión: Normal.";
  for (const t of ["TAC DE TORAX\nSistema AGFA\nSin derrame pleural.\nOPINION: Normal.", "TAC DE TORAX - SISTEMA AGFA\nSin derrame pleural. Sistema AGFA.\nOPINION: Normal.", "Sistema: AGFA\nTAC DE TORAX\nEstudio leído en sistema AGFA. Sin derrame pleural sistema AGFA.\nOPINION: Normal.\nSISTEMA AGFA"]) {
    const r = f(t); assert.equal(r.texto.split("\n").pop(), fin); assert.deepEqual(r.dudas, []); assert.ok(r.omitidas.includes("Sistema AGFA")); }
  assert.match(f("TAC DE TORAX\nSistema nervioso central normal.").texto, /Sistema nervioso central normal/);
});

test("reportador: Fecha de reporte y Especialidad no salen en las imágenes", () => {
  const { reporteDe, sinIdentidad } = require("../web/reportes.js"), cab = "Fecha de reporte:\t2026/12/30\nEspecialidad:\tRadiologia E Imagenes Diagnosticas\n", h = "HALLAZGOS:\nSin derrame pleural.\nCONCLUSION: Normal.\n", fin = "Tomografía axial computada de tórax: Sin derrame pleural. Conclusión: Normal.";
  for (const t of [cab + "TAC DE TORAX\n" + h, "TAC DE TORAX\n" + cab + h, "TAC DE TORAX\n" + h + cab, "TAC DE TORAX\nHALLAZGOS:\nSin derrame pleural.\n" + cab + "CONCLUSION: Normal.", "TAC DE TORAX\nFecha de reporte: | 2026/12/30, Especialidad: | Radiologia E Imagenes Diagnosticas\n" + h]) {
    const r = reporteDe(t, false); assert.equal(r.texto, "IMAGEN\n> 30/12/2026:\n" + fin); assert.deepEqual(r.dudas, []); assert.match(r.avisos[0], /fecha del reporte/); assert.equal(reporteDe(sinIdentidad(t), false).texto, r.texto); }
  assert.equal(reporteDe("TAC DE TORAX\nFecha: 29/12/2026\n" + cab + h, false).texto, "IMAGEN\n> 29/12/2026:\n" + fin); // manda la del estudio
  assert.equal(reporteDe(cab + "RADIOGRAFIA DE TORAX\nSin derrame.\n" + cab.replace("12/30", "12/28") + "TAC DE CRANEO\nNormal.", false).texto, "IMAGEN\n> 28/12/2026:\nTomografía axial computada de cráneo: Normal.\n\n> 30/12/2026:\nRadiografía de tórax: Sin derrame.");
});

test("reportador: formato del 30/12/2026", () => {
  const { reporteDe } = require("../web/reportes.js"), f = t => reporteDe("29/12/2026\n" + t, false), u = t => f(t).texto.split("\n").pop(), b = (n, v, x = "") => `** ${n}\n>Resultado: ${v}\n>Unidades: ${x}\n>Valores de Ref.: \n-----\n`;
  assert.equal(u("Estudio: HEMATOLOGIA\n" + b("HCM", "33.20", "pg") + b("HEMATOCRITO", "48.00", "%") + b("NEUTROFILOS", "5.6", "10^3/uL") + b("NEUTROFILOS %", "54.80", "%")), "Hemograma: N 54.8% (5.600), HCM 33.2, HTO 48.0");
  assert.equal(u("Estudio: ORINAS\n" + b("DENSIDAD", "1015.000") + b("PH", "6.00")), "Parcial de orina: Densidad: 1015, pH: 6.0");
  assert.equal(u("Estudio: ORINAS\n" + b("DENSIDAD", "1.020")), "Parcial de orina: Densidad: 1020");
  assert.equal(u("Estudio: ORINAS\n" + b("HEMATIES", "10", "XC") + b("BACTERIAS", "ESCASAS")), "Sedimento urinario: Hematíes: 10 por campo, Bacterias: Escasas");
  const r = f("Estudio: DROGAS DE ABUSO\n" + ["COCAINA (COC)", "MARIHUANA (THC)", "MORFINA (MOP)", "ANFETAMINAS (AMP)", "MDMA", "BENZODIAZEPINAS (BZO)", "ANTIDEPRESIVOS TRICICLICOS (TCA)", "BARBITURICOS (BAR)", "FENTANILO (FYL)"].map(d => b(d, "NO DETECTABLE")).join(""));
  assert.match(r.texto, /abuso: Amfetamina \(AMP\): No detectable, Morfina \(MOP\).*, Cocaína \(COC\): No detectable, Marihuana \(THC\): No detectable, Fentanilo/); assert.doesNotMatch(r.texto, /Fenciclidina/); assert.match(r.avisos.join(), /no venía Fenciclidina/);
  assert.doesNotMatch(f("Sodio 131\n" + b("RI", "SIN LECTURA") + b("LACTATO", "SIN LECTURA")).texto, /lectura/i);
  for (const [a, x] of [["RX TORAX", "Radiografía de tórax"], ["ECO DE ABDOMEN SUPERIOR", "Ecografía de abdomen superior"], ["TAC DE CRANEO SIMPLE", "Tomografía axial computada de cráneo simple"], ["TOMOGRAFIA DE CUELLO", "Tomografía de cuello"]]) assert.equal(u(a + "\nSIGNO DE MURPHY NEGATIVO.\nCONCLUSION:\n"), x + ": Signo de Murphy negativo.");
});

test("reportador: sin dato no sale, perfil hepático tras la glicemia y gases al final", () => {
  const { reporteDe } = require("../web/reportes.js"), b = (n, v) => `** ${n}\n>Resultado: ${v}\n>Unidades: \n>Valores de Ref.: \n-----\n`;
  const r = reporteDe("Nota 1  Fecha: 30/12/2026\nEstudio: GASES ARTERIALES\n" + b("PH", "7.30") + b("PO2", "63.5") + b("%SO2C", "90.7") + b("FIO2", "28.0") + "Estudio: QUIMICA\n" + b("LIPASA", "1240") + b("AMILASA", "80") + b("ALT", "96") + b("AST", "118") + b("BILIRRUBINA TOTAL", "2.4") + b("FERRITINA", "300") + b("LDH", "200") + b("GLICEMIA", "70") + b("LACTATO", "2.0") + b("TROPONINA", "NO DISPONIBLE") + b("SODIO", "NO REPORTADO") + b("POTASIO", "4.1") + "Estudio: ORINAS\n" + b("DENSIDAD", "1.030"), false);
  assert.equal(r.texto, "> 30/12/2026:\nElectrolitos: Potasio: 4.1\nGlicemia: 70\nPerfil hepático: AST: 118, ALT: 96, Bilirrubina total: 2.4, Amilasa: 80, Lipasa: 1240\nPerfil de hierro: Ferritina: 300\nLDH: 200\nLactato: 2.0\nParcial de orina: Densidad: 1030\nGases: Arterial, pH: 7.30, PO2: 63.5, PaO2/FiO2: 227, SatO2/FiO2: 324 (FiO2 28%)");
  assert.ok(r.omitidas.includes("TROPONINA: NO DISPONIBLE"));
});
{
const { PANELES, calcularPanel } = require("../web/paneles.js"), D = require("../web/datos.js"), leer = (t, a, b) => { if (t === undefined || t === "") return undefined; const n = Number(String(t).replace(",", ".")); return n >= a && n <= b ? n : null; };
const test = require("node:test"), assert = require("node:assert");
test("cálculo rápido de gases: igual a la vista completa y resultado a resultado", () => {
  const pac = { fio2: "50", po2: "40", pco2: "22", hco3: "5,5", na: "141", cl: "116", fr: "16" }, x = { sao2: "90", svo2: "80", pvo2: "42", pvco2: "44", hb: "12", gc: "5", pm: "12" }, g = D.CALCS.find(c => c.id === "gases");
  const par = { safi: "SaO₂/FiO₂", pafi: "PaO₂/FiO₂", pao: "PAO₂ alveolar", aa: "Gradiente alvéolo-arterial", oi: "Índice de oxigenación", cao: "Contenido arterial (CaO₂)", cvo: "Contenido venoso (CvO₂)", dav: "Diferencia arteriovenosa de O₂", ext: "Extracción de O₂", do2: "Entrega de O₂ (DO₂)", vo2: "Consumo de O₂ (VO₂)", dco: "Diferencia venoarterial de CO₂", raz: "ΔPCO₂ / diferencia a-v de O₂", gap: "Anión gap", delta: "Delta-delta", frid: "FR estimada" };
  for (const lugar of ["Bogotá", "Nivel del mar"]) { const p = { ...pac, lugar }, z = calcularPanel("gases", p, x, leer), f = D.evaluar(g, {}, p, x).res.filas;
    for (const k in par) assert.equal(z.res[k].v, parseFloat(f.find(q => q[0] === par[k])[1]), `${lugar} ${k}`); assert.equal(z.res.winter.v, 16); }
  const b = calcularPanel("gases", pac, x, leer); assert.equal(b.res.esp.v, 13); assert.ok(b.avisos.some(t => /no concuerdan/.test(t)));
  const uno = calcularPanel("gases", { po2: "60", fio2: "21" }, {}, leer); assert.equal(uno.res.pafi.v, 286); assert.equal(uno.res.gap.v, undefined);
  assert.equal(calcularPanel("gases", { ...pac, alb: "2" }, {}, leer).res.gapc.v, 24.5); assert.equal(calcularPanel("gases", { ph: "7,2", pco2: "20" }, {}, leer).d.calc, true);
  assert.deepEqual(calcularPanel("gases", { na: "14" }, {}, leer).mal.map(m => m.k), ["na"]);
});
test("cálculo rápido de ventilación: igual a la vista completa", () => {
  const pac = { talla: "170", sexo: "M", modo: "Volumen control", vt: "400", fr: "20", peep: "10", pplat: "25", ppico: "35", flujo: "60", pco2: "40", po2: "80", fio2: "50" }, f = D.evaluar(D.CALCS.find(c => c.id === "vmpanel"), {}, pac, {}).res, z = calcularPanel("vmpanel", pac, { ti: "1", pt: "" }, leer).res, de = n => parseFloat(f.filas.find(q => q[0] === n)[1]);
  assert.equal(z.dp.v, f.valor); for (const [k, n] of [["vtkg", "Volumen por peso predicho"], ["cest", "Distensibilidad estática"], ["poder", "Poder mecánico"], ["res", "Resistencia"], ["cuatro", "4 × driving pressure + FR"], ["vr", "Razón ventilatoria"]]) assert.equal(z[k].v, de(n), k);
  assert.equal(z.te.v, 2); const pc = { ...pac, modo: "Presión control" }; assert.equal(calcularPanel("vmpanel", pc, {}, leer).res.poder.v, parseFloat(D.evaluar(D.CALCS.find(c => c.id === "vmpanel"), {}, pc, {}).res.filas.find(q => q[0] === "Poder mecánico")[1]));
  const s = calcularPanel("vmpanel", { ...pac, modo: "" }, { pt: "14" }, leer); assert.equal(s.res.poder.v, undefined); assert.match(s.res.poder.t, /modo/); assert.equal(s.res.dp.v, 11); assert.equal(s.res.auto.v, 4);
});
test("cálculo rápido: identificadores únicos y todos con nota", () => { for (const p of Object.values(PANELES)) { const q = p.sec.flatMap(s => s[1]); assert.equal(new Set(q.map(x => x.id)).size, q.length); assert.ok(q.every(x => x.nota)); } });
test("cálculo rápido de gases: fórmulas agregadas", () => {
  const z = calcularPanel("gases", { fio2: "50", po2: "80", pco2: "30", hco3: "14", ph: "7,29", na: "140", cl: "100", alb: "3", lact: "6", fr: "25" }, { sao2: "95", svo2: "65", pvo2: "38", hb: "12", pm: "12", lact0: "8", kk: "4", et: "20", mo: "60" }, leer).res, v = k => z[k].v;
  assert.equal(v("eb"), -11.2); assert.equal(v("hpo"), 30.5); assert.equal(v("gapk"), 30); assert.equal(v("enc"), 2); assert.equal(v("eal"), 3); assert.equal(v("ino"), -16.2); // -11,2 - 2 - 3
  assert.equal(v("acl"), 25); assert.equal(v("etg"), 10); assert.equal(v("vd"), 33); assert.equal(v("rox"), 7.6); assert.equal(v("osi"), 6.3); assert.equal(v("fim"), 38); assert.equal(v("aA"), 0.36);
  const pao = 0.5 * 513 - 30 * (0.5 + 0.5 / 0.8), cc = 16.08 + 0.003 * pao, ca = 16.08 * 0.95 + 0.24, cv = 16.08 * 0.65 + 0.114; assert.equal(v("qs"), Math.round((cc - ca) / (cc - cv) * 100));
  const e = calcularPanel("gases", { pco2: "60", hco3: "33", ph: "7,36" }, {}, leer).res; assert.equal(e.hag.v, 24.7); assert.equal(e.hcr.v, 32.8); assert.match(e.hcr.t, /coincide con un proceso crónico/);
  for (const k of ["esp", "winter", "delta", "phm", "esal"]) assert.equal(e[k].v, undefined, k); // no aplican en una acidosis respiratoria crónica
  assert.equal(calcularPanel("gases", { pco2: "40", hco3: "35", ph: "7,56" }, {}, leer).res.esal.v, 42);
  assert.equal(PANELES.gases.sec.flatMap(s => s[1]).length, D.CALCS.find(c => c.id === "gases").cuenta); assert.ok(!D.CALCS.find(c => c.id === "gases").sig.includes("ecohemo"));
});
test("reporte de gases: un párrafo con datos, trastorno y cálculos", () => {
  const f = (p, x = {}) => PANELES.gases.reporte(calcularPanel("gases", p, x, leer)), t = f({ fio2: "50", po2: "60", pco2: "25", hco3: "12", ph: "7,30", na: "138", cl: "100", alb: "3", fr: "24" }, { sao2: "90", kk: "4", meta: "30", mo: "70" });
  assert.match(t, /^Gases arteriales y datos relacionados \(Bogotá\): pH 7,30\. PaCO2 25 mmHg\./); assert.match(t, /Trastorno principal: acidosis metabólica\. Cálculos: /); assert.match(t, /PaO2\/FiO2 120, ajustada a Bogotá 88\./); assert.match(t, /FR estimada para PaCO2 de 30 mmHg: 20 rpm/); assert.match(t, /FiO2 estimada para PaO2 de 70 mmHg: 58 %/);
  assert.doesNotMatch(t, /[₀-₉⁺⁻\n]|undefined|NaN|\d\.\d/); assert.equal(f({}), ""); assert.match(f({ ph: "7,25", pco2: "60" }), /HCO3 calculado 26 mEq\/L/);
});
test("reporte de ventilación: un párrafo con parámetros y cálculos", () => {
  const z = calcularPanel("vmpanel", { talla: "170", sexo: "M", modo: "Volumen control", vt: "400", fr: "20", peep: "10", pplat: "25", ppico: "35", flujo: "60", pco2: "40", po2: "80", fio2: "50" }, { ti: "1", meta: "35" }, leer), t = PANELES.vmpanel.reporte(z);
  assert.match(t, /^Parámetros actuales de ventilación mecánica: Modo volumen control\. Volumen corriente 400 mL\. FR 20 rpm\. PEEP programada 10 cmH2O\. FiO2 50 %\./); assert.match(t, /Cálculos: Driving pressure 15 cmH2O\. Poder mecánico 21,6 J\/min\./); assert.match(t, /Relación I:E de 1:2\./); assert.ok(!/\n|₂|\.\.|undefined|Talla/.test(t));
  assert.equal(PANELES.vmpanel.reporte(calcularPanel("vmpanel", {}, {}, leer)), ""); assert.ok(!/Cálculos/.test(PANELES.vmpanel.reporte(calcularPanel("vmpanel", { peep: "8" }, {}, leer))));
});
test("ventilación: fórmulas agregadas", () => {
  const pac = { talla: "170", sexo: "M", modo: "Volumen control", vt: "400", fr: "20", peep: "10", pplat: "28", ppico: "40", flujo: "60", ph: "7,2", pco2: "60", po2: "80", fio2: "50" }, z = calcularPanel("vmpanel", pac, { ti: "1", sao2: "94", pm: "15", et: "45", meta: "45", mo: "65" }, leer), v = k => z.res[k].v;
  assert.equal(v("vtdp"), 333); assert.equal(v("podn"), 0.37); /* 0,098 × 20 × 0,4 × (40 − 9) = 24,3 J/min entre 66 kg */ assert.equal(v("ppres"), 12); assert.equal(v("elas"), 45); assert.equal(v("tie"), 0.4); assert.match(z.res.tie.t, /0.6 s/);
  assert.equal(v("frx"), 33); assert.equal(v("vmkg"), 121); assert.equal(v("pfp"), 160); assert.equal(v("safi"), 188); assert.equal(v("osi"), 8); assert.equal(v("etg"), 15); assert.equal(v("vd"), 25); assert.equal(v("vtm"), 533); assert.equal(z.res.vtm.nivel, "alto"); assert.equal(v("vph"), 7.32); assert.equal(v("fim"), 41);
  assert.equal(calcularPanel("vmpanel", { ...pac, pplat: "20" }, {}, leer).res.vtdp.v, undefined); assert.equal(calcularPanel("vmpanel", { ...pac, peep: "3" }, {}, leer).res.pfp.v, undefined); assert.ok(!/₂|₃|undefined|NaN/.test(PANELES.vmpanel.reporte(z)));
  const ev = (id, p, x) => D.evaluar(D.CALCS.find(c => c.id === id), {}, p, x).res;
  assert.equal(ev("vmri", {}, { pa: "15", pb: "5", vi: "400", ve: "800", pl: "21" }).valor, 0.6); assert.equal(ev("vmri", {}, { pa: "15", pb: "5", vi: "400", ve: "600", pl: "21" }).valor, 0); // 400 mL medidos − 250 previstos = 150
  const E = "E (cerca de 625 L)"; assert.equal(ev("vmcil", { vt: "500", fr: "20", fio2: "100" }, { c: E, psi: "2000" }).valor, 50); assert.equal(ev("vmcil", {}, { c: "D (cerca de 350 L)", psi: "2000", fl: "15" }).valor, 19); // ejemplo publicado: 19,2 min
  assert.equal(ev("vmfuga", {}, { vi: "450", ve: "360" }).nivel, "alto"); assert.equal(ev("vmfuga", {}, { vi: "450", ve: "340" }).nivel, "ok");
});
test("notas: la contraseña inicial no está escrita en el código", () => { const s = require("node:fs").readFileSync(require("node:path").join(__dirname, "../web/app.js"), "utf8"); assert.match(s, /CLAVE0 = \{ s: "[^"]+", h: "[0-9a-f]{64}"/); });
}
