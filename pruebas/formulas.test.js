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

test("reportador: solo reporta lo escrito", () => {
  const { reporteLabs, reporteImagen, reporteCompleto, ESTUDIOS, LABS } = require("../web/reportes.js"), rx = ESTUDIOS[0];
  assert.equal(reporteCompleto({ lab: { hb: " " }, img: { rxt: { c: {} } } }), "");
  assert.equal(reporteLabs({ hb: "13,2", plq: "150.000", hto: "40", vih: "no reactivo", dd: "500 ng/mL" }, "2026-12-29T14:05"),
    "Paraclínicos (29/12/2026 14:05):\nHemograma: Hemoglobina 13,2 g/dL, Hematocrito 40%, Plaquetas 150.000 /mm³.\nCoagulación: Dímero D 500 ng/mL.\nInfección e inflamación: VIH no reactivo.");
  assert.match(reporteLabs({ po2: "80", fio2: "40" }), /PaFi 200/);
  assert.doesNotMatch(reporteLabs({ po2: "80", fio2: "0,4" }), /PaFi/);
  assert.equal(reporteImagen(rx, { c: { 3: "Derrame derecho." }, l: "reporte oficial", dx: "Derrame pleural" }), "Radiografía de tórax, reporte oficial:\nPleura: Derrame derecho.\nConclusión: Derrame pleural.");
  const ids = LABS.flatMap(g => g[1].map(x => x[0])); assert.equal(new Set(ids).size, ids.length);
});
