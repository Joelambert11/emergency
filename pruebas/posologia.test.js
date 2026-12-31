const test = require("node:test"), assert = require("node:assert/strict");
const { CALCS } = require("../web/datos.js"); require("../web/farmacologia.js");
const Dosis = require("../web/dosis.js"), O = require("../web/oftalmologia.js"), P = require("../web/posologia.js");
test("cada medicamento del Vademécum tiene dosis", () => {
  for (const c of CALCS.filter(c => c.goteo || c.med)) assert.ok(P.MED[c.id]?.length, c.id);
  for (const id in P.MED) assert.ok(CALCS.some(c => c.id === id), id);
  const xs = Dosis.POR_PESO.flatMap(g => g.xs.map(x => x.n)); for (const n in P.PESO) assert.ok(xs.includes(n), n);
  for (const m of O.LISTA) assert.match(P.ojo(m) ?? "", /./, m[1]);
  assert.match(P.ojo(["", "Latanoprost 0,005 %", "", "", "sol"]), /noche/);
});
test("filas completas y sin puntos dobles", () => {
  for (const [k, xs] of [...Object.entries(P.MED), ...Object.entries(P.PESO)]) for (const x of xs) { assert.ok(x[0] && x[1] && x[2] !== undefined, k); assert.doesNotMatch(P.filas([x], 70), /undefined|NaN|\.\.|m\.\.<|Infinity/, k + x[0]); }
});
test("la cantidad por peso sale de la dosis escrita", () => {
  for (const [k, xs] of [...Object.entries(P.MED), ...Object.entries(P.PESO)]) for (const [t, d, , f] of xs) if (f) {
    const m = d.match(/([\d.]+)(?: a ([\d.]+))? (mg|mcg|U)\/kg/); assert.ok(m, k + t); const e = m[3] === "mcg" && f[2].startsWith("mg") ? 1e-3 : 1;
    assert.ok(Math.abs(f[0] - m[1] * e) < 1e-9 && Math.abs(f[1] - (m[2] ?? m[1]) * e) < 1e-9 && f[2].startsWith(e < 1 ? "mg" : m[3]), `${k}: ${t}`);
  }
  assert.equal(P.paraPeso([60, 60, "U en bolo", 4000], 90), "Para 90 kg: 4000 U en bolo"); assert.equal(P.paraPeso([0.05, 0.05, "mg"], 70), "Para 70 kg: 3.5 mg"); assert.equal(P.paraPeso([0.5, 1, "mg"], 70), "Para 70 kg: 35 a 70 mg");
});
test("fichas de la secuencia de intubación", () => {
  const { evaluar } = require("../web/datos.js"), P2 = { sexo: "M", peso: "100", talla: "175" }, f = (id, p, x = {}) => evaluar(CALCS.find(c => c.id === id), {}, p, x).res.filas;
  assert.equal(f("rocuronio", P2)[0][1], "85 mg"); assert.match(f("rocuronio", P2, { c: 10, ok: true })[0][2], /8\.5 mL a 10 mg\/mL/); assert.doesNotMatch(f("rocuronio", P2, { c: 10 })[0][2], /mL a/);
  assert.equal(f("rocuronio", {})[0][1], "1.2 mg/kg"); assert.match(f("rocuronio", { peso: "80" })[0][2], /escribe sexo y talla/);
  assert.equal(f("etomidato", P2)[0][1], "30 mg"); assert.equal(f("succinilcolina", P2)[0][1], "150 mg"); assert.equal(f("succinilcolina", P2)[1][1], "150 mg"); assert.equal(f("succinilcolina", { peso: "40" })[1][1], "120 a 150 mg");
  assert.equal(f("vecuronio", P2)[0][1], "5.6 a 7.1 mg"); assert.equal(f("sugammadex", { peso: "70" })[0][1], "1120 mg"); assert.match(f("sugammadex", { peso: "70" })[0][2], /6 ampollas de 200 mg/); assert.equal(f("lidocaina", { peso: "70" })[0][1], "105 mg"); assert.equal(f("atropina", {})[0][1], "1 mg");
  for (const c of CALCS.filter(c => c.med === "Secuencia de intubación")) { for (const s of c.sig ?? []) assert.ok(CALCS.some(x => x.id === s), s); for (const p of [{}, { peso: "60" }, P2]) for (const x of [{}, { c: 20, ok: true }]) { const z = evaluar(c, {}, p, x).res; if (z) assert.doesNotMatch(JSON.stringify(z), /NaN|undefined|null|Infinity|\.\.|IV IV/, c.id); } }
});
