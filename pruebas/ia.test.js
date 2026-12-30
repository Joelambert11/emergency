const test = require("node:test"), assert = require("node:assert/strict");
const FOTO = "data:image/jpeg;base64,/9j/AAAA", CLAVE = "clave-de-prueba-ñ";
const cargar = () => import("../ia/worker.mjs");
const pedir = async (env, { ruta = "/api/leer", metodo = "POST", clave = CLAVE, cuerpo = FOTO, origen } = {}) => (await cargar()).default.fetch(new Request("https://sitio.test" + ruta, { method: metodo, headers: { "X-Clave": encodeURIComponent(clave), ...(origen && { Origin: origen }) }, ...(metodo === "POST" && { body: cuerpo }) }), env);
const ia = f => { const usos = []; return { usos, env: { CLAVE_IA: CLAVE, AI: { run: async (m, x) => { usos.push([m, x]); return f(m, usos.length); } } } }; };
const gemma = (content, finish_reason = "stop") => ({ choices: [{ message: { content }, finish_reason }] });

test("IA: sin la clave correcta no se gasta cupo", async () => {
  const { usos, env } = ia(() => gemma("SODIO 138"));
  assert.equal((await pedir(env, { clave: "otra-clave-larga" })).status, 401);
  assert.equal((await pedir({ ...env, CLAVE_IA: undefined }, { clave: "undefined" })).status, 503);
  assert.equal((await pedir({ ...env, CLAVE_IA: "corta" }, { clave: "corta" })).status, 503);
  assert.equal((await pedir(env, { origen: "https://otro.test" })).status, 403);
  assert.equal((await pedir(env, { cuerpo: "https://otro.test/foto.jpg" })).status, 400);
  assert.equal((await pedir(env, { cuerpo: FOTO + "A".repeat(4e6) })).status, 413);
  assert.equal((await pedir(env, { metodo: "GET" })).status, 405);
  assert.equal((await pedir(env, { ruta: "/no-existe.js" })).status, 404);
  assert.equal(usos.length, 0);
});
test("IA: devuelve el texto sin datos de identificación", async () => {
  const { usos, env } = ia(() => gemma("```\nPaciente: Persona Ficticia\nC.C. 123: 4\nDocumento: 123\nFecha: 29/12/2026\n**SODIO** 138 mmol/L\nNOMBRE EXAMEN\n```"));
  const r = await pedir(env, { origen: "https://sitio.test" }), d = await r.json();
  assert.equal(r.status, 200); assert.equal(r.headers.get("Cache-Control"), "no-store"); assert.equal(d.cortado, false);
  assert.match(d.texto, /^Fecha: 29\/12\/2026\nSODIO 138 mmol\/L\nNOMBRE EXAMEN$/m); assert.doesNotMatch(d.texto, /Ficticia|Documento/);
  assert.equal(usos[0][1].messages[0].content[1].image_url.url, FOTO);
});
test("IA: si el primer modelo falla usa el segundo; sin cupo no insiste", async () => {
  const a = ia((m, n) => { if (n === 1) throw new Error("3040: Capacity temporarily exceeded"); return { response: "SODIO 138" }; });
  assert.equal((await (await pedir(a.env)).json()).texto, "SODIO 138"); assert.equal(a.usos.length, 2);
  const b = ia(() => { throw new Error("4006: you have used up your daily free allocation of 10,000 neurons"); });
  assert.equal((await pedir(b.env)).status, 429); assert.equal(b.usos.length, 1);
  assert.equal((await pedir(ia(() => gemma("")).env)).status, 502);
  assert.equal((await pedir(ia(() => gemma("SIN RESULTADOS")).env)).status, 422);
  assert.equal((await (await pedir(ia(() => gemma("SODIO 138", "length")).env)).json()).cortado, true);
});
test("IA: lo ilegible no entra como valor", () => {
  const r = require("../web/reportes.js").reporteDe("Fecha: 29/12/2026\nSODIO 138 mmol/L\nPOTASIO [ilegible] mmol/L", false);
  assert.match(r.texto, /Sodio: 138$/m); assert.deepEqual(r.dudas, ["POTASIO [ilegible] mmol/L"]);
});
