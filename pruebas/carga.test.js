/* Los archivos comparten un solo espacio de nombres en el navegador: aquí se cargan juntos y en el orden de index.html. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const web = path.join(__dirname, "../web"), orden = [...fs.readFileSync(path.join(web, "index.html"), "utf8").matchAll(/<script[^>]* src="([^"]+)"/g)].map(m => m[1]);
test("carga: todos los archivos juntos, sin error, antes de app.js", () => {
  const c = vm.createContext({ console, URL, setTimeout, clearTimeout }); c.window = c;
  assert.ok(orden.includes("app.js") && orden.includes("reportes.js"));
  for (const f of orden.filter(f => f !== "app.js")) assert.doesNotThrow(() => vm.runInContext(fs.readFileSync(path.join(web, f), "utf8"), c, { filename: f }), f);
});
