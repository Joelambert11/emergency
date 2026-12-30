const test = require("node:test"), assert = require("node:assert/strict"), O = require("../web/oftalmologia.js"), D = require("../web/datos.js");
test("vademécum de oftalmología: fórmulas completas y sin datos raros", () => {
  assert.equal(O.LISTA.length, 36);
  for (const m of O.LISTA) for (const [, f] of O.formulas(m, { ojo: "ojo derecho", horas: "4", dias: "7", frascos: "2" })) { assert.ok(f.startsWith(m[1]) && /#2 (frascos|tubos)/.test(f) && f.includes("ojo derecho") && !/undefined|—/.test(f), m[3]); }
  assert.match(O.formulas(O.LISTA.find(m => /Latan/.test(m[1])))[0][1], /0,005 %.*noche/);
  assert.match(O.formulas(O.LISTA[0])[0][1], /#6 frascos\. Aplicar 1 gota cada 6 horas en ambos ojos\. Tratamiento por 6 meses\./);
});
test("notas del sitio: ids, libretas y espacios válidos", () => {
  const o = require("../web/notas.json"), ls = new Set([...o.libretas.map(l => l.id), "procs", ...D.SISTEMAS.map(s => s[0]).filter(s => !["anest", "palia", "vent", "via"].includes(s))]);
  assert.equal(o.notas.length, 186); assert.equal(new Set(o.notas.map(n => n.id)).size, 186);
  for (const n of o.notas) { assert.ok(/^[\w-]+$/.test(n.id) && n.t && n.c && [n.lib, ...(n.mas ?? [])].every(l => ls.has(l)), n.id); assert.equal(n.c.split("{").length, n.c.split("}").length, n.id); assert.ok(!/\S+@\S+\.\w|contraseñ/i.test(n.c + (n.pie ?? "")), n.id); }
});
test("un título que ya trae la sigla entre paréntesis no se repite", () => {
  const { tituloCompleto: f } = require("../web/siglas.js"), T = "Estado hiperosmolar (EHH)";
  assert.equal(f(T), T); assert.equal(f("Estado hiperosmolar (estado hiperosmolar hiperglucémico (EHH))"), T);
  for (const n of require("../web/notas.json").notas) { const t = f(n.t); assert.equal(f(t), t); assert.ok(!/\([^)]*\(/.test(t), t); }
});
