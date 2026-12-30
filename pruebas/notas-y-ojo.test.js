const test = require("node:test"), assert = require("node:assert/strict"), O = require("../web/oftalmologia.js"), D = require("../web/datos.js");
test("vademécum de oftalmología: fórmulas completas y sin datos raros", () => {
  assert.equal(O.LISTA.length, 36);
  for (const m of O.LISTA) for (const [, f] of O.formulas(m, { ojo: "ojo derecho", horas: "4", dias: "7", frascos: "2" })) { assert.ok(f.startsWith(m[1]) && /#2 (frascos|tubos)/.test(f) && f.includes("ojo derecho") && !/undefined|—/.test(f), m[3]); }
  assert.match(O.formulas(O.LISTA.find(m => /Latan/.test(m[1])))[0][1], /0,005 %.*noche/);
  assert.match(O.formulas(O.LISTA[0])[0][1], /#6 frascos\. Aplicar 1 gota cada 6 horas en ambos ojos\. Tratamiento por 6 meses\./);
});
