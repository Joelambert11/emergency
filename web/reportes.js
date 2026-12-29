/* Reportador: recibe el texto pegado y arma un reporte ordenado, sin internet.
   Reglas: nunca inventa unidades, nunca descarta un resultado dudoso (lo deja tal como venía)
   y muestra aparte las líneas de identificación o encabezado que omite.
   Para agregar un examen: [nombre, [formas de escribirlo en minúscula y sin tildes], negativo permitido]. */
const EXAMENES = {
  "Hemograma": [["Leucocitos", ["recuento de leucocitos", "leucocitos totales", "leucocitos", "globulos blancos", "leucos", "leu", "wbc"]], ["Neutrófilos absolutos", ["neutrofilos absolutos", "neutrofilos abs", "neutrofilos #", "neu #", "neut#", "neu#"]], ["Neutrófilos", ["neutrofilos segmentados", "neutrofilos", "neutros", "neut", "neu", "pmn"]], ["Linfocitos absolutos", ["linfocitos absolutos", "linfocitos abs", "linfocitos #", "lin #", "lymph#", "lin#"]], ["Linfocitos", ["linfocitos", "linfos", "lymph", "lin"]], ["Monocitos", ["monocitos"]], ["Eosinófilos", ["eosinofilos"]], ["Basófilos", ["basofilos"]], ["Cayados", ["cayados", "bandas"]], ["Eritrocitos", ["recuento de eritrocitos", "recuento de globulos rojos", "globulos rojos", "eritrocitos", "rbc"]], ["Hemoglobina", ["hemoglobina", "hgb", "hb"]], ["Hematocrito", ["hematocrito", "hto", "hct"]], ["VCM", ["volumen corpuscular medio", "vcm", "mcv"]], ["HCM", ["hemoglobina corpuscular media", "hcm", "mch"]], ["CHCM", ["chcm", "mchc"]], ["RDW", ["rdw-cv", "rdw", "ade"]], ["Plaquetas", ["recuento de plaquetas", "plaquetas", "plt", "plq"]]],
  "Función renal y electrolitos": [["Creatinina", ["creatinina", "creat", "crea", "cr"]], ["BUN", ["nitrogeno ureico", "bun"]], ["Urea", ["urea"]], ["TFG", ["tasa de filtracion glomerular", "tfg", "egfr"]], ["Sodio", ["sodio", "na+", "na"]], ["Potasio", ["potasio", "k+", "k"]], ["Cloro", ["cloruro", "cloro", "cl-", "cl"]], ["Calcio iónico", ["calcio ionico", "calcio ionizado", "ca++", "ica"]], ["Calcio", ["calcio total", "calcio", "ca"]], ["Magnesio", ["magnesio", "mg"]], ["Fósforo", ["fosforo"]]],
  "Gases": [["pH", ["ph"]], ["pCO₂", ["paco2", "pco2"]], ["pO₂", ["pao2", "po2"]], ["HCO₃", ["bicarbonato", "hco3-", "hco3"]], ["Base exceso", ["exceso de base", "base exceso", "be"], true], ["SaO₂", ["saturacion de oxigeno", "sato2", "sao2", "so2"]], ["FiO₂", ["fio2"]], ["Lactato", ["acido lactico", "lactato"]], ["PaFi", ["pao2/fio2", "pafi"]]],
  "Metabólico": [["Glucemia", ["glucosa en suero", "glucemia", "glicemia", "glucosa", "glu"]], ["HbA1c", ["hemoglobina glicosilada", "hemoglobina glicada", "hba1c"]], ["TSH", ["tsh"]], ["Colesterol total", ["colesterol total"]], ["Triglicéridos", ["trigliceridos"]], ["Ácido úrico", ["acido urico"]]],
  "Perfil hepático y páncreas": [["AST", ["aspartato aminotransferasa", "transaminasa oxalacetica", "tgo/ast", "ast/tgo", "ast", "tgo", "got"]], ["ALT", ["alanino aminotransferasa", "transaminasa piruvica", "tgp/alt", "alt/tgp", "alt", "tgp", "gpt"]], ["Fosfatasa alcalina", ["fosfatasa alcalina"]], ["GGT", ["gamma glutamil transferasa", "ggt"]], ["Bilirrubina total", ["bilirrubina total", "bilirrubinas totales", "bt"]], ["Bilirrubina directa", ["bilirrubina directa", "bd"]], ["Bilirrubina indirecta", ["bilirrubina indirecta", "bi"]], ["Albúmina", ["albumina", "alb"]], ["Proteínas totales", ["proteinas totales"]], ["LDH", ["deshidrogenasa lactica", "ldh"]], ["Lipasa", ["lipasa"]], ["Amilasa", ["amilasa"]]],
  "Coagulación": [["PT", ["tiempo de protrombina", "pt", "tp"]], ["INR", ["inr"]], ["PTT", ["tiempo parcial de tromboplastina", "aptt", "ttpa", "ptt", "tpt"]], ["Fibrinógeno", ["fibrinogeno"]], ["Dímero D", ["dimero-d", "dimero d"]]],
  "Cardíacos": [[null, ["troponina i ultrasensible", "troponina t ultrasensible", "troponina i de alta sensibilidad", "troponina t de alta sensibilidad", "troponina ultrasensible", "troponina i", "troponina t", "troponina"]], ["NT-proBNP", ["nt-probnp", "nt probnp", "probnp"]], ["BNP", ["bnp"]], ["CK-MB", ["ck-mb", "ck mb", "ckmb"]], ["CK total", ["creatina quinasa", "ck total", "cpk", "ck"]]],
  "Infección e inflamación": [["PCR", ["proteina c reactiva", "pcr"]], ["Procalcitonina", ["procalcitonina", "pct"]], ["VSG", ["velocidad de sedimentacion", "vsg"]], ["VIH", ["vih 1 y 2", "vih 1/2", "vih"]], ["Prueba treponémica", ["prueba treponemica", "treponema pallidum", "sifilis"]], ["VDRL", ["vdrl"]], ["HBsAg", ["antigeno de superficie hepatitis b", "hbsag"]], ["Anti-VHC", ["hepatitis c", "anti-vhc", "anti vhc"]], ["Dengue NS1", ["dengue ns1", "ns1"]], ["Dengue IgM", ["dengue igm"]], ["Dengue IgG", ["dengue igg"]]],
  "Embarazo": [["Prueba de embarazo", ["prueba de embarazo", "gravindex"]], ["BHCG", ["gonadotropina corionica", "beta hcg", "b-hcg", "bhcg", "hcg"]]],
  "Uroanálisis": [["Color", ["color"]], ["Aspecto", ["aspecto"]], ["Densidad", ["densidad"]], ["Nitritos", ["nitritos"]], ["Esterasa leucocitaria", ["esterasa leucocitaria"]], ["Urobilinógeno", ["urobilinogeno"]], ["Bacterias", ["bacterias"]], ["Células epiteliales", ["celulas epiteliales"]], ["Moco", ["moco"]], ["Cilindros", ["cilindros"]], ["Cristales", ["cristales"]]],
};
/* Nombres que en sangre significan otra cosa: solo valen dentro de un uroanálisis. */
const EN_ORINA = [["pH", ["ph"]], ["Proteínas", ["proteinas"]], ["Glucosa", ["glucosa"]], ["Cetonas", ["cuerpos cetonicos", "cetonas"]], ["Bilirrubina", ["bilirrubina"]], ["Sangre", ["sangre", "hemoglobina"]], ["Leucocitos", ["leucocitos"]], ["Hematíes", ["hematies", "eritrocitos", "globulos rojos"]]];
const indice = (g, xs) => xs.flatMap(([n, as, neg]) => as.map(a => ({ g, n, a, neg }))).sort((x, y) => y.a.length - x.a.length);
const SANGRE = indiceTotal(), ORINA = indice("Uroanálisis", EN_ORINA.concat(EXAMENES["Uroanálisis"]));
function indiceTotal() { return Object.entries(EXAMENES).flatMap(([g, xs]) => indice(g, xs)).sort((x, y) => y.a.length - x.a.length); }

/* Quita tildes sin cambiar la longitud, para poder recortar el texto original. */
const plano = t => Array.from(t, c => { const x = c.normalize("NFD")[0].toLowerCase(); return x.length === c.length ? x : c; }).join("");
const NUM = String.raw`\d(?:[\d.,]*\d)?`;
const CUALI = String.raw`(?:no reactiv[oa]|reactiv[oa]|no detectad[oa]|detectad[oa]|negativ[oa]|positiv[oa]|indeterminad[oa]|normal|ausentes?|presentes?|escas[oa]s?|moderad[oa]s?|abundantes?|trazas|amarill[oa](?: (?:clar|oscur)[oa])?|ambar|transparente|limpid[oa]|(?:ligeramente )?turbi[oa]|hematuric[oa]|\+{1,4})(?![a-z])`;
const UNIDAD = String.raw`(?:%|(?:x\s*)?10\s*(?:\^|\*|e)?\s*[369³⁶⁹]\s*\/\s*(?:mm3|mm³|[uµμ]?l)|(?:x|por|\/)\s*campo|(?:x|por)\s*(?:mm3|mm³)|(?:[a-zµμ]{1,5}|cel|celulas)?\/(?:min\/1[.,]73\s*m[2²]|mm3|mm³|[a-zµμ]{1,3})(?:\s*(?:feu|ddu))?|mm\s?hg|torr|segundos|seg|mil|fl|pg|s|u)(?![a-z0-9])`;
const RANGO = String.raw`(?:[(\[]\s*)?(?:(?:${NUM}|-\s*${NUM})\s*(?:-|–|a|hasta)\s*[-+]?${NUM}|(?:<|>|≤|≥|<=|>=|hasta|menor (?:de|a)|mayor (?:de|a))\s*${NUM})\s*[)\]]?`;
const re = (s, f = "") => new RegExp("^" + s, f);
const R_UNI = re(UNIDAD), R_RAN = re(RANGO), R_CUALI = re(CUALI), R_BANDERA = /^(?:(alto|elevado|high|h|↑)|(bajo|low|l|↓)|(\*+))(?![a-z0-9])/;
const R_RELLENO = /^(?:[\s|;,.:()[\]]+|(?:valores? de referencia|valor de ref|rango(?: de referencia)?|referencia|ref|vr|v\.r)(?![a-z]))/;
const R_CAMPO = re(String.raw`(${NUM}\s*-\s*${NUM}|${NUM})\s*((?:x|por|\/)\s*campo)(?![a-z])`);

/* Lee uno o varios "examen valor unidad" seguidos. Devuelve null si algo de la línea no se entiende. */
function leerLinea(linea, orina) {
  const t = plano(linea), res = []; let i = 0;
  const salta = r => { const m = r.exec(t.slice(i)); if (m) i += m[0].length; return m; };
  salta(/^[\s•\-–*·,;|]+/);
  while (i < t.length) {
    const resto = t.slice(i), ex = (orina ? ORINA : []).concat(SANGRE).find(e => resto.startsWith(e.a) && !/^[a-z0-9]/.test(resto.slice(e.a.length)));
    if (!ex) return null;
    const nombre = ex.n ?? linea.slice(i, i + ex.a.length); i += ex.a.length;
    let unidad = "", marca = "", valor, g = ex.g;
    const par = salta(/^\s*\(([^)]*)\)/);
    if (par && R_UNI.exec(par[1])?.[0] === par[1]) unidad = linea.slice(i - par[1].length - 1, i - 1);
    else if (par && !/^[a-z\s.\-\/]*$/.test(par[1])) return null;
    salta(/^\s+(?:en suero|serico|serica|automatizado|total)(?![a-z])/);
    if (salta(/^\s*%(?=\s*[:=|\s]\s*\d)/)) unidad = "%";
    salta(ex.neg ? /^[\s:=|.]+/ : /^[\s:=|.]+(?:[-–]+\s+)?/);
    let m = salta(R_CAMPO);
    if (m) { valor = m[1]; unidad = "por campo"; g = "Uroanálisis"; }
    else if ((m = salta(R_CUALI))) valor = linea.slice(i - m[0].length, i);
    else if ((m = salta(re(String.raw`[<>≤≥]?=?\s*${ex.neg ? "[-+]?\\s*" : ""}${NUM}`)))) {
      valor = m[0].replace(/\s/g, "");
      if (/^\s*(?:-|–|\/|a\s|hasta\s)\s*\d/.test(t.slice(i)) || /^[a-z]*\d/.test(t.slice(i))) return null; // era un rango, una fecha o algo dudoso
    } else return null;
    let vistoRango = false;
    for (;;) {
      if (salta(R_RELLENO)) continue;
      const u = R_UNI.exec(t.slice(i)), b = R_BANDERA.exec(t.slice(i));
      if (b && !u) { i += b[0].length; marca = b[1] ? " (alto)" : b[2] ? " (bajo)" : "*"; continue; }
      if (u) { const x = linea.slice(i, i + u[0].length); if (unidad && plano(unidad) !== plano(x) && !vistoRango) return null; unidad ||= x; i += u[0].length; continue; }
      if (!vistoRango && salta(R_RAN)) { vistoRango = true; continue; }
      if (vistoRango === false && /^(?:negativ|no reactiv|no detectad|ausente|normal)/.test(t.slice(i)) && salta(R_CUALI)) { vistoRango = true; continue; }
      break;
    }
    const n = Number(valor.replace(",", "."));
    if (nombre === "pH" && n < 6.8) g = "Uroanálisis";
    if (g === "Uroanálisis" && nombre === "Leucocitos" && /mm|10|\/[uµμ]?l/i.test(unidad)) g = "Hemograma";
    res.push({ g, n: nombre, v: valor, u: unidad.replace(/\s+/g, " ").replace(/^x campo|^\/ ?campo/i, "por campo"), marca });
  }
  return res.length ? res : null;
}
/* Una línea que solo trae unidad, rango o bandera: continuación de la anterior en los PDF. */
const soloExtra = l => { let t = plano(l).trim(); if (!t) return false; for (let k = 0; t && k < 9; k++) { const m = R_RELLENO.exec(t) ?? R_UNI.exec(t) ?? R_RAN.exec(t) ?? R_BANDERA.exec(t); if (!m) return false; t = t.slice(m[0].length); } return !t; };
const soloNombre = l => { const t = plano(l).trim().replace(/\s*\([^)]*\)$/, "").replace(/[\s:.]+$/, ""); return SANGRE.concat(ORINA).some(e => e.a === t); };

const R_IDENT = /^(?:(?:nombres?|apellidos?|paciente|documento|identificacion|cedula|c\.?c\.?|edad|sexo|genero|eps|entidad|aseguradora|telefono|direccion|correo|fecha de nacimiento|fecha (?:de )?impresion|medico|profesional|solicita(?:do|nte)?|servicio|cama|habitacion|sede|pagina|bacteriolog[oa]|firma|registro|validado|historia clinica|historia|hc|n[ou]mero|orden|ingreso)(?![a-z])[^:]{0,25}:)/;
const R_ENCAB = /^(?:examen(?:es)?|prueba|analito|parametro|resultados?|unidad(?:es)?|valor(?:es)?(?: de referencia)?|referencia|rango|laboratorio clinico|metodo|[\s|\-_=*:.\/])+$/;
const R_GRUPO = /^(hemograma(?: completo| tipo [iv]+| i[iv]*)?|cuadro hematico(?: completo)?|quimica sanguinea|quimica|electrolitos|funcion renal|perfil hepatico|perfil lipidico|coagulacion|tiempos de coagulacion|pruebas de coagulacion|inmunologia|hematologia|gases (?:arteriales|venosos)|gasometria(?: arterial| venosa)?|uroanalisis|parcial de orina|examen de orina|orina|sedimento(?: urinario)?|examen (?:fisico|quimico|microscopico))\s*:?$/;
const R_FECHA = /^(?:fecha[^:\d]{0,30}:?\s*)?((?:\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{4}-\d{2}-\d{2})(?:[\sT,-]+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s?m\.?)?)?)\s*:?$/i;

function analizar(texto) {
  const ls = String(texto ?? "").split(/\r?\n/).map(l => l.replace(/\t/g, " | ").replace(/[ \u00a0]+/g, " ").trim()).filter(Boolean);
  const omitidas = [], bloques = [{ fecha: "", labs: [], txt: [] }]; let orina = false, gases = "Gases", b = bloques[0];
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i], t = plano(l), f = R_FECHA.exec(t);
    if (R_IDENT.test(t) && !(/^historia/.test(t) && !/\d{4}/.test(t))) { omitidas.push(l); continue; }
    if (f) { if (b.labs.length || b.txt.length) bloques.push(b = { fecha: "", labs: [], txt: [] }); if (b.fecha) omitidas.push(l); else b.fecha = f[1].toLowerCase(); orina = false; gases = "Gases"; continue; }
    if (R_ENCAB.test(t)) { omitidas.push(l); continue; }
    /* "Hemograma: Hb 9,5, ..." en una sola línea */
    const c = /^([^:]{4,30}):\s*(\S.*)$/.exec(l), pre = c && R_GRUPO.test(plano(c[1])) ? c[1] : R_GRUPO.test(t) ? l : "";
    if (pre) { const p = plano(pre); orina = /orina|uroan|sediment|examen (?:fisico|quimico|microscopico)/.test(p); if (/gas/.test(p)) gases = /arterial/.test(p) ? "Gases arteriales" : /venos/.test(p) ? "Gases venosos" : "Gases"; if (pre === l) continue; }
    let linea = pre ? c[2] : l, xs = leerLinea(linea, orina);
    if (!xs && soloNombre(linea) && ls[i + 1]) { xs = leerLinea(linea + " " + ls[i + 1], orina); if (xs) linea += " " + ls[++i]; }
    if (xs) {
      while (ls[i + 1] && soloExtra(ls[i + 1])) { const m = leerLinea(linea + " " + ls[i + 1], orina); if (!m) break; xs = m; linea += " " + ls[++i]; }
      if (xs.some(x => ["Densidad", "Color", "Aspecto"].includes(x.n))) orina = true; else if (xs.some(x => x.g !== "Uroanálisis")) orina = false;
      b.labs.push(...xs.map(x => (x.g === "Gases" ? { ...x, g: gases } : x)));
    } else { b.txt.push(l); }
  }
  return { bloques: bloques.filter(x => x.labs.length || x.txt.length), omitidas, n: bloques.reduce((a, x) => a + x.labs.length, 0) };
}
/* µ queda igual: en mayúscula se ve como M y µg pasaría por mg. */
const mayusculas = t => t.split(/([µμ])/).map((x, i) => (i % 2 ? "µ" : x.toUpperCase())).join("");
function pafiDe(xs) {
  const v = n => { const h = xs.filter(x => x.n === n); return h.length === 1 ? Number(h[0].v.replace(",", ".")) : NaN; };
  let f = v("FiO₂"); if (f > 1) f /= 100; const p = v("pO₂");
  return p > 0 && f >= 0.21 && f <= 1 && !xs.some(x => x.n === "PaFi") ? Math.round(p / f) : null;
}
function reporteDe(texto, may) {
  const M = may ? mayusculas : x => x, V = may ? mayusculas : x => x.replace(/\b(NO |DÉBILMENTE |DEBILMENTE )?(REACTIV[OA]|POSITIV[OA]|NEGATIV[OA]|INDETERMINAD[OA]|AUSENTES?|NORMAL|ESCAS[OA]S?|TURBI[OA]|AMARILL[OA])\b/g, w => w.toLowerCase()), a = analizar(texto), orden = Object.keys(EXAMENES);
  const pos = g => orden.indexOf(g.startsWith("Gases") ? "Gases" : g);
  const t = a.bloques.map(b => {
    const gs = [...new Set(b.labs.map(x => x.g))].sort((x, y) => pos(x) - pos(y));
    const filas = gs.map(g => { const xs = b.labs.filter(x => x.g === g), pf = g.startsWith("Gases") && g !== "Gases venosos" ? pafiDe(xs) : null;
      return `${M(g)}: ${xs.map(x => `${M(x.n)} ${V(x.v)}${x.u ? (x.u === "%" ? "" : " ") + x.u : ""}${M(x.marca)}`).concat(pf ? [`${M("PaFi calculada")} ${pf}`] : []).join(", ")}.`; });
    const cab = filas.length ? [M("Paraclínicos") + (b.fecha ? ` (${b.fecha})` : "") + ":"] : b.fecha ? [b.fecha] : [];
    return [...cab, ...filas, ...(filas.length && b.txt.length ? [""] : []), ...b.txt.map(x => x.replace(/ \| /g, " ")).map(may ? M : x => minusculas(x, true))].join("\n");
  }).join("\n\n");
  return { texto: t, omitidas: a.omitidas, n: a.n };
}
/* Pasa a minúscula un texto escrito todo en mayúscula. Conserva encabezados, siglas y códigos como L4 o SpO2. Con "todo", también las líneas cortas. */
const SIGLAS = new Set("ABCDE ACV AINES ALT AST AVDI BUN DAI DM ECG EKG EPOC ETCO EV FC FR FV GCS HTA IAM IM INR IOT IV LCR PAD PAM PAS PCR PTT RCP RM RX SC SDRA SNC SNG SV TA TAC TAD TAM TAS TCE TEP TP TV TVP UCI VIH VMI VMNI VO VD VI AD AI FEVI TAPSE PSAP LSD LID LSI LII UH AP PA RADS VDRL RPR ANA ANCA DNA RNA PCR HCG BHCG HCV HBV VPH TSH T4 IGG IGM IGA NS1 BK KOH".split(" "));
const FORMAS = { mmhg: "mmHg", cmh2o: "cmH2O", meq: "mEq", ml: "mL", dl: "dL", kcal: "kcal", spo2: "SpO2", fio2: "FiO2", pao2: "PaO2", paco2: "PaCO2", ph: "pH", glasgow: "Glasgow", prolene: "Prolene", vicryl: "Vicryl" };
const enMayuscula = (t, min = 20) => { const l = t.match(/\p{L}/gu) ?? []; return l.length > min && l.filter(c => c !== c.toLowerCase()).length / l.length > .8; };
const minusculas = (t, todo) => t.split("\n").map(l => {
  if (!enMayuscula(l, todo ? 4 : 20) || /^\W*[.:=*#-]{3}/.test(l) || !todo && l.trim().length <= 60 && !/[.,;]/.test(l)) return l;
  return l.replace(/[\p{L}\d]+/gu, w => FORMAS[w.toLowerCase()] ?? (SIGLAS.has(w) || /^\p{Lu}+\d/u.test(w) ? w : w.toLowerCase()))
    .replace(/(^[^\p{L}\d]*|[.!?:]\s+)(\p{Ll})(?!H\b)/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b(bi|ti|pi|li|lung)-RADS/gi, w => w.toUpperCase());
}).join("\n");
if (typeof module !== "undefined") module.exports = { analizar, reporteDe, mayusculas, minusculas, enMayuscula, leerLinea };
