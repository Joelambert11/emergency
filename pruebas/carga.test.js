/* Los archivos comparten un solo espacio de nombres en el navegador: aquí se cargan juntos y en el orden de index.html. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const web = path.join(__dirname, "../web"), orden = [...fs.readFileSync(path.join(web, "index.html"), "utf8").matchAll(/<script[^>]* src="([^"]+)"/g)].map(m => m[1]);
test("carga: todos los archivos juntos, sin error, antes de app.js", () => {
  const c = vm.createContext({ console, URL, setTimeout, clearTimeout }); c.window = c;
  assert.ok(orden.includes("app.js") && orden.includes("reportes.js"));
  for (const f of orden.filter(f => f !== "app.js")) assert.doesNotThrow(() => vm.runInContext(fs.readFileSync(path.join(web, f), "utf8"), c, { filename: f }), f);
});
test("ventilación: cada herramienta aparece una sola vez entre el panel, los cálculos y los scores", () => {
  const s = fs.readFileSync(path.join(web, "app.js"), "utf8"), D = require("../web/datos.js"); for (const f of ["scores", "gases", "paraclinica"]) require(`../web/${f}.js`);
  const lee = n => eval(s.match(new RegExp(`\\b${n} = (\\[[^;]*?\\])(;|, [A-Z_a-z]+ =)`))[1]), ids = [...lee("SCORES_VM"), ...lee("PASOS_VM").flatMap(q => q[1]), "gases", "vmpanel"];
  assert.deepEqual([...ids].sort(), D.CALCS.filter(c => c.sis.includes("vent")).map(c => c.id).sort());
});
