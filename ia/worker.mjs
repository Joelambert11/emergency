/* Lee una foto de paraclínicos con Workers AI y devuelve solo el texto. Lo demás del sitio son archivos de web/.
   No guarda ni registra nada: ni la foto, ni el texto, ni la clave.
   Necesita en Cloudflare el secreto CLAVE_IA (12 caracteres o más); la app lo envía en cada lectura para que nadie más gaste el cupo. */
export const MODELOS = ["@cf/google/gemma-4-26b-a4b-it", "@cf/meta/llama-4-scout-17b-16e-instruct"]; // si el primero falla, intenta el segundo
export const MAXIMO = 4_000_000; // caracteres de la foto en base64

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
const huella = async t => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
async function igual(a, b) { const [x, y] = await Promise.all([huella(a), huella(b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0; }

/* Segunda barrera: quita líneas de identificación si el modelo las copió. */
const PERSONAL = /^\W*(paciente|nombres?( y apellidos| del paciente| completo)?|apellidos?|documento|identificaci[oó]n|c\.?\s?c\.?|historia( cl[ií]nica)?|h\.?c\.?|edad|tel[eé]fono|direcci[oó]n|fecha de nacimiento|m[eé]dico|doctora?|dra?\.)\s*(n[°ºo.]*\s*)?[:#]/i;
export const limpiar = t => t.replace(/<think>[\s\S]*?<\/think>/g, "").split("\n").map(l => l.replace(/\*\*|^```.*$/g, "").trimEnd()).filter(l => !PERSONAL.test(l)).join("\n").trim();

async function leer(env, foto) {
  let ultimo;
  for (const modelo of MODELOS) {
    try {
      const r = await env.AI.run(modelo, { messages: [{ role: "user", content: [{ type: "text", text: PEDIDO }, { type: "image_url", image_url: { url: foto, detail: "high" } }] }],
        temperature: 0, ...(modelo.includes("gemma") ? { max_completion_tokens: 3000, chat_template_kwargs: { enable_thinking: false } } : { max_tokens: 3000 }) });
      const o = r?.choices?.[0], t = o?.message?.content ?? r?.response;
      if (typeof t === "string" && limpiar(t)) return { texto: limpiar(t), cortado: o?.finish_reason === "length" || (r?.usage?.completion_tokens ?? 0) >= 3000 };
      ultimo = new Error("vacio");
    } catch (e) { ultimo = e; if (cupo(e)) break; }
  }
  throw ultimo;
}
const cupo = e => /\b(3036|4006)\b|neurons|daily free/i.test(String(e?.message ?? e));

export default {
  async fetch(q, env) {
    const url = new URL(q.url);
    if (url.pathname !== "/api/leer") return new Response("No encontrado", { status: 404 });
    if (q.method !== "POST") return responder(405, { error: "metodo" });
    const origen = q.headers.get("Origin"); if (origen && origen !== url.origin) return responder(403, { error: "origen" });
    if (!env.CLAVE_IA || env.CLAVE_IA.length < 12) return responder(503, { error: "sin-clave" });
    if (!await igual(q.headers.get("X-Clave") ?? "", encodeURIComponent(env.CLAVE_IA))) return responder(401, { error: "clave" });
    if (Number(q.headers.get("Content-Length")) > MAXIMO) return responder(413, { error: "grande" });
    const foto = await q.text();
    if (foto.length > MAXIMO) return responder(413, { error: "grande" });
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(foto)) return responder(400, { error: "foto" });
    try { const r = await leer(env, foto); return /^sin resultados\.?$/i.test(r.texto) ? responder(422, { error: "sin-resultados" }) : responder(200, r); }
    catch (e) { return cupo(e) ? responder(429, { error: "cupo" }) : responder(502, { error: "ia" }); }
  },
};
