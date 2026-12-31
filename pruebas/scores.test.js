// node --test pruebas/scores.test.js
const test = require("node:test"), assert = require("node:assert");
const D = require("../web/datos.js"), { CITAS } = require("../web/scores.js"), { interpretar, leerGases } = require("../web/gases.js"); require("../web/paraclinica.js"); require("../web/farmacologia.js");
const { CALCS, SISTEMAS, CAMPOS, LISTAS, evaluar } = D, C = id => CALCS.find(c => c.id === id);
const ev = (id, sel = {}, p = {}, x = {}) => evaluar(C(id), sel, p, x);
const cerca = (a, b, t = 0.05) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);
const NM = "Nivel del mar", gas = p => evaluar(C("gases"), {}, Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])), {}).res;
const ext = (id, op, p) => { const c = C(id), s = {}; for (const i of c.items) s[i.id] = i.ops.map((o, k) => [Number(o[0]) || 0, k]).sort((a, b) => op * (b[0] - a[0]))[0][1]; return ev(id, s, p).res?.valor; };

test("catálogo íntegro", () => {
  assert.equal(new Set(CALCS.map(c => c.id)).size, CALCS.length);
  for (const c of CALCS) { assert.ok(c.lim && c.refs.length, c.id); for (const s of c.sis) assert.ok(SISTEMAS.some(x => x[0] === s), c.id);
    for (const k of c.campos) assert.ok(k === "sexo" || CAMPOS[k] || LISTAS[k], c.id + k); for (const id of c.sig ?? []) assert.ok(C(id), c.id + " → " + id); }
  assert.ok(CITAS.every(x => CALCS.some(c => c.refs.some(r => r[0] === x.t && r[1].includes("pubmed")))), "cita sin PMID");
});
test("puntajes mínimo y máximo publicados", () => {
  for (const [id, min, max] of [["twist", 0, 7], ["tash", 0, 28], ["abc", 0, 4], ["stone", 0, 13], ["rotterdam", 1, 6], ["denver", 0, 14], ["siari", 0, 11], ["alt70", 0, 7], ["ots", -15, 100], ["burch", 0, 140], ["timi", 0, 7], ["timist", 0, 14], ["chads", 0, 9], ["hasbled", 0, 9], ["csrs", -3, 11], ["tisdale", 0, 21], ["wellstvp", -2, 9], ["geneva", 0, 22], ["spesi", 0, 6], ["decaf", 0, 6], ["macocha", 0, 12], ["sofa", 0, 24], ["news2", 0, 20], ["mews", 0, 14], ["lrinec", 0, 13], ["mascc", 0, 26], ["isth", 0, 8], ["t4", 0, 8], ["plasmic", 0, 7], ["rts", 0, 12], ["abc", 0, 4], ["nihss", 0, 42], ["ich", 0, 6], ["abcd2", 0, 7], ["four", 0, 16], ["gbs", 0, 23], ["rockall", 0, 11], ["aims65", 0, 5], ["oakland", 0, 35], ["bisap", 0, 5], ["ranson", 0, 11], ["child", 5, 15], ["air", 0, 12], ["ciwa", 0, 67], ["cows", 0, 48], ["bishop", 0, 13], ["puqe", 3, 15], ["esas", 0, 90], ["painad", 0, 10], ["bova", 0, 7], ["edacs", -8, 38], ["grace", 1, 372]]) {
    assert.equal(ext(id, -1), min, id + " mínimo"); assert.equal(ext(id, 1), max, id + " máximo"); }
});
test("todas las combinaciones dan un resultado completo", () => {
  let semilla = 7; const az = n => (semilla = (semilla * 48271) % 2147483647) % n;
  for (const c of CALCS.filter(c => c.items.length)) for (let k = 0; k < 300; k++) { const s = Object.fromEntries(c.items.map(i => [i.id, az(i.ops.length)])), p = { edad: String(18 + az(80)), sexo: az(2) ? "F" : "M", tas: "120" }, { res, error } = evaluar(c, s, p, {});
    if (!res) { assert.ok(error.length || c.req, c.id); continue; } assert.ok(res.titulo && ["ok", "medio", "alto", "info"].includes(res.nivel) && Array.isArray(res.conducta), c.id); assert.ok(!/undefined|NaN/.test(JSON.stringify(res)), c.id); }
});
test("autocompletado de los scores", () => {
  const i = (id, p) => ev(id, {}, p).idx;
  assert.equal(i("news2", { fr: "25" }).i0, 4); assert.equal(i("news2", { tas: "90" }).i3, 0); assert.equal(i("news2", { tas: "91" }).i3, 1); assert.equal(i("news2", { temp: "38,1" }).i6, 3);
  assert.equal(i("child", { alb: "2,7" }).i1, 0); assert.equal(i("child", { alb: "3,5" }).i1, 1); assert.equal(i("child", { alb: "3,6" }).i1, 2);
  assert.equal(i("gbs", { bun: "18,2" }).i0, 1); assert.equal(i("psi", { spo2: "95" }).i16, undefined); assert.equal(i("psi", { spo2: "89" }).i16, 1); assert.equal(i("sirs", { fr: "18" }).i2, undefined);
  assert.equal(ev("bova", { i1: 0, i2: 0 }, { tas: "85", fc: "80" }).res, null);
});
test("PSI, PESI y CHA₂DS₂-VASc", () => {
  const no = id => Object.fromEntries(C(id).items.map(i => [i.id, 0]));
  assert.match(ev("psi", no("psi"), { edad: "45", sexo: "M" }).res.titulo, /Clase I:/); const v = ev("psi", no("psi"), { edad: "80", sexo: "F" }).res; assert.equal(v.valor, 70); assert.match(v.titulo, /Clase II:/);
  assert.equal(ev("pesi", { ...no("pesi"), i0: 1 }, { edad: "70", sexo: "M" }).res.valor, 80); assert.equal(ev("pesi", no("pesi"), {}).res, null);
  assert.equal(ev("chads", no("chads"), { sexo: "F" }).res.valor, 0); assert.equal(ev("chads", { ...no("chads"), i6: 1 }).res.nivel, "ok");
});
test("fórmulas con valores conocidos", () => {
  cerca(ev("ckdepi", {}, { edad: "50", sexo: "M", creat: "1" }).res.valor, 92, 1); cerca(ev("ckdepi", {}, { edad: "50", sexo: "F", creat: "1" }).res.valor, 69, 1);
  assert.equal(ev("fena", {}, { na: "140", creat: "2" }, { una: "20", ucr: "100" }).res.valor, 0.29);
  assert.equal(ev("osm", {}, { na: "140", bun: "14" }, { glu: "90", med: "320" }).res.filas[0][1], "30 mOsm/kg");
  assert.equal(ev("nacorr", {}, { na: "130" }, { glu: "600" }).res.valor, 138); assert.equal(ev("cacorr", {}, { alb: "2" }, { ca: "8" }).res.valor, 9.6);
  assert.equal(ev("agua", {}, { na: "160", peso: "70", sexo: "M", edad: "40" }).res.valor, 6); assert.equal(ev("rumack", {}, {}, { t: "8", n: "80" }).res.valor, 75);
  assert.equal(ev("iss", {}, {}, { a: "3", b: "0", c: "4", d: "2", e: "1", f: "0" }).res.valor, 29); assert.equal(ev("maddrey", {}, {}, { pt: "20", ctl: "12", bili: "10" }).res.valor, 46.8);
  assert.equal(ev("parkland", {}, { peso: "70" }, { sct: "30" }).res.filas[1][1], "8400 mL en 24 h"); assert.match(ev("parkland", {}, { peso: "70" }, { sct: "30", h: "2" }).res.filas[1][2], /700 mL\/h/);
  assert.equal(ev("abc2", {}, {}, { a: "4", b: "3", c: "5" }).res.valor, 30); assert.equal(ev("rox", {}, { spo2: "92", fio2: "50", fr: "30" }).res.valor, 6.13);
  assert.equal(ev("meld", {}, { sexo: "M", creat: "1", na: "137", alb: "3,5" }, { bili: "1", inr: "1", dial: "No" }).res.valor, 6); assert.equal(ev("cad", {}, { ph: "6,9", hco3: "12" }, { men: "Alerta" }).res.valor, "Grave");
});
test("gases: Bogotá por defecto y nivel del mar", () => {
  assert.equal(gas({ ph: 7.43, pco2: 33, po2: 66, fio2: 21 }).nivel, "ok"); assert.match(gas({ ph: 7.43, pco2: 33 }).filas.find(f => f[0] === "Referencia")[1], /Bogotá/);
  assert.equal(gas({ lugar: NM, ph: 7.40, pco2: 40, hco3: 24, po2: 95, fio2: 21, edad: 30 }).nivel, "ok");
  assert.equal(gas({ ph: 7.40, pco2: 42 }).valor, "Acidosis respiratoria"); assert.equal(gas({ lugar: NM, ph: 7.40, pco2: 42 }).valor, "Sin trastorno evidente");
  assert.equal(gas({ lugar: NM, ph: 7.45, pco2: 33 }).valor, "Alcalosis respiratoria");
});
test("gases: trastornos y compensación", () => {
  const g = (ph, pco2, hco3, m = {}) => gas({ lugar: NM, ph, pco2, hco3, ...m });
  assert.equal(g(7.2, 24, 9.1).titulo, "Acidosis respiratoria agregada".replace(/^/, "Además: ")); // Winter: 21,7 ± 2
  assert.equal(g(7.24, 22, 9.2).titulo, "Trastorno único según estos datos"); assert.match(g(7.33, 18, 9.2).titulo, /Alcalosis respiratoria agregada/);
  assert.match(g(7.25, 65, 27).filas.find(f => f[0] === "HCO₃ esperado")[2], /agudo/); assert.match(g(7.35, 60, 32).filas.find(f => f[0] === "HCO₃ esperado")[2], /crónico/);
  assert.equal(g(7.1, 50, 15).valor, "Acidosis mixta"); assert.equal(g(7.6, 30, 29).valor, "Alcalosis mixta"); assert.equal(g(7.5, 46, 35).valor, "Alcalosis metabólica");
  assert.match(g(7.4, 40, 24, { na: 150, cl: 100 }).titulo, /oculta/); assert.match(g(7.24, 22, 9.2, { na: 140, cl: 120, alb: 4 }).conducta[0], /anión gap normal/);
  assert.equal(evaluar(C("gases"), {}, { ph: "7,30", pco2: "40", hco3: "10" }, {}).res, null); assert.equal(evaluar(C("gases"), {}, { ph: "7,4", pco2: "40", po2: "200", fio2: "21" }, {}).res, null);
  const b = gas({ ph: 7.24, pco2: 19, hco3: 7.9 }).filas.find(f => f[0] === "PaCO₂ esperada"); assert.equal(b[1], "14 a 18 mmHg");
});
test("Berlín clasifica con la PaFi ajustada en Bogotá", () => {
  const q = (po2, lugar) => ev("berlin", {}, { po2: String(po2), fio2: "50", peep: "8", ...(lugar ? { lugar } : {}) }).res;
  assert.match(q(120).titulo, /moderado/); assert.equal(q(120).valor, 177); assert.equal(q(120).filas[0][1], "240"); assert.match(q(120, NM).titulo, /leve/); assert.deepEqual(q(120, NM).filas, []);
  const g = l => gas({ lugar: l, ph: 7.4, pco2: 35, po2: 65, fio2: 50 }).filas.find(x => /Berlín/.test(x[2])); assert.match(g("Bogotá")[2], /grave/); assert.match(g(NM)[2], /moderado/);
});
test("lector de gases", () => {
  const d = t => leerGases(t).datos;
  assert.deepEqual(d("pH 7,32 pCO2 28 mmHg pO2 61 HCO3- 14,2 Na+ 138 Cl- 104 Lac 3,1 FiO2 0,5"), { ph: "7,32", pco2: "28", po2: "61", hco3: "14,2", na: "138", cl: "104", lact: "3,1", fio2: "50" });
  assert.deepEqual(d("pCO2 at 37°C\t34.2\nPaO2/FiO2 320\npO2(A-a) 30\npO2 68\nHCO3 std 23.1\nHCO3 21.0"), { pco2: "34,2", po2: "68", hco3: "21" });
  assert.equal(d("PaCO₂: 5.3 kPa").pco2, "39,8"); assert.ok(leerGases("gases venosos pH 7.3").venosa); assert.deepEqual(d("Paciente con SO2 95"), {});
});
test("ventilación mecánica", () => {
  const b = { talla: "170", sexo: "M", modo: "Volumen control", vt: "400", fr: "20", peep: "10", pplat: "25", ppico: "35", flujo: "60", pco2: "45", po2: "80", fio2: "50", ph: "7,3" }, f = (r, n) => r.filas.find(x => x[0] === n)[1];
  assert.equal(ev("vmdp", {}, b).res.valor, 15); assert.equal(f(ev("vmdp", {}, b).res, "Distensibilidad estática"), "27 mL/cmH₂O");
  assert.equal(ev("vmpoder", {}, b).res.valor, 21.6); assert.equal(ev("vmpoder", {}, { ...b, modo: "Presión control", ppico: "25" }).res.valor, 19.6); // 0,098 × 20 × 0,4 × (35 − 7,5) y × 25
  const v = ev("vmpanel", {}, b).res; assert.equal(f(v, "Volumen por peso predicho"), "6.1 mL/kg"); assert.equal(f(v, "Resistencia"), "10 cmH₂O/L/s"); assert.equal(f(v, "Razón ventilatoria"), "1.45"); assert.equal(f(v, "PaFi ajustada de Berlín"), "118"); assert.equal(f(ev("vmpanel", {}, { ...b, lugar: NM }).res, "PaFi"), "160");
  assert.equal(ev("vmpanel", {}, { ...b, ppico: "", flujo: "", pco2: "", po2: "", modo: "" }).res.valor, 15); assert.equal(ev("vmdp", {}, { ...b, pplat: "9" }).res, null); assert.equal(ev("vmpoder", {}, { ...b, pplat: "" }).res, null);
  const a = ev("vmajuste", {}, { ...b, pco2: "60", ph: "7,2" }, { mc: "40", mo: "65" }).res; assert.equal(a.valor, 30); assert.equal(f(a, "pH esperado"), "7.38"); assert.equal(f(a, "FiO₂ estimada"), "41 %");
  assert.equal(ev("vmpeep", {}, { fio2: "45" }).res.valor, "8 a 10"); assert.equal(ev("vmrsbi", {}, {}, { fe: "30", ve: "300" }).res.valor, 100); assert.equal(ev("vmio", {}, b, { pm: "15" }).res.valor, 9.4);
  const t = ev("vmtiempo", {}, { fr: "15", peep: "5" }, { ti: "1", pt: "12" }).res; assert.equal(t.valor, "1:3"); assert.equal(f(t, "Auto-PEEP"), "7 cmH₂O"); assert.equal(t.nivel, "alto");
  assert.equal(ev("vmesfuerzo", {}, { ppico: "20", peep: "10" }, { po: "12" }).res.filas[0][1], "18 cmH₂O"); assert.equal(ev("vminicio", {}, { talla: "170", sexo: "M" }, { e: "SDRA" }).res.valor, 396);
});

test("sangrado permitido intraoperatorio", () => {
  const q = (p, x) => ev("sangrado", {}, p, x), b = { peso: "70", sexo: "M" }, x = { hi: "14", hf: "7" };
  let r = q(b, x).res; assert.equal(r.valor, 3500); assert.equal(r.filas[0][1], "5250 mL"); assert.equal(r.filas[1][1], "2630 mL");
  assert.equal(q({ ...b, sexo: "F" }, x).res.valor, 3030);
  r = q(b, { ...x, perd: "3500" }).res; assert.equal(r.nivel, "alto"); assert.equal(r.filas[2][1], "7 g/dL");
  assert.match(q(b, { ...x, perd: "1000" }).res.titulo, /2500 mL/);
  assert.equal(q({ peso: "120", sexo: "M", talla: "170" }, x).res.filas[0][1], "6110 mL");
  assert.ok(q(b, { hi: "8", hf: "8" }).error.length); assert.equal(q({ peso: "70" }, x).res, null);
});

test("lo compartido aparece en cada sistema que corresponde", () => {
  for (const id of ["wells", "perc", "geneva", "years", "pesi", "spesi", "hestia", "bova", "wellstvp"]) assert.deepEqual(C(id).sis, ["cardio", "resp"], id);
  for (const c of CALCS) assert.equal(new Set(c.sis).size, c.sis.length, c.id);
});

test("hemodinamia por eco: mismo caso que Appcardio", () => {
  const p = { tas: "120", tad: "60", fc: "80", peso: "64.8", talla: "180" }, x = { cesp: "18", cins: "8", dtsvi: "20", itv: "18", elat: "10", esep: "8", e: "80", a: "60" }; // SC 1,80
  const q = (p, x) => ev("ecohemo", {}, p, x).res, fila = (o, n) => parseFloat(o.filas.find(f => f[0] === n)[1]), o = q(p, x);
  for (const [n, v, t] of [["Gasto cardíaco", 4.52], ["Índice cardíaco", 2.51], ["Volumen sistólico", 56.55], ["Volumen sistólico indexado", 31.42], ["Presión arterial media", 80], ["Poder cardíaco", 0.8], ["Poder cardíaco indexado", 0.45], ["Colapso de la cava", 55.56, 0.5], ["PVC estimada", 3], ["Resistencia vascular sistémica", 1361.66, 0.5], ["Resistencia indexada", 2450.99, 0.5], ["Relación E/A", 1.33], ["E/e′ septal", 10], ["E/e′ lateral", 8], ["E/e′ promedio", 8.89], ["Presión en cuña estimada", 12.92, 0.5]]) cerca(fila(o, n), v, t);
  assert.equal(fila(q({}, { cesp: "21", cins: "10.5" }), "PVC estimada"), 3); assert.equal(fila(q({}, { cesp: "22", cins: "11" }), "PVC estimada"), 8); assert.equal(fila(q({}, { cesp: "20", cins: "15" }), "PVC estimada"), 8); assert.equal(fila(q({}, { cesp: "22", cins: "20" }), "PVC estimada"), 15);
  const v = q(p, { ...x, resp: "Ventilación mecánica", cins: "22" }); assert.ok(!v.filas.some(f => /^PVC|^Resistencia/.test(f[0]))); cerca(fila(v, "Distensibilidad de la cava"), 22, 0.5);
  cerca(fila(q(p, { ...x, resp: "Ventilación mecánica", cins: "22", pvc: "10" }), "Resistencia vascular sistémica"), 70 * 80 / 4.524, 1);
  assert.match(q({ ...p, tas: "85", tad: "55" }, { ...x, itv: "10", cesp: "25", cins: "22" }).conducta[0], /Gasto bajo con resistencia alta/);
  assert.ok(ev("ecohemo").error.length); assert.ok(ev("ecohemo", {}, { tas: "60", tad: "80" }).error.length); assert.ok(ev("ecohemo", {}, {}, { cesp: "10", cins: "15" }).error.length); assert.ok(ev("ecohemo", {}, {}, { e: "0.8", elat: "10" }).error.length);
});

test("gases arteriales: caso de la hoja de referencia", () => {
  const q = (p, x = {}) => ev("gases", {}, p, x), fila = (o, n) => o.res.filas.find(f => f[0] === n), num = (o, n) => parseFloat(fila(o, n)[1]);
  const p = { fio2: "50", po2: "40", pco2: "22", hco3: "5.5", na: "141", cl: "116", fr: "16" }, x = { sao2: "90", svo2: "80", pvo2: "42", pvco2: "44", hb: "12" }, o = q(p, x);
  for (const [n, v, t] of [["SaO₂/FiO₂", 180], ["PaO₂/FiO₂", 80], ["PaO₂/FiO₂ ajustada", 59], ["PAO₂ alveolar", 232], ["Gradiente alvéolo-arterial", 192], ["Contenido arterial (CaO₂)", 14.6], ["Contenido venoso (CvO₂)", 13], ["Diferencia arteriovenosa de O₂", 1.6], ["Extracción de O₂", 11], ["Diferencia venoarterial de CO₂", 22], ["ΔPCO₂ / diferencia a-v de O₂", 13.7, 0.1], ["Anión gap", 19.5], ["Delta-delta", 0.45], ["Winter a nivel del mar", 14], ["FR estimada", 27]]) cerca(num(o, n), v, t);
  assert.match(fila(o, "Coherencia de la muestra")[1], /7\d/); assert.match(fila(o, "PaCO₂ esperada")[1], /^11 a 15/);
  cerca(num(q({ ...p, lugar: NM }, x), "PAO₂ alveolar"), 331.75, 0.5); cerca(num(q(p, { ...x, meta: "28" }), "FR estimada"), 13); assert.ok(q(p, { ...x, meta: "28" }).res.conducta.some(t => /empeorar la acidemia/.test(t)));
  cerca(num(q(p, { ...x, gc: "5" }), "Entrega de O₂ (DO₂)"), 730, 1); cerca(num(q(p, { ...x, gc: "5" }), "Consumo de O₂ (VO₂)"), 80, 1);
  // Mismo diagnóstico que el lector de gases
  const g = { ph: "7.2", pco2: "20", hco3: "7.7", na: "140", cl: "100", lact: "5" }; assert.equal(q(g).res.valor, gas({ lugar: "Bogotá", ph: 7.2, pco2: 20, hco3: 7.7, na: 140, cl: 100, lact: 5 }).valor); assert.equal(q(g).res.nivel, "alto");
  assert.match(q({ pco2: "35" }, { pvco2: "45", sao2: "95", svo2: "55" }).res.conducta[0], /flujo insuficiente/); assert.match(q({ pco2: "35" }, { pvco2: "44", sao2: "95", svo2: "75" }).res.conducta[0], /aunque la saturación/);
  assert.match(q({ pco2: "35" }, { pvco2: "40", sao2: "95", svo2: "80", hb: "10" }).res.conducta[0], /microcirculatoria/);
  assert.ok(q({}).error.length); assert.ok(q({}, { sao2: "80", svo2: "90" }).error.length); assert.ok(q({ po2: "200", fio2: "21", pco2: "33" }).error.length);
  // Hereda el gasto del eco solo si no se escribió
  const c = C("gases"), e = { ecohemo: { dtsvi: "20", itv: "18" } }; assert.deepEqual(c.hereda({}, e, { fc: "80" }), { gc: "4.52", eco: "si" }); assert.deepEqual(c.hereda({ gc: "6" }, e, { fc: "80" }), {}); assert.deepEqual(c.hereda({}, {}, {}), {});
});

test("procedimientos: catálogo y cálculos", () => {
  const { PROCS } = require("../web/procedimientos.js"), v = (id, p, n) => PROCS.find(c => c.id === id).calc(p).find(f => f[0] === n)[1];
  for (const c of PROCS) { assert.ok(c.lim && c.refs.length, c.id); for (const k of c.campos) assert.ok(k === "sexo" || D.CAMPOS[k], k); for (const s of c.sig) assert.ok(C(s), s); for (const [t, k, xs] of c.sec) assert.ok(t && ["lista", "pasos", "texto"].includes(k) && xs.length, t); if (c.pide) assert.deepEqual(c.calc({}), []); else assert.ok(c.calc({}).length); }
  const h = { sexo: "M", peso: 90, talla: 175 }; // ideal 70,6 kg
  assert.equal(v("sir", h, "Etomidato"), "27 mg"); assert.equal(v("sir", h, "Rocuronio"), "85 mg"); assert.equal(v("sir", h, "Succinilcolina"), "135 mg"); assert.equal(v("sir", h, "Ketamina"), "71 a 141 mg"); assert.equal(v("sir", h, "Volumen corriente"), "423 a 565 mL"); assert.equal(v("sir", h, "Profundidad inicial"), "23 cm");
  const bajo = { sexo: "F", peso: 40, talla: 165 }; assert.equal(v("sir", bajo, "Rocuronio"), "48 mg"); assert.equal(v("sir", bajo, "Volumen corriente"), "342 a 456 mL"); // dosis con peso real si es menor; volumen con peso predicho
  assert.equal(v("cvc", { talla: 170 }, "Subclavia derecha"), "15 cm"); assert.equal(v("cvc", { talla: 170 }, "Yugular derecha"), "17 cm"); assert.equal(v("cvc", { talla: 170 }, "Yugular izquierda"), "21 cm");
  const L = p => v("toraco", p, "Criterios de Light"), base = { protp: 2, prots: 7, ldhp: 80, ldhs: 200, ldhn: 220 };
  assert.equal(L(base), "Trasudado"); assert.equal(L({ ...base, protp: 4 }), "Exudado"); assert.equal(L({ ...base, ldhp: 160 }), "Exudado"); assert.equal(L({ protp: 2, prots: 7 }), "Incompleto");
  assert.equal(v("para", { litros: 8 }, "Albúmina IV"), "48 a 64 g"); assert.equal(v("para", { litros: 5 }, "Albúmina IV"), "No de rutina"); assert.equal(v("para", { alb: 3, albasc: 1.9 }, "Gradiente (GASA)"), "1.1 g/dL");
  const det = (id, p, n) => PROCS.find(c => c.id === id).calc(p).find(f => f[0] === n)[2]; assert.match(det("para", { alb: 3, albasc: 1.9 }, "Gradiente (GASA)"), /portal/); assert.match(det("para", { pmnasc: 250 }, "Neutrófilos"), /trata/); assert.match(det("para", { pmnasc: 249 }, "Neutrófilos"), /no cumple/);
  assert.match(det("pl", { glulcr: 40, glus: 100 }, "Glucosa LCR/suero"), /LR 18/); assert.equal(v("pl", { leulcr: 20, hemlcr: 5000 }, "Leucocitos corregidos"), "10 a 15/µL"); assert.equal(v("pl", { leulcr: 2, hemlcr: 5000 }, "Leucocitos corregidos"), "0/µL");
  assert.equal(v("cardiov", {}, "Fibrilación auricular"), "200 J"); assert.equal(v("cardiov", { peso: 80 }, "Propofol"), "40 a 80 mg"); assert.equal(v("cardiov", { peso: 80 }, "Etomidato"), "8 a 12 mg");
});

test("gases: lee saturación, hemoglobina y tipo de muestra", () => {
  const a = leerGases("GASES ARTERIALES pH 7.38 pCO2 32 pO2 60 HCO3 19 SaO2 91.5 FiO2 21 % Hb 13.2 COHb 1.1"); assert.equal(a.so2, "91,5"); assert.equal(a.hb, "13,2"); assert.equal(a.datos.po2, "60"); assert.equal(a.datos.fio2, "21"); assert.ok(a.arterial && !a.venosa);
  const v = leerGases("Gases venosos pCO2 44 pO2 38 SvO2 68"); assert.equal(v.so2, "68"); assert.ok(v.venosa && !v.arterial); assert.equal(leerGases("pH 7.4 pCO2 35 SpO2 90").so2, undefined);
  const h = evaluar(C("gases"), {}, { ph: "7,42", pco2: "33", po2: "45", fio2: "21" }, {}).res; assert.equal(h.conducta.filter(x => /hipoxemia y busca/.test(x)).length, 1); assert.equal(h.filas.filter(x => x[0] === "PaO₂").length, 1);
});
test("no quedan algoritmos ni enlaces a herramientas que no existen", () => {
  assert.deepEqual(D.CALCS.filter(c => /^algoritmo/i.test(c.n)).map(c => c.id), []);
  for (const c of D.CALCS) for (const s of c.sig ?? []) assert.ok(D.CALCS.some(x => x.id === s), `${c.id} → ${s}`);
});

test("Paraclínica: el número que muestra la pestaña es el de resultados con todos los datos", () => {
  const p = { lugar: "Bogotá", ph: 7.2, pco2: 30, po2: 60, hco3: 11, fio2: 50, na: 140, cl: 100, alb: 3, lact: 5, edad: 50, fr: 25, peso: 70, talla: 170, tas: 110, tad: 60, fc: 90 }, C = id => D.CALCS.find(c => c.id === id);
  const n = (id, x, k = C(id).cuenta) => { const e = D.evaluar(C(id), {}, p, x); assert.equal(e.res.filas.filter(f => f.length > 1).length, k, id); };
  n("gases", { sao2: 92, svo2: 60, pvo2: 32, pvco2: 48, hb: 12, gc: 5, pm: 12, meta: 35 }, 27); // la pestaña cuenta los del cálculo rápido: ver formulas.test.js
  n("vtilvot", { dtsvi: 20, itv: 13, itv2: 20, man: "Líquidos u otro tratamiento" });
  n("ecohemo", { dtsvi: 20, itv: 18, resp: "Espontánea", pvc: 8, cesp: 18, cins: 8, e: 80, a: 60, elat: 10, esep: 8 });
});
test("antídotos: la herramienta enlazada existe", () => { for (const c of require("../web/farmacologia.js").ANTIDOTOS) if (c.calc) assert.ok(D.CALCS.some(x => x.id === c.calc), c.calc); });
test("Cairo-Bishop separa laboratorio y clínica", () => {
  const no = Object.fromEntries(C("cairo").items.map(i => [i.id, 0])), t = x => ev("cairo", { ...no, ...x }).res.titulo;
  assert.match(t({ i0: 1 }), /No cumple/); assert.match(t({ i0: 1, i1: 1 }), /de laboratorio/); assert.match(t({ i0: 1, i1: 1, i4: 1 }), /clínica/); assert.match(t({ i4: 1, i6: 1 }), /No cumple/);
});
test("VTI y LVOT: casos de Blanco 2020 y cortes", () => {
  const q = (p, x) => ev("vtilvot", {}, p, x).res, v = (o, n) => parseFloat(o.filas.find(f => f[0] === n)?.[1].replace(",", "."));
  const o = q({ fc: "80" }, { dtsvi: "20", itv: "13", itv2: "20" }); cerca(v(o, "Volumen sistólico"), 41, 0.5); cerca(v(o, "Gasto cardíaco"), 3.3, 0.05); assert.equal(v(o, "Distancia minuto"), 1040); cerca(v(o, "Cambio del VTI"), 54, 0.5); assert.match(o.titulo, /bajo/); assert.match(o.conducta[0], /Hubo respuesta/);
  const t = (itv, fc) => q(fc ? { fc: String(fc) } : {}, { itv: String(itv) }).titulo; assert.match(t(17), /normal/); assert.match(t(16.9), /bajo/); assert.match(t(18, 50), /bajo/); assert.match(t(22, 100), /alto/); assert.match(t(24), /alto/); assert.match(t(21, 100), /normal/);
  const m = b => q({}, { itv: "20", itv2: String(b), man: "Elevación pasiva de piernas" }).conducta[0]; assert.match(m(23), /sugiere respuesta/); assert.match(m(22), /dudosa/); assert.match(m(21), /no sugiere/); assert.match(m(21.8), /no sugiere/); assert.match(m(22.4), /dudosa/); assert.match(m(22.5), /sugiere respuesta/);
  cerca(v(q({ talla: "175" }, { itv: "20" }), "Diámetro del LVOT"), 20, 0.01); assert.ok(ev("vtilvot").error.length);
});

test("Caprini: puntos, cortes ACCP y avisos", () => {
  const c = CALCS.find(x => x.id === "caprini"), f = (edad, sel) => D.evaluar(c, sel, { edad: String(edad) }, {}).res, id = t => c.items.find(i => i.txt.startsWith(t)).id, si = (...t) => Object.fromEntries(t.map(x => [id(x), 1]));
  assert.equal(D.evaluar(c, { cx: 1 }, {}, {}).res, null); assert.equal(f(30, {}), undefined ?? null);
  assert.deepEqual([40, 41, 60, 61, 74, 75].map(e => f(e, { cx: 0 }).valor), [0, 1, 1, 2, 2, 3]);
  assert.deepEqual([f(30, { cx: 0 }), f(30, { cx: 2 }), f(50, { cx: 2 }), f(61, { cx: 2, ...si("IMC") })].map(r => r.titulo), ["Riesgo muy bajo", "Riesgo bajo", "Riesgo moderado", "Riesgo alto"]);
  assert.equal(f(30, { cx: 0, ...Object.fromEntries(c.items.filter(i => i.casilla).map(i => [i.id, 1])) }).valor, 14 + 8 + 27 + 20);
  const txt = (e, s) => f(e, s).conducta.join(" ");
  assert.match(txt(65, { cx: 2, ...si("Cáncer") }), /4 semanas/); assert.match(txt(30, { cx: 2, ...si("Trombocitopenia") }), /ninguna heparina/); assert.match(txt(30, { cx: 0, ...si("Fractura de cadera") }), /35 días/); assert.match(txt(30, { cx: 0, ...si("TVP o TEP") }), /paciente médico/);
});

test("Padua: puntos y corte de 4", () => {
  const c = CALCS.find(x => x.id === "padua"), f = (edad, sel) => D.evaluar(c, sel, { edad: String(edad) }, {}).res;
  assert.equal(D.evaluar(c, {}, {}, {}).res, null); assert.deepEqual([f(69, {}).valor, f(70, {}).valor], [0, 1]);
  assert.equal(f(70, { p00: 1 }).titulo, "Riesgo alto"); assert.equal(f(69, { p00: 1 }).titulo, "Riesgo bajo");
  assert.equal(f(80, Object.fromEntries(c.items.map(i => [i.id, 1]))).valor, 20);
});
test("TASH: puntos, probabilidad de 2011 y datos del reporte", () => {
  const no = { i3: 5, i4: 0, i5: 0, i6: 0 }, d = (p, s = {}) => ev("tash", { ...no, ...s }, p).res;
  assert.equal(d({ sexo: "M", tas: "99", fc: "121" }).valor, 7); assert.equal(d({ sexo: "F", tas: "100", fc: "120" }).valor, 1); assert.equal(d({ sexo: "F", tas: "120", fc: "80" }).valor, 0);
  const x = d({ sexo: "M", tas: "85", fc: "130" }, { i3: 1, i4: 0, i5: 1 }); assert.equal(x.valor, 16); assert.equal(x.nivel, "alto"); assert.match(x.titulo, / 35 %/);
  const y = d({ sexo: "M", tas: "85", fc: "130" }, { i3: 0, i4: 0, i5: 1 }); assert.equal(y.valor, 18); assert.match(y.titulo, / 50 %/);
  const hb = require("../web/reportes.js").ITEM_LAB.Hb.tash[1]; assert.deepEqual([6.9, 7, 9, 10, 11, 12].map(v => hb(v)), [0, 1, 2, 3, 4, 5]);
  for (const id of ["abc", "tash"]) assert.ok(C(id).destaca && C(id).pri);
});
