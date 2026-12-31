const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const D = require("../web/datos.js"); for (const f of ["scores", "gases", "paraclinica", "farmacologia"]) require(`../web/${f}.js`);
const Dosis = require("../web/dosis.js"), Ecg = require("../web/ecg.js"), R = require("../web/reportes.js"), limpio = t => assert.doesNotMatch(String(t), /undefined|NaN|null|Infinity|\[object/);
const med = (g, n) => Dosis.POR_PESO.flatMap(x => x.xs).find(x => x.n === n).d(g);
test("ECG: imágenes, enlaces y grupos existen", () => {
  assert.equal(Ecg.LISTA.length, new Set(Ecg.LISTA.map(x => x.id)).size); const usadas = new Set();
  const proc = fs.readFileSync(path.join(__dirname, "../web/procedimientos.js"), "utf8"), F = require("../web/farmacologia.js");
  for (const x of Ecg.LISTA) { assert.ok(Ecg.GRUPOS.includes(x.g) && x.ver.length && x.hacer.length && x.ojo.length && x.refs.length && x.pag, x.id);
    for (const [i] of x.img) { usadas.add(i + ".webp"); assert.ok(fs.existsSync(path.join(__dirname, `../web/ecg/${i}.webp`)), i); }
    for (const [h] of x.sig) assert.ok(["dosis", "renal", "paro"].includes(h) || D.CALCS.some(c => h === "calc-" + c.id) || Ecg.LISTA.some(y => h === "ecg-" + y.id) || F.ANTIDOTOS.some(a => h === "antidotos-" + a.id) || h.startsWith("proc-") && proc.includes(`id: "${h.slice(5)}"`), h); }
  for (const f of fs.readdirSync(path.join(__dirname, "../web/ecg"))) assert.ok(usadas.has(f) || f === "LICENCIA.txt", f);
});
test("dosis por peso: topes y mililitros", () => {
  for (const p of [{}, { kg: 40 }, { kg: 70, edad: 80, creat: 3, sexo: "F" }, { kg: 180, talla: 160, sexo: "F", edad: 40, creat: 0.7 }]) for (const g of Dosis.POR_PESO) for (const x of g.xs) x.d(p).forEach(limpio);
  assert.equal(med({ kg: 100 }, "Levetiracetam IV")[0], "4500 mg"); assert.equal(med({ kg: 45 }, "Acetaminofén IV")[0], "675 mg cada 6 h"); assert.equal(med({ kg: 100 }, "Epinefrina IM en anafilaxia")[0], "0.5 mg"); assert.equal(med({ kg: 45 }, "Epinefrina IM en anafilaxia")[0], "0.45 mg");
  assert.match(med({ kg: 110 }, "Alteplasa en ACV")[1], /9 mg<.*81 mg/); assert.deepEqual([59, 60, 70, 80, 90].map(kg => med({ kg }, "Tenecteplasa en ACV")[0]), ["15 mg", "17.5 mg", "20 mg", "22.5 mg", "25 mg"]);
  assert.equal(med({ kg: 70, edad: 80 }, "Tenecteplasa en infarto con ST elevado")[0], "20 mg"); assert.match(med({ kg: 100 }, "Heparina en síndrome coronario")[1], /1000 U\/h/);
});
test("ajuste renal: tramos ordenados y cortes exactos", () => {
  const f = (id, cl, hd, p) => Dosis.renal(Dosis.RENAL.find(m => m.id === id), cl, hd, p).dosis;
  for (const m of Dosis.RENAL) { assert.equal(m.t.at(-1)[0], 0, m.id); assert.ok(m.t.every((x, i) => !i || x[0] < m.t[i - 1][0]), m.id); for (const cl of [0, 4, 9.99, 15, 29.9, 30, 50, 60, 200]) for (const hd of [false, true]) { const z = Dosis.renal(m, cl, hd, { edad: 85, kg: 50, creat: 2 }); limpio(z.dosis); limpio(z.nota); } }
  assert.match(f("cefepime", 60), /cada 12/); assert.match(f("cefepime", 61), /cada 8/); assert.match(f("cefepime", 29), /2 g cada 24/); assert.match(f("meropenem", 50), /cada 12/); assert.match(f("levofloxacina", 50), /cada 24/); assert.match(f("levofloxacina", 49), /cada 48/); assert.match(f("enoxaparina", 29.9), /cada 24/); assert.match(f("tmpsmx", 14), /No/);
  assert.match(Dosis.renal(Dosis.RENAL.find(m => m.id === "apixaban"), 30, false, { edad: 85, kg: 55, creat: 1 }).nota, /2\.5 mg/);
  assert.equal(Math.round(Dosis.depurar({ edad: 65, kg: 70, sexo: "M", creat: 2.1 }).cl), 35); assert.ok(Dosis.depurar({ edad: 40, kg: 150, talla: 165, sexo: "F", creat: 1 }).ajustado); assert.equal(Dosis.depurar({ edad: 40 }), null);
});
test("antibióticos: todo esquema completo y sin betalactámicos si hay alergia grave", () => {
  for (const F of Dosis.FOCOS) for (const [c] of F.casos) for (const [al] of Dosis.ALERGIAS) for (const samr of [false, true]) for (const pseudo of [false, true]) for (const edad of [undefined, 30, 70]) {
    const e = F.esquema(c, { alergia: al, samr, pseudo, edad }), meds = e.q.flatMap(q => q[1]); assert.ok(meds.length); JSON.stringify(e); e.q.forEach(([t, , n]) => { limpio(t); limpio(n ?? ""); }); e.notas.forEach(limpio);
    for (const m of meds) { limpio(m.n + m.ini); for (const [cl, hd] of [[null, false], [{ cl: 12 }, false], [null, true]]) limpio(Dosis.seguir(m, cl, hd, {}).dosis);
      if (al === "grave") assert.doesNotMatch(m.n, /cilina|Cef|penem|tazobactam/, `${F.id} ${c}: ${m.n}`); if (al === "pen") assert.doesNotMatch(m.n, /cilina|Cefalexina/, `${F.id} ${c}: ${m.n}`); }
    if (samr && c !== "amb" && c !== "cistitis" && c !== "enc" && c !== "pus" && !(al !== "no" && c === "celulitis") && !(F.id === "orina" && al === "grave")) assert.ok(meds.some(m => /Vancomicina|Linezolid/.test(m.n)) || F.id === "orina" || F.id === "abdomen", `${F.id} ${c} ${al}`); }
});
test("sepsis sin foco: piperacilina tazobactam es opción salvo con alergia", () => {
  const F = Dosis.FOCOS.find(x => x.id === "sepsis"); for (const [c] of F.casos) for (const [al] of Dosis.ALERGIAS) for (const pseudo of [false, true]) assert.equal(F.esquema(c, { alergia: al, pseudo }).q.some(q => q[1].some(m => m.id === "piptazo")), al === "no");
});
test("del reportador a los scores", () => {
  const T = "28/12/2026\nBILIRRUBINA TOTAL 2.4 mg/dL\n29/12/2026\nCREATININA 1.2 mg/dL\nSODIO 138\nCLORO 102\nPLAQUETAS 88 10^3/uL\nINR 1.9\nGASES ARTERIALES\nPH 7.30\nPCO2 32 mmHg\nPO2 60 mmHg\nHCO3 16 mmol/L\nFIO2 40 %\nUROANALISIS\nPH 6.0\nGLUCOSA NEGATIVO", o = R.paraScores(T);
  assert.deepEqual([o.pac.creat, o.pac.na, o.pac.ph, o.pac.po2, o.pac.fio2], ["1,2", "138", "7,3", "60", "40"]); assert.deepEqual(o.sel.sofa, { i1: 2, i2: 2, i0: 2 }); assert.equal(o.sel.child.i0, 1); assert.equal(o.ext.meld.inr, "1,9");
  assert.ok(o.usados.find(x => x.n === "Bilirrubina total").viejo && o.avisos.some(x => /fechas distintas/.test(x)) && o.avisos.some(x => /PaFi de 150/.test(x)));
  const v = R.paraScores("29/12/2026\nGASES VENOSOS\nPH 7.36\nPCO2 45\nPO2 40\nHCO3 22"); assert.equal(v.pac.ph, undefined); assert.equal(v.ext.gases.pvco2, "45");
  for (const [n, m] of Object.entries(R.ITEM_LAB)) for (const [c, [k, f]] of Object.entries(m)) { const it = D.CALCS.find(x => x.id === c).items.find(x => x.id === k); assert.ok(it, c + k); for (const x of [0.5, 1.5, 2.5, 8, 11, 12.5, 14, 30, 90, 300]) for (const s of ["M", "F"]) { const y = f(x, s); assert.ok(y === undefined || it.ops[y], `${n} ${c} ${x}`); } }
});
test("furosemida: FRI, cortes y dosis de la prueba", () => {
  const c = D.CALCS.find(x => x.id === "furosemida"), f = (x, pac = {}) => D.evaluar(c, {}, pac, x).res, dosis = (x, pac) => f(x, pac).filas.filter(y => /lesión renal/.test(y[0])).map(y => y[1]);
  assert.deepEqual([f({ dada: "40", diur: "200" }).valor, f({ dada: "40", diur: "200" }).nivel], [5, "ok"]); assert.match(f({ dada: "40", diur: "200" }).conducta[0], /no coinciden/);
  assert.equal(f({ dada: "40", diur: "160" }).nivel, "medio"); assert.equal(f({ dada: "40", diur: "0" }).valor, 0); assert.match(f({ dada: "100", diur: "300" }).conducta[0], /200 mL, pero no el FRI/); assert.doesNotMatch(f({ dada: "40", diur: "400" }).conducta.join(), /no coinciden/);
  assert.deepEqual(dosis({}, { peso: "80" }), ["80 mg", "120 mg", "20 mg", "40 mg"]); assert.deepEqual(dosis({ lra: "Sí", previa: "Sí" }, { peso: "80" }), ["120 mg"]); limpio(JSON.stringify(f({}).filas));
});
test("estudios: completos, sin repetir y con enlace", () => {
  const E = require("../web/estudios.js"); assert.ok(E.LISTA.length > 50); assert.ok(E.TEMAS.every((g, i, a) => E.LISTA.some(x => x.temas.includes(g.id)) && (!i || a[i - 1].n.localeCompare(g.n, "es") < 0)));
  for (const x of E.LISTA) { assert.ok(x.temas.length && x.temas.every(t => E.TEMAS.some(g => g.id === t)) && E.VEREDICTO[x.v], x.n); assert.match(x.doi, /^10\.\d+\//); assert.match(x.pmid, /^\d+$/); assert.match(x.cita, new RegExp(` ${x.anio};\\d+:`)); for (const k of ["pregunta", "como", "hallo", "lectura"]) assert.ok(x[k].length > 10, x.n); limpio(JSON.stringify(x)); }
  for (const k of ["n", "doi", "pmid"]) assert.equal(new Set(E.LISTA.map(x => x[k])).size, E.LISTA.length);
});

test("la edición que se ve en Ajustes es la publicada", () => {
  const lee = f => require("node:fs").readFileSync(require("node:path").join(__dirname, "../web", f), "utf8");
  assert.equal(lee("app.js").match(/EDICION = \{ n: (\d+)/)[1], lee("sw.js").match(/VERSION = "urg-(\d+)"/)[1]);
});

test("cada alerta ámbar corresponde a un aviso que existe", () => {
  const lee = a => require("node:fs").readFileSync(require("node:path").join(__dirname, "../web", a), "utf8");
  const al = JSON.parse(lee("app.js").match(/const ALERTAS = (\[[^]*?\]);/)[1].replace(/\/\*.*?\*\//g, "")), txt = lee("datos.js") + lee("farmacologia.js") + lee("dosis.js");
  assert.ok(al.length > 10); for (const a of al) assert.ok(txt.includes('"' + a), a);
});
