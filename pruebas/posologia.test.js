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
