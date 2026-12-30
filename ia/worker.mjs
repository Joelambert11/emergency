import { FORMATO } from "./formato.mjs";
/* Con Workers AI, /api/leer pasa una foto a texto y /api/reportar arma el reporte a partir de un texto. Lo demás del sitio son archivos de web/.
   No guarda ni registra nada: ni la foto ni el texto.
   No pide clave: solo atiende a la propia página y con un tope de lecturas por minuto, para que un extraño no gaste rápido el cupo diario. */
export const MODELOS = ["@cf/google/gemma-4-26b-a4b-it", "@cf/meta/llama-4-scout-17b-16e-instruct"]; // si el primero falla, intenta el segundo
export const MAXIMO = 4_000_000; // caracteres de la foto en base64
export const MAXIMO_TEXTO = 60_000;

export const PEDIDO = `Transcribe los resultados de laboratorio o el informe de imagen que se ven en esta foto. Copia, no interpretes.
- Un resultado por línea: nombre del examen, valor y unidad. Ejemplo de forma: NOMBRE valor unidad
- Copia cada número exactamente como se ve, con su punto o coma decimal y con los signos < o >. No redondees, no conviertas y no calcules.
- No copies los valores de referencia ni las marcas de alto o bajo.
- Si aparece la fecha del resultado, ponla antes de sus resultados, sola en una línea: Fecha: dd/mm/aaaa
- Si un valor no se lee con seguridad, escribe [ilegible] en su lugar. Nunca lo adivines ni completes exámenes que no se ven.
- En un informe de imagen, copia el nombre del estudio y el texto completo.
- No copies nombres de personas, documentos, historia clínica, edad, dirección ni teléfonos.
- Responde solo con la transcripción, sin comentarios, sin tablas y sin formato. Si no hay resultados, responde solo: SIN RESULTADOS`;

const responder = (estado, cuerpo) => Response.json(cuerpo, { status: estado, headers: { "Cache-Control": "no-store" } });
/* Segunda barrera: quita líneas de identificación si el modelo las copió. */
const PERSONAL = /^\W*(paciente|nombres?( y apellidos| del paciente| completo)?|apellidos?|documento|identificaci[oó]n|c\.?\s?c\.?|historia( cl[ií]nica)?|h\.?c\.?|edad|tel[eé]fono|direcci[oó]n|fecha de nacimiento|m[eé]dico|doctora?|dra?\.)\s*(n[°ºo.]*\s*)?[:#]/i;
export const limpiar = t => t.replace(/<think>[\s\S]*?<\/think>/g, "").split("\n").map(l => l.replace(/\*\*|^```.*$/g, "").trimEnd()).filter(l => !PERSONAL.test(l)).join("\n").trim();

async function pedir(env, messages, tope) {
  let ultimo;
  for (const modelo of MODELOS) {
    try {
      const r = await env.AI.run(modelo, { messages,
        temperature: 0, ...(modelo.includes("gemma") ? { max_completion_tokens: tope, chat_template_kwargs: { enable_thinking: false } } : { max_tokens: tope }) });
      const o = r?.choices?.[0], t = o?.message?.content ?? r?.response;
      if (typeof t === "string" && limpiar(t)) return { texto: limpiar(t), cortado: o?.finish_reason === "length" || (r?.usage?.completion_tokens ?? 0) >= tope };
      ultimo = new Error("vacio");
    } catch (e) { ultimo = e; if (cupo(e)) break; }
  }
  throw ultimo;
}
const cupo = e => /\b(3036|4006)\b|neurons|daily free/i.test(String(e?.message ?? e));

export default {
  async fetch(q, env) {
    const url = new URL(q.url);
    const lee = url.pathname === "/api/leer", maximo = lee ? MAXIMO : MAXIMO_TEXTO; if (!lee && url.pathname !== "/api/reportar") return new Response("No encontrado", { status: 404 });
    if (q.method !== "POST") return responder(405, { error: "metodo" });
    if (q.headers.get("Origin") !== url.origin) return responder(403, { error: "origen" });
    if (Number(q.headers.get("Content-Length")) > (lee ? maximo : maximo * 3)) return responder(413, { error: "grande" });
    const dato = await q.text();
    if (dato.length > maximo) return responder(413, { error: "grande" });
    if (!lee && !dato.trim()) return responder(400, { error: "vacio" });
    if (lee && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(dato)) return responder(400, { error: "foto" });
    const topes = await Promise.all([env.TOPE_PERSONA?.limit({ key: q.headers.get("CF-Connecting-IP") ?? "nadie" }), env.TOPE_TODOS?.limit({ key: "todos" })]);
    if (topes.some(t => t && !t.success)) return responder(429, { error: "pausa" });
    try { const r = lee ? await pedir(env, [{ role: "user", content: [{ type: "text", text: PEDIDO }, { type: "image_url", image_url: { url: dato, detail: "high" } }] }], 3000)
        : await pedir(env, [{ role: "system", content: FORMATO }, { role: "user", content: `<paraclinicos>\n${dato}\n</paraclinicos>` }], 5000); return /^sin resultados\.?$/i.test(r.texto) ? responder(422, { error: "sin-resultados" }) : responder(200, r); }
    catch (e) { return cupo(e) ? responder(429, { error: "cupo" }) : responder(502, { error: "ia" }); }
  },
};
