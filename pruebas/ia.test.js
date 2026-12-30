const test = require("node:test"), assert = require("node:assert/strict");
const FOTO = "data:image/jpeg;base64,/9j/AAAA";
const cargar = () => import("../ia/worker.mjs");
const pedir = async (env, { ruta = "/api/leer", metodo = "POST", cuerpo = FOTO, origen = "https://sitio.test" } = {}) => (await cargar()).default.fetch(new Request("https://sitio.test" + ruta, { method: metodo, headers: origen ? { Origin: origen } : {}, ...(metodo === "POST" && { body: cuerpo }) }), env);
const ia = f => { const usos = []; return { usos, env: { AI: { run: async (m, x) => { usos.push([m, x]); return f(m, usos.length); } } } }; };
const gemma = (content, finish_reason = "stop") => ({ choices: [{ message: { content }, finish_reason }] });

test("IA: lo que no viene de la página o pasa el tope no gasta cupo", async () => {
  const { usos, env } = ia(() => gemma("SODIO 138"));
  assert.equal((await pedir(env, { origen: "" })).status, 403);
  assert.equal((await pedir({ ...env, TOPE_PERSONA: { limit: async () => ({ success: false }) } })).status, 429);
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

test("IA: el texto se envía sin identificación y da el mismo reporte", () => {
  const { sinIdentidad, reporteDe } = require("../web/reportes.js");
  const t = "Nota 12999001  -  Fecha: 30/12/2026 02:10:15 a.m.  -  Ubicación: Laboratorio\nOrden Medica SAHI:15760001 Numero de Solicitud SAHI:613001\nNombre: EJEMPLO^PACIENTE UNO\nDocumento:2^1000000001\nEstudio: QUIMICA\n** SODIO\n>Resultado: 131\n>Unidades: mmol/L\n-----\nUNO EJEMPLO PACIENTE\nPOTASIO 5.7 mmol/L\nBacteriologa: NOMBRE FICTICIO Reg. 12345678\nTAC DE TORAX\nSe compara con estudio de Ejemplo Paciente Uno, C.C. 1000000001. Sin derrame.\nNombre Ficticio\nMédico radiólogo\nRM 12345678";
  const s = sinIdentidad(t); assert.doesNotMatch(s, /ejemplo|ficticio|\d{6}|ubicaci/i); assert.match(s, /^Fecha: 30\/12\/2026/); assert.match(s, />Resultado: 131/); assert.match(s, /POTASIO 5\.7/);
  assert.match(reporteDe(s, false).texto, /Sodio: 131, Potasio: 5\.7/);
});
test("IA: un número cambiado, omitido o inventado se señala", () => {
  const { compararReportes: c, reporteDe } = require("../web/reportes.js"), t = "28/12/2026\nLeucocitos 7.96 10^3/uL\nSodio 131\nPotasio 5.73\nTAC DE TORAX\nSin derrame pleural.", a = reporteDe(t, false).texto;
  assert.deepEqual(c(a, a, t), { cualis: [], nuevos: [], soloIA: [], faltan: [], lectura: null });
  const b = c(a, a.replace("5.73", "5.37").replace("Sin", "Con"), t); assert.deepEqual(b.nuevos, ["5.37"]); assert.deepEqual(b.faltan, ["28/12 Potasio: 5.73"]); assert.deepEqual(b.lectura, { nuevas: ["con"], faltan: ["sin"] });
  const x = c(a, a.replace("Sodio: 131, Potasio: 5.73", "Sodio: 5.73, Potasio: 131"), t); assert.equal(x.nuevos.length, 0); assert.equal(x.faltan.length, 2); // valores cruzados
});
test("IA: el reporte usa el formato acordado y trata el texto como datos", async () => {
  const { usos, env } = ia(() => gemma("> 28/12/2026:\nElectrolitos: Sodio: 131")), r = await pedir(env, { ruta: "/api/reportar", cuerpo: "SODIO 131" });
  assert.equal(r.status, 200); const m = usos[0][1].messages; assert.equal(m[0].role, "system"); assert.match(m[0].content, /Electrolitos: Sodio/); assert.doesNotMatch(m[0].content, /ionograma/i); assert.match(m[1].content, /SODIO 131/);
  assert.equal((await pedir(env, { ruta: "/api/reportar", cuerpo: " " })).status, 400); assert.equal((await pedir(env, { ruta: "/api/reportar", cuerpo: "a".repeat(60001) })).status, 413);
});
test("IA: pulir solo toca la forma", () => {
  assert.equal(require("../web/reportes.js").pulirIA("coagulación: TP: 14.4\nEtanol: < 10\npH: 7.3\nIMAGEN\n> 28/12/2026:\nTAC de tórax: nódulo de 8.5 mm. sin derrame. Conclusión: normal."), "pH: 7.3\nTP: 14.4\nEtanol: Menor a 10\n\nIMAGEN\n> 28/12/2026:\nTAC de tórax: Nódulo de 8.5 mm. Sin derrame. Conclusión: Normal.");
});
test("IA: una droga inventada se señala", () => {
  const { compararReportes: c } = require("../web/reportes.js"), a = "> 28/12/2026:\nTamizaje de drogas de abuso: MDMA: Detectable";
  assert.deepEqual(c(a, a + ", Fentanilo (FYL): No detectable", "MDMA DETECTABLE").cualis, ["Fentanilo (FYL): No detectable"]);
});
test("IA: la app corrige orden, ortografía, decimales de gases y espacio entre imágenes", () => {
  const { pulirIA, compararReportes, reporteDe } = require("../web/reportes.js"), b = (n, v) => `** ${n}\n>Resultado: ${v}\n>Unidades: \n>Valores de Ref.: \n-----\n`;
  const o = "Nota 1  Fecha: 30/12/2026\nEstudio: GASES ARTERIALES\n" + b("PH", "7.250") + b("PO2", "60.0") + b("PCO2", "52.0") + b("HCO3 ARTERIAL (C)", "22.0") + b("FIO2", "50.0") + "Estudio: COPROSCOPICO\n" + b("CONSISTENCIA", "LIQUIDA") + b("PARASITOS INTESTINALES", "NO SE OBSERVAN PARASITOS EN LA MUETRA");
  const bien = "> 30/12/2026:\nCoproscópico: Consistencia: Líquida, Parásitos intestinales: No se observan parásitos en la muestra\nGases: Arterial, pH: 7.250, PO2: 60.0, PCO2: 52.0, HCO3: 22.0, PaO2/FiO2: 120 (FiO2 50%)", r = reporteDe(o, false).texto;
  assert.equal(r, bien);
  const x = pulirIA("> 30/12/2026:\nGases: Arterial, pH: 7.25, PO2: 60, PCO2: 52, HCO3: 22, PaO2/FiO2: 120 (FiO2 50%)\nCoproscópico: Consistencia: Liquida, Parasitos intestinales: No se observan parasitos en la muetra", r);
  assert.equal(x, bien); assert.deepEqual(compararReportes(r, x, o), { cualis: [], nuevos: [], soloIA: [], faltan: [], lectura: null });
  assert.match(pulirIA("> 30/12/2026:\nGases: Arterial, pH: 7.35", r), /7\.35$/); // un valor distinto no se tapa: lo señala el panel
  assert.equal(pulirIA("IMAGEN\n> 29/12/2026:\nRadiografía de tórax: Normal.\n> 30/12/2026:\nEcografía renal: Normal.\nTomografía de cráneo: Normal."), "IMAGEN\n> 29/12/2026:\nRadiografía de tórax: Normal.\n\n> 30/12/2026:\nEcografía renal: Normal.\n\nTomografía de cráneo: Normal.");
  assert.equal(pulirIA("BUN y creatinina: Crt: 1.1\nIMAGEN\n> 30/12/2026:\nRadiografía de tórax: Normal.\n> 30/12/2026:\nEcografía renal: Normal."), "Crt: 1.1\n\nIMAGEN\n> 30/12/2026:\nRadiografía de tórax: Normal.\n\nEcografía renal: Normal.");
  assert.equal(pulirIA("> 30/12/2026:\nUrocultivo: Escherichia coli\nsensible a gentamicina\nBUN: 14"), "> 30/12/2026:\nBUN: 14\nUrocultivo: Escherichia coli\nsensible a gentamicina");
});
test("IA: un resultado en la fecha equivocada vuelve a la suya", () => {
  const { pulirIA } = require("../web/reportes.js"), r = "> 28/12/2026:\nBUN: 14\n\n> 30/12/2026:\nBUN: 14\nGlicemia: 70";
  assert.equal(pulirIA("> 29/12/2026:\nGlicemia: 70\n\n> 30/12/2026:\nGlicemia: 70", "> 30/12/2026:\nGlicemia: 70"), "> 30/12/2026:\nGlicemia: 70");
  assert.equal(pulirIA(r, r), r); // el mismo valor en dos días de verdad se conserva
  assert.equal(pulirIA("> 29/12/2026:\nGlicemia: 70", "> 30/12/2026:\nGlicemia: 70"), "> 30/12/2026:\nGlicemia: 70");
  assert.equal(pulirIA("> 29/12/2026:\nGlicemia: 71", "> 30/12/2026:\nGlicemia: 70"), "> 29/12/2026:\nGlicemia: 71"); // si no es idéntica no se mueve: lo señala el panel
  assert.equal(pulirIA("> 29/12/2026:\nBUN: 14\n\n> 30/12/2026:\nGlicemia: 70\nIMAGEN\n> 29/12/2026:\nEcografía renal: Normal.", "> 30/12/2026:\nBUN: 14\nGlicemia: 70\n\nIMAGEN\n> 29/12/2026:\nEcografía renal: Normal."), "> 30/12/2026:\nBUN: 14\nGlicemia: 70\n\nIMAGEN\n> 29/12/2026:\nEcografía renal: Normal.")
});
test("IA: la app quita lo no disponible, ordena, une el perfil hepático y divide exacto", () => {
  const { pulirIA } = require("../web/reportes.js"), g = "Gases: Arterial, pH: 7.30, PO2: 63.5, PaO2/FiO2: ";
  const r = "> 30/12/2026:\nGlicemia: 70\n" + g + "227, SatO2/FiO2: 324 (FiO2 28%)";
  assert.equal(pulirIA("> 30/12/2026:\nTroponina: (No disponible)\nElectrolitos: Sodio: No reportado, Potasio: 4.1\nGlicemia: 70\nLactato: 2.0\nParcial de orina: Densidad: 1.030, pH: 6.0\n" + g + "226, SatO2/FiO2: 325 (FiO2 28%)\nPerfil hepático: AST: 118\nLipasa: 1240\nLDH: 200", r),
    "> 30/12/2026:\nElectrolitos: Potasio: 4.1\nGlicemia: 70\nPerfil hepático: AST: 118, Lipasa: 1240\nLDH: 200\nLactato: 2.0\nParcial de orina: Densidad: 1030, pH: 6.0\n" + g + "227, SatO2/FiO2: 324 (FiO2 28%)");
  assert.equal(pulirIA(g + "230 (FiO2 28%)"), g + "227 (FiO2 28%)"); // sin línea de las reglas también se recalcula
  assert.equal(pulirIA("> 29/12/2026:\nTroponina: No disponible\n> 30/12/2026:\nBUN: 14\nIMAGEN\n> 30/12/2026:\nRadiografía de tórax: No disponible.\nEcografía renal: Normal. Conclusión: No disponible."), "> 30/12/2026:\nBUN: 14\n\nIMAGEN\n> 30/12/2026:\nEcografía renal: Normal.");
  assert.equal(pulirIA("Urocultivo: E. coli, antibiograma no disponible todavía"), "Urocultivo: E. coli, antibiograma no disponible todavía");
});
test("IA: rótulos olvidados o cambiados, y un examen que no venía se señala", () => {
  const { pulirIA, compararReportes } = require("../web/reportes.js");
  assert.equal(pulirIA("Hb 9.1, HTO 27.4\nPerfil hepático: Lipasa: 1240\nPerfil lipídico: HbA1c 8.4\nPerfil de hierro: Ferritina 300, TSH: 2.1\nArterial, pH: 7.30, PO2: 63.5"), "Hemograma: Hb 9.1, HTO 27.4\nPerfil hepático: Lipasa: 1240\nPerfil tiroideo: TSH: 2.1\nPerfil de hierro: Ferritina: 300\nHbA1c: 8.4\nGases: Arterial, pH: 7.30, PO2: 63.5");
  const x = "Perfil hepático: AST: 118, Bilirrubina directa: 1.6"; assert.equal(pulirIA(x), x);
  const c = compararReportes("Perfil hepático: Lipasa: 1240", "Perfil hepático: Amilasa: 1240", "Lipasa 1240"); assert.deepEqual(c.cualis, ["Amilasa: 1240"]); assert.deepEqual(c.faltan, ["Lipasa: 1240"]);
});
test("reportador: lo que sigue en proceso no sale y se avisa", () => {
  const { pulirIA, reporteDe } = require("../web/reportes.js"), t = "> 27/12/2026:\nPCR: 16.4\nGases: Arterial, pH: 7.450, PO2: 72.5\nPerfil hepático: AST: 91, Lipasa: 1130\nHemocultivo 1: En proceso\nUrocultivo: Pendiente", y = "> 27/12/2026:\nPerfil hepático: AST: 91, Lipasa: 1130\nPCR: 16.4\nGases: Arterial, pH: 7.450, PO2: 72.5";
  const r = reporteDe(t, false); assert.equal(r.texto, y); assert.match(r.avisos.join(), /Hemocultivo 1: sin resultado/); assert.equal(pulirIA(t, r.texto), y);
  const p = "Hemocultivo 1: Negativo a las 48 horas, en proceso"; assert.equal(pulirIA(p), p); // un resultado parcial se conserva
  assert.equal(pulirIA("BUN: 14\nCoproscópico: No disponible"), "BUN: 14");
  const i = "IMAGEN\n> 27/12/2026:\nTomografía de cráneo: Sin lesiones. Valoración por neurocirugía pendiente."; assert.equal(pulirIA(i), i);
});
test("IA: un absoluto calculado vuelve al del laboratorio", () => {
  const { pulirIA } = require("../web/reportes.js"), r = "> 27/12/2026:\nHemograma: Leucocitos: 21.300, N 82.1% (17.500), E 1.2% (300)";
  assert.equal(pulirIA(r.replace("(300)", "(256)").replace("17.500", "17.487"), r), r);
  const x = r.replace("E 1.2% (300)", "E 1.3% (277)"); assert.equal(pulirIA(x, r), x); // otro porcentaje no se toca: lo señala el panel
});
