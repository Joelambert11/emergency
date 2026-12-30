/* Reportador: recibe el texto pegado (SAHI/LABCORE, PDF o texto corrido) y arma el reporte con el formato de Joe, sin internet.
   Reglas: sin unidades ni rangos, nada inventado y nada perdido en silencio: lo que no entra al reporte sale en "omitidas" o "dudas",
   y lo que conviene verificar, en "avisos". Lo dudoso pero con números queda en el reporte tal como venía.
   Para agregar un examen: [nombre, [formas de escribirlo en minúscula y sin tildes], negativo permitido]. El orden de los grupos es el del reporte. */
const EXAMENES = {
  hemo: [["Leucocitos", ["recuento de leucocitos", "recuento de globulos blancos", "recuento de blancos", "leucocitos totales", "leucocitos", "globulos blancos", "leucos", "leu", "wbc"]], ["N#", ["neutrofilos absolutos", "neutrofilos abs", "neutrofilos #", "neu #", "neut#", "neu#"]], ["N", ["neutrofilos segmentados", "neutrofilos", "neutros", "neut", "neu", "pmn"]], ["L#", ["linfocitos absolutos", "linfocitos abs", "linfocitos #", "lin #", "lymph#", "lin#"]], ["L", ["linfocitos", "linfos", "lymph", "lin"]], ["M#", ["monocitos absolutos", "monocitos abs", "monocitos #", "mon#", "mono#"]], ["M", ["monocitos", "mono"]], ["E#", ["eosinofilos absolutos", "eosinofilos abs", "eosinofilos #", "eos#", "eo#"]], ["E", ["eosinofilos", "eos"]], ["Cayados", ["cayados", "bandas"]], ["Hb", ["hemoglobina", "hgb", "hb"]], ["VCM", ["volumen corpuscular medio", "vcm", "mcv"]], ["HCM", ["hemoglobina corpuscular media", "hcm", "mch"]], ["HTO", ["hematocrito", "hto", "hct"]], ["PLQ", ["recuento de plaquetas", "plaquetas", "plt", "plq"]]],
  renal: [["BUN", ["nitrogeno ureico (bun)", "nitrogeno ureico", "bun"]], ["Urea", ["urea"]], ["Crt", ["creatinina en suero u otros fluidos", "creatinina", "creat", "crea", "crt", "cr"]], ["TFG", ["tasa de filtracion glomerular", "tfg", "egfr"]]],
  tropo: [["Troponina", ["troponina i ultrasensible", "troponina t ultrasensible", "troponina i de alta sensibilidad", "troponina t de alta sensibilidad", "troponina ultrasensible", "troponina i", "troponina t", "troponina"]]],
  iono: [["Sodio", ["sodio", "na+", "na"]], ["Cloro", ["cloruro", "cloro", "cl-", "cl"]], ["Potasio", ["potasio", "k+", "k"]], ["Magnesio", ["magnesio", "mg"]], ["Calcio iónico", ["calcio ionico", "calcio ionizado", "ca++", "ica"]], ["Calcio", ["calcio total", "calcio", "ca"]], ["Fósforo", ["fosforo"]]],
  gluc: [["Glicemia", ["glucosa en suero", "glucemia", "glicemia", "glucosa", "glu"]]],
  lact: [["Lactato", ["acido lactico", "lactato", "lac"]]],
  pcr: [["PCR", ["proteina c reactiva", "pcr"]]],
  coag: [["TP", ["tiempo de protrombina", "tiempo de protrombin", "pt", "tp"]], ["cTP", ["control dia pt", "control dia tp", "control tp", "control pt", "tp control", "pt control"]], ["INR", ["inr"]], ["TPT", ["tiempo parcial de tromboplastina", "tiempo de tromboplastina", "tiempo de tromboplas", "aptt", "ttpa", "ptt", "tpt"]], ["cTPT", ["control dia ptt", "control dia tpt", "control tpt", "control ptt", "tpt control", "ptt control"]], ["control", ["control"]], ["Fibrinógeno", ["fibrinogeno"]]],
  dimero: [["Dímero D", ["dimero-d", "dimero d"]]],
  etanol: [["Etanol", ["alcohol etilico", "etanol", "alcoholemia"]]],
  drogas: [],
  emb: [["Prueba de embarazo", ["prueba de embarazo en suero", "prueba de embarazo en orina", "prueba de embarazo", "p embarazo. eia", "p. embarazo. eia", "p. embarazo eia", "p embarazo eia", "p. embarazo", "p embarazo", "test de embarazo", "embarazo eia", "gravindex"]], ["BHCG", ["gonadotropina corionica", "beta hcg", "b-hcg", "bhcg", "hcg"]]],
  uro: [["Aspecto", ["aspecto"]], ["Color", ["color"]], ["Densidad", ["densidad"]], ["Esterasa leucocitaria", ["esterasa leucocitaria"]], ["Nitritos", ["nitritos"]], ["Glucosa", ["glucosa en orina"]], ["Cuerpos cetónicos", ["cuerpos cetonicos", "cetonas"]], ["Urobilinógeno", ["urobilinogeno"]], ["Ácido ascórbico", ["acido ascorbico"]]],
  sed: [["Hematíes", ["hematies"]], ["Células escamosas", ["celulas escamosas"]], ["Células epiteliales", ["celulas epiteliales"]], ["Bacterias", ["bacterias"]], ["Moco", ["moco"]], ["Cilindros", ["cilindros"]], ["Cristales", ["cristales"]], ["Uratos amorfos", ["uratos amorfos"]]],
  copro: [],
  gases: [["pH", ["ph"]], ["PO2", ["pao2", "po2"]], ["PCO2", ["paco2", "pco2"]], ["HCO3c", ["hco3 arterial (c)", "hco3 venoso (c)", "hco3 (c)", "hco3(c)"]], ["HCO3s", ["hco3 venoso std", "hco3 arterial std", "hco3 std"]], ["HCO3", ["bicarbonato", "hco3-", "hco3"]], ["Sat", ["saturacion de oxigeno", "%so2c", "so2c", "sato2", "sao2", "so2"]], ["FiO2", ["fio2"]], ["PaFi", ["pao2/fio2", "pafi"]], ["SaFi", ["sato2/fio2", "safi"]]],
  hepat: [["AST", ["aspartato aminotransferasa", "aspartato amino transferasa", "asparto amino transferrasa", "asparto amino transf", "transaminasa oxalacetica", "tgo/ast", "ast/tgo", "ast", "tgo", "got"]], ["ALT", ["alanino aminotransferasa", "alanino amino transferrasa", "alanino amino transferasa", "alanino amino transf", "transaminasa piruvica", "tgp/alt", "alt/tgp", "alt", "tgp", "gpt"]], ["Fosfatasa alcalina", ["fosfatasa alcalina"]], ["GGT", ["gamma glutamil transferasa", "gamma glutamil", "ggt"]], ["Bilirrubina total", ["bilirrubina total", "bilirrubinas totales", "bt"]], ["Bilirrubina directa", ["bilirrubina directa", "bd"]], ["Bilirrubina indirecta", ["bilirrubina indirecta", "bilirrubina indirect", "bi"]], ["Albúmina", ["albumina", "alb"]], ["Proteínas totales", ["proteinas totales"]], ["Amilasa", ["amilasa"]], ["Lipasa", ["lipasa"]]],
  lipid: [["Colesterol total", ["colesterol total", "colesterol"]], ["HDL", ["colesterol de alta densidad", "colesterol hdl", "hdl colesterol", "hdl"]], ["LDL", ["colesterol de baja densidad", "colesterol ldl", "ldl colesterol", "ldl"]], ["VLDL", ["colesterol vldl", "vldl"]], ["Triglicéridos", ["trigliceridos"]]],
  tiro: [["TSH", ["hormona estimulante de tiroides", "hormona estimulante del tiroides", "tsh ultrasensible", "tsh"]], ["T4 libre", ["tiroxina libre", "t4 libre", "t4l"]], ["T4 total", ["t4 total"]], ["T3 libre", ["triyodotironina libre", "t3 libre"]], ["T3 total", ["t3 total"]], ["Anti-TPO", ["anticuerpos antiperoxidasa", "anti-tpo", "anti tpo"]], ["Anti-tiroglobulina", ["anticuerpos antitiroglobulina", "anti-tiroglobulina"]], ["TRAb", ["trab"]]],
  hierro: [["Hierro sérico", ["hierro serico", "hierro"]], ["Ferritina", ["ferritina"]], ["Transferrina", ["transferrina"]], ["Saturación de transferrina", ["porcentaje de saturacion de transferrina", "saturacion de transferrina"]], ["TIBC", ["capacidad total de fijacion de hierro", "tibc"]], ["Vitamina B12", ["vitamina b12", "cianocobalamina"]], ["Ácido fólico", ["acido folico", "folatos"]], ["Haptoglobina", ["haptoglobina"]], ["Reticulocitos", ["recuento de reticulocitos", "reticulocitos"]]],
  otros: [["LDH", ["deshidrogenasa lactica", "ldh"]], ["HbA1c", ["hemoglobina glicosilada", "hemoglobina glicada", "hba1c"]], ["Amonio", ["amonio", "amoniaco"]], ["Cistatina C", ["cistatina c"]], ["Osmolalidad", ["osmolalidad serica", "osmolalidad", "osmolaridad"]], ["Cetonas", ["beta hidroxibutirato", "beta-hidroxibutirato", "cetonemia"]], ["Vitamina D", ["25-oh vitamina d", "25 oh vitamina d", "25-hidroxivitamina d", "vitamina d"]], ["PTH", ["paratohormona", "hormona paratiroidea", "pth intacta", "pth"]], ["Cortisol", ["cortisol am", "cortisol"]], ["ACTH", ["acth"]], ["Prolactina", ["prolactina"]], ["Insulina", ["insulina"]], ["Péptido C", ["peptido c"]], ["FSH", ["fsh"]], ["LH", ["lh"]], ["Estradiol", ["estradiol"]], ["Progesterona", ["progesterona"]], ["Testosterona total", ["testosterona total", "testosterona"]],
    ["PSA total", ["antigeno prostatico especifico", "antigeno especifico de prostata", "psa total", "psa"]], ["PSA libre", ["psa libre"]], ["CEA", ["antigeno carcinoembrionario", "cea"]], ["AFP", ["alfafetoproteina", "alfa fetoproteina", "afp"]], ["CA 125", ["ca 125", "ca-125", "ca125"]], ["CA 19-9", ["ca 19-9", "ca 19.9", "ca19-9"]], ["CA 15-3", ["ca 15-3", "ca 15.3", "ca15-3"]], ["CA 72-4", ["ca 72-4", "ca 72.4"]], ["Beta-2 microglobulina", ["beta 2 microglobulina", "beta-2 microglobulina"]],
    ["ANA", ["anticuerpos antinucleares", "anas", "ana"]], ["Anti-DNA", ["anticuerpos anti dna", "anti-dna", "anti dna"]], ["Factor reumatoide", ["factor reumatoideo", "factor reumatoide"]], ["Anti-CCP", ["anti-ccp", "anti ccp"]], ["C3", ["complemento c3", "c3"]], ["C4", ["complemento c4", "c4"]], ["c-ANCA", ["c-anca"]], ["p-ANCA", ["p-anca"]], ["IgG", ["inmunoglobulina g", "igg"]], ["IgM", ["inmunoglobulina m", "igm"]], ["IgA", ["inmunoglobulina a", "iga"]], ["IgE", ["inmunoglobulina e", "ige"]],
    ["Vancomicina", ["niveles de vancomicina", "vancomicina"]], ["Digoxina", ["niveles de digoxina", "digoxina"]], ["Ácido valproico", ["niveles de acido valproico", "acido valproico"]], ["Fenitoína", ["niveles de fenitoina", "fenitoina"]], ["Carbamazepina", ["niveles de carbamazepina", "carbamazepina"]], ["Litio", ["niveles de litio", "litio"]], ["Tacrolimus", ["niveles de tacrolimus", "tacrolimus"]], ["Acetaminofén", ["niveles de acetaminofen", "acetaminofen"]], ["Salicilatos", ["salicilatos"]], ["Carboxihemoglobina", ["carboxihemoglobina"]], ["Metahemoglobina", ["metahemoglobina"]], ["Colinesterasa", ["colinesterasa"]],
    ["Anti-HBs", ["anti-hbs", "anti hbs"]], ["Anti-HBc", ["anti-hbc total", "anti-hbc", "anti hbc"]], ["RPR", ["rpr"]], ["Gota gruesa", ["gota gruesa"]], ["Hemoclasificación", ["hemoclasificacion", "grupo sanguineo"]], ["Coombs directo", ["coombs directo"]], ["Coombs indirecto", ["coombs indirecto"]], ["Aldolasa", ["aldolasa"]], ["Mioglobina", ["mioglobina"]], ["Ácido úrico", ["acido urico"]], ["NT-proBNP", ["nt-probnp", "nt probnp", "pro bnp", "probnp"]], ["BNP", ["bnp"]], ["CK-MB", ["ck-mb", "ck mb", "ckmb"]], ["CK total", ["creatina quinasa", "ck total", "cpk", "ck"]], ["Procalcitonina", ["procalcitonina"]], ["VSG", ["velocidad de sedimentacion", "vsg"]], ["VIH", ["vih 1 y 2", "vih 1/2", "vih", "hiv"]], ["Anticuerpos HTLV", ["htlv i+ii anticuerpos"]], ["Prueba treponémica", ["prueba treponemica", "treponema pallidum", "sifilis"]], ["VDRL", ["vdrl"]], ["HBsAg", ["antigeno de superficie hepatitis b", "hbsag"]], ["Anti-VHC", ["hepatitis c", "anti-vhc", "anti vhc"]], ["Dengue NS1", ["dengue ns1", "ns1"]], ["Dengue IgM", ["dengue igm"]], ["Dengue IgG", ["dengue igg"]]],
  /* Joe pidió no reportarlos: salen en la lista de omitidas. */
  omitir: [["RDW", ["rdw-cv", "rdw-sd", "rdw cv", "rdw sd", "rdw", "ade"]], ["CHCM", ["chcm", "mchc"]], ["VPM", ["volumen plaquetario medio", "vpm", "mpv"]], ["PDW", ["pdw"]], ["Plaquetocrito", ["plaquetocrito"]], ["NRBC", ["eritrocitos nucleados", "nrbc"]], ["Eritrocitos", ["recuento de eritrocitos", "recuento de globulos rojos", "recuento de rojos", "globulos rojos", "eritrocitos", "rbc"]], ["Basófilos", ["basofilos absolutos", "basofilos #", "basofilos", "baso#", "baso"]], ["Granulocitos inmaduros", ["granulocitos inmaduros", "img"]], ["BE", ["be(ecf)", "be (ecf)", "beecf", "be(b)", "be (b)", "exceso de base", "base exceso", "be"], true], ["CTO2", ["cto2", "tco2"]], ["A-a", ["a apo2", "a-apo2", "a-ado2", "po2(a-a)", "a-a"], true], ["RI", ["ri"], true], ["Control INR", ["control dia ptinr"]]],
};
/* Nombres que en sangre significan otra cosa: solo valen dentro de un uroanálisis. */
const EN_ORINA = [["pH", ["ph"]], ["Proteínas", ["proteinas"]], ["Leucocitos", ["leucocitos"]], ["Glucosa", ["glucosa"]], ["Bilirrubina", ["bilirrubinas", "bilirrubina"]], ["Sangre", ["sangre", "hemoglobina"]]];
const indice = (g, xs) => xs.flatMap(([n, as, neg]) => as.map(a => ({ g, n, a, neg }))), largo = xs => xs.sort((x, y) => y.a.length - x.a.length);
const SANGRE = largo(Object.entries(EXAMENES).flatMap(([g, xs]) => indice(g, xs)));
const ORINA = largo(indice("uro", EN_ORINA.concat(EXAMENES.uro)).concat(indice("sed", EXAMENES.sed.concat([["Hematíes", ["eritrocitos", "globulos rojos"]]]))));

/* Quita tildes sin cambiar la longitud, para poder recortar el texto original. */
const plano = t => Array.from(t, c => { const x = c.normalize("NFD")[0].toLowerCase(); return x.length === c.length ? x : c; }).join("");
const NUM = String.raw`\d(?:[\d.,]*\d)?`;
const CUALI = String.raw`(?:no reactiv[oa]|reactiv[oa]|no detectad[oa]|detectad[oa]|no detectables?|detectables?|no se observan?|negativ[oa]|positiv[oa]|indeterminad[oa]|normal|ausentes?|presentes?|escas[oa]s?|moderad[oa]s?|abundantes?|trazas|amarill[oa](?: (?:clar|oscur)[oa])?|ambar|incolor[oa]|clar[oa]|transparente|limpid[oa]|(?:ligeramente )?turbi[oa]|hematuric[oa]|\+{1,4})(?![a-z])`;
const UNIDAD = String.raw`(?:%|(?:x\s*)?10\s*(?:\^|\*|e)?\s*[369³⁶⁹]\s*\/\s*(?:mm3|mm³|[uµμ]?l)|(?:x|por|\/)\s*campo|cpa|xc|(?:x|por)\s*(?:mm3|mm³)|(?:[a-zµμ]{1,8})?\/(?:min\/1[.,]73\s*m[2²]|24\s?h(?:oras)?|mm3|mm³|[a-zµμ]{1,4})(?:\s*(?:feu|ddu))?|mm\s?hg|torr|segundos|seg|mil|fl|pg|index|indice|s\/co|coi|ratio|ui|iu|s|u)(?![a-z0-9])`;
const RANGO = String.raw`(?:[(\[]\s*)?(?:(?:${NUM}|-\s*${NUM})\s*(?:-|–|a|hasta)\s*[-+]?${NUM}|(?:<|>|≤|≥|<=|>=|hasta|menor (?:de|a)|mayor (?:de|a))\s*${NUM})\s*[)\]]?`;
const re = (s, f = "") => new RegExp("^" + s, f);
const R_UNI = re(UNIDAD), R_RAN = re(RANGO), R_CUALI = re(CUALI), R_BANDERA = /^(?:(alto|elevado|high|h|↑)|(bajo|low|l|↓)|(\*+))(?![a-z0-9])/;
const R_RELLENO = /^(?:[\s|;,.:()[\]]+|(?:valores? de referencia|valor de ref|rango(?: de referencia)?|referencia|ref|vr|v\.r)(?![a-z]))/;
const R_CAMPO = re(String.raw`(${NUM}\s*-\s*${NUM}|${NUM})\s*((?:x|por|\/)\s*campo|cpa|xc)(?![a-z])`);

/* Lee uno o varios "examen valor unidad" seguidos. Devuelve null si algo de la línea no se entiende. */
function leerLinea(linea, orina) {
  const t = plano(linea), res = []; let i = 0;
  const salta = r => { const m = r.exec(t.slice(i)); if (m) i += m[0].length; return m; };
  salta(/^[\s•\-–*·,;|]+/);
  while (i < t.length) {
    const resto = t.slice(i), ex = (orina ? ORINA : []).concat(SANGRE).find(e => resto.startsWith(e.a) && !/^[a-z0-9]/.test(resto.slice(e.a.length)));
    if (!ex) return null;
    const nombre = ex.n; i += ex.a.length;
    let unidad = "", valor, g = ex.g, tipo = "";
    const par = salta(/^\s*\(([^)]*)\)/);
    if (par && R_UNI.exec(par[1])?.[0] === par[1]) unidad = linea.slice(i - par[1].length - 1, i - 1);
    else if (par && !/^[a-z\s.\-\/]*$/.test(par[1])) return null;
    for (let q; (q = salta(/^\s*(?:en suero|serico|serica|automatizado|total|architec[t]?|ar|arterial(?:es)?|venos[oa]s?|en sangre)(?![a-z0-9])/));) tipo = /arter/.test(q[0]) ? "Arterial" : /venos/.test(q[0]) ? "Venoso" : tipo;
    if (salta(/^\s*%(?=\s*[:=|\s]\s*\d)/)) unidad = "%";
    salta(ex.neg ? /^[\s:=|.]+/ : /^[\s:=|.]+(?:[-–]+\s+)?/);
    let m = salta(R_CAMPO);
    if (m) { valor = m[1].replace(/\s/g, ""); unidad = "por campo"; if (["Leucocitos", "Hematíes", "Bacterias"].includes(nombre) || g === "sed") g = "sed"; else if (nombre === "Eritrocitos") { res.push({ g: "sed", n: "Hematíes", v: valor, u: unidad }); continue; } }
    else if ((m = salta(R_CUALI))) valor = linea.slice(i - m[0].length, i);
    else if ((m = salta(re(String.raw`(menor|mayor) (?:a|de|que)\s*(${NUM})`)))) valor = (m[1] === "menor" ? "<" : ">") + m[2];
    else if ((m = salta(re(String.raw`[<>≤≥]?=?\s*${ex.neg ? "[-+]?\\s*" : ""}${NUM}`)))) {
      valor = m[0].replace(/\s/g, "");
      if (/^\s*(?:-|–|\/|a\s|hasta\s)\s*\d/.test(t.slice(i)) || /^[a-z]*\d/.test(t.slice(i))) return null; // era un rango, una fecha o algo dudoso
    } else return null;
    let vistoRango = false;
    for (;;) {
      if (salta(R_RELLENO)) continue;
      const u = R_UNI.exec(t.slice(i)), b = R_BANDERA.exec(t.slice(i));
      if (b && !u) { i += b[0].length; continue; }
      if (u) { const x = linea.slice(i, i + u[0].length); if (unidad && plano(unidad) !== plano(x) && !vistoRango) return null; unidad ||= x; i += u[0].length; continue; }
      if (!vistoRango && salta(R_RAN)) { vistoRango = true; continue; }
      if (vistoRango === false && /^(?:negativ|no reactiv|no detectad|ausente|normal)/.test(t.slice(i)) && salta(R_CUALI)) { vistoRango = true; continue; }
      break;
    }
    if (nombre === "control") { const x = res.at(-1); if (!["TP", "TPT"].includes(x?.n)) return null; res.push({ g, n: "c" + x.n, v: valor, u: unidad }); continue; }
    if (nombre === "pH" && Number(valor.replace(",", ".")) < 6.8) g = "uro";
    if (g === "uro" && nombre === "Leucocitos" && /10|mm/.test(unidad)) g = "hemo";
    res.push({ g, n: /^[NLME]$/.test(nombre) && unidad && unidad !== "%" ? nombre + "#" : nombre, v: valor, u: unidad.replace(/\s+/g, " "), tipo });
  }
  return res.length ? res : null;
}
/* Una línea que solo trae unidad, rango o bandera: continuación de la anterior en los PDF. */
const soloExtra = l => { let t = plano(l).trim(); if (!t) return false; for (let k = 0; t && k < 9; k++) { const m = R_RELLENO.exec(t) ?? R_UNI.exec(t) ?? R_RAN.exec(t) ?? R_BANDERA.exec(t); if (!m) return false; t = t.slice(m[0].length); } return !t; };
const soloNombre = l => { const t = plano(l).trim().replace(/\s*\([^)]*\)$/, "").replace(/[\s:.]+$/, ""); return SANGRE.concat(ORINA).some(e => e.a === t); };

const R_IDENT = /^(?:(?:nombres?|apellidos?|paciente|documento|identificacion|cedula|c\.?c\.?|edad|sexo|genero|eps|entidad|aseguradora|telefono|direccion|ubicacion|correo|fecha de nacimiento|fecha (?:de )?impresion|medico|profesional|solicita(?:do|nte)?|servicio|cama|habitacion|sede|pagina|bacteriolog[oa]|doctora?|reg(?:\.|istro)? ?medico|firma|firmado|registro|validado|historia clinica|historia|hc|n[ou]mero|orden|ingreso|hora)(?![a-z])[^:]{0,25}:)/;
const R_ADMIN = /^>?\s*(?:orden medica|numero de|nota \d+|importado|validado por|estudio labcore|resultado critico|valor (?:prioritario|critico)|bacteriolog[oa]|registro medico|histograma|dispersograma|estado de(?:l)? resultado|metodo(?:logia)?(?![a-z])|unidades:|valores de ref|(?:rangos?|intervalos?|valor(?:es)?)(?: biologicos?| normal(?:es)?)?(?: de)? ref)/;
const R_ENCAB = /^(?:nombre examen|examen(?:es)?|prueba|analito|parametro|resultados?|unidad(?:es)?|v\.? ?ref\.?(?:\/ ?p\.? ?corte)?|p\.? ?corte|valor(?:es)?(?: de referencia)?|referencia|rango|laboratorio clinico|metodo|paraclinicos|[\s|\-_=*:.<>\/])+$/;
const R_GRUPO = /^((?:citoquimico(?: de| del)? )?(?:liquido [a-z]+(?:[ -]raquideo)?|lcr)|electrolitos (?:en orina|urinarios)|orina de 24 horas|hemograma(?: completo| tipo [iv]+| i[iv]*)?|cuadro hematico(?: completo)?|quimica sanguinea|(?:quimica|hematologia|inmunologia|microbiologia|endocrinologia|toxicologia|hormonas|serologia|marcadores tumorales|biologia molecular|coagulacion)(?: [a-z]+){0,2}|electrolitos|ionograma|funcion renal|perfil hepatico|perfil lipidico|coagulacion|tiempos de coagulacion|pruebas de coagulacion|inmunologia|microbiologia|hematologia|gases(?: arteriales| venosos)?|gasometria(?: arterial| venosa)?|uroanalisis|parcial de orina|examen de orina|orinas?|sedimento(?: urinario)?|coproscopico|coprologico|coproanalisis|examen de materia fecal|(?:tamizaje de |panel de |pruebas? de )?drogas de abuso|examen (?:fisico|quimico|microscopico))\s*[:.]?$/;
const DIA = String.raw`(\d{1,2}[\/-]\d{1,2}[\/-](?:\d{4}|\d{2})|\d{4}[\/-]\d{2}[\/-]\d{2})(?!\d)`;
const R_FECHA = new RegExp(String.raw`^>?\s*${DIA}(?:[\sT,|-]+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s?m\.?)?)?\s*:?$`, "i"), R_FECHAS = new RegExp(String.raw`fecha([^:\d]{0,30}):?\s*${DIA}`, "gi");
/* Estudios con informe que no son imágenes: van bajo "OTROS ESTUDIOS", con el mismo formato. */
const OTROS_EST = "electrocardiograma|ekg|ecg|holter|mapa|prueba de esfuerzo|electroencefalograma|electromiografia|espirometria|pletismografia|polisomnografia|endoscopia|esofagogastroduodenoscopia|evda|colonoscopia|rectosigmoidoscopia|broncoscopia|fibrobroncoscopia|cistoscopia|laringoscopia|histeroscopia|coronariografia|cateterismo|estudio electrofisiologico|biopsia|patologia|histopatologia|citologia|inmunohistoquimica|urodinamia|audiometria";
const R_OTRO = new RegExp(`^(?:${OTROS_EST})(?![a-z])`), R_IMG = new RegExp(String.raw`^(?:estudio\s*:\s*)?((?:radiografias?|rayos x|rx|tac|tc|angio-?tac|angio-?tomografia|uro-?tac|uro-?tomografia|tomografia|escanografia|ecografia|ultrasonido|ultrasonografia|eco|ecocardiograma|resonancia|angio-?resonancia|colangio-?resonancia|rmn?(?!\s*\d)|doppler|duplex|gammagrafia|mamografia|densitometria|urografia|cistografia|arteriografia|angiografia|flebografia|pet|${OTROS_EST})(?![a-z])[^:.]{0,110})(?:[:.]\s*(.*))?$`);
const R_SECC = /^(tecnica|protocolo|informacion clinica|datos clinicos|historia clinica|indicacion(?:es)?|motivo(?: de consulta)?|diagnostico(?: de ingreso)?|dosis[^:]{0,30}|dlp|ctdi[^:]{0,10}|hallazgos?|descripcion|informe|reporte|conclusion(?:es)?|opinion|impresion(?: diagnostica)?|idx)\s*(?::\s*(.*)|$)/;
const R_FIRMA = /^(?:dra?\.?\s|atentamente|cordialmente|(?:medic[oa]|especialista)(?: en)? radiolog|radiolog[oa](?![a-z])|firma|(?:r\.?m\.?|reg(?:istro)?\.?)\s*(?:medico)?\s*:?\s*\d{3,}|transcri(?:to|bio)|leido por|dosis|dlp|ctdi)/;
const R_VERBATIM = /frotis|diferencial manual|mielograma|medula osea|citometria|hierro medular/, R_CULTIVO = /cultivo|gram(?![a-z])|baciloscopia|koh(?![a-z])/;
const ANTES = /^(?:estudio\s*:\s*|\*+\s*)/;

const R_LIBRE = new RegExp(String.raw`^([a-z][a-z0-9 ().,+/'%-]{1,60}?)\s*[:=|]?\s+(1\s*:\s*\d{1,5}|[<>≤≥]?=?\s*${NUM}|${CUALI.replace("|normal", "")})\s*(${UNIDAD})?[\s|]*(?:${RANGO})?[\s|]*(?:alto|bajo|elevado|high|low|h|l|\*+)?$`);
const R_NO_EXAMEN = /\d\s*(?:-|a)\s*\d(?!\)?$)|\d\s*(?:%|\/|[mgu]?g?\/)|^(?:edad|cama|piso|habitacion|consultorio|turno|sexo|paciente|nodulo|lesion|masa|quiste|fractura|control|cancer|diametro|medida|tamano|densidad)(?![a-z])/;
/* De "Estudio: X" o un encabezado suelto, qué clase de resultados siguen. */
function contexto(t) {
  if (/gas(?:es|ometria)/.test(t)) return { c: "gases", tipo: /venos/.test(t) ? "Venoso" : /arterial/.test(t) ? "Arterial" : "" };
  const liq = /(liquido (?:cefalor?[ -]?raquideo|(?!de(?![a-z]))[a-z]+)|lcr|electrolitos (?:en orina|urinarios)|orina (?:de )?24 ?h(?:oras)?|orina (?:parcial|aislada|espontanea))/.exec(t);
  if (liq && !/cultivo|gram|citologia/.test(t)) return { c: "liq", tipo: "", n: /raquideo|lcr/.test(liq[1]) ? "LCR" : /24/.test(liq[1]) ? "Orina de 24 horas" : /orina|urinar/.test(liq[1]) ? "Orina aislada" : tildar(frase(liq[1])) };
  return { c: /sediment/.test(t) ? "sed" : /copro|materia fecal/.test(t) ? "copro" : /orina|uroan|examen (?:fisico|quimico)/.test(t) ? "uro" : /microscopico/.test(t) ? "sed" : /drogas/.test(t) ? "drogas" : R_VERBATIM.test(t) ? "verb" : /micro|cultivo/.test(t) ? "micro" : /hemat|hemograma/.test(t) ? "hemo" : "", tipo: "" };
}
const dia = f => { const x = f.split(/[\/-]/), a = x[0].length === 4 ? x : x.reverse(); return `${a[2].padStart(2, "0")}/${a[1].padStart(2, "0")}/${a[0].length === 2 ? "20" + a[0] : a[0]}`; };
const clave = f => f.split("/").reverse().join("");
const TILDES = (() => { const m = {}, pon = w => { m[plano(w)] = w; };
  for (const w of "tórax neumotórax hemotórax hidrotórax cráneo vértebra vía cálculo microcálculo nódulo micronódulo hígado páncreas riñón pulmón corazón útero uréter uréteres vesícula válvula aurícula ventrículo tráquea esófago estómago apéndice ápice vértice lóbulo fémur húmero rótula clavícula escápula músculo tendón cordón médula ángulo diámetro índice límite área línea imágenes volúmenes patrón región opinión unión depósito parásito célula glóbulo hematíes leucocitos análisis proteína albúmina antígeno anticuerpos péptido dímero fósforo método número código día todavía mayoría más después también además según así través ningún algún común detrás parénquima epiplón íleon diástasis sínfisis epífisis metáfisis diáfisis cúpula árbol cáncer relación diagnóstico neutrófilo eosinófilo basófilo linfocitos columna lumbosacra búsqueda angiografía resonancia magnética orofaríngeo cefalorraquídeo raquídeo café espécimen especímenes estándar múltiple múltiples fácil difícil débil útil estéril fértil móvil inmóvil táctil raíces edema".split(" ")) { pon(w); if (/[aeo]$/.test(w)) pon(w + "s"); }
  for (const w of "torácico hepático intrahepático extrahepático pancreático peripancreático aórtico gástrico prostático linfático diafragmático mediastínico pélvico crónico quístico esplénico encefálico craneoencefálico isquémico hemorrágico ecogénico hiperecogénico hipoecogénico sólido líquido óseo cutáneo subcutáneo clínico específico inespecífico quirúrgico posquirúrgico postquirúrgico radiológico patológico fisiológico ecográfico tomográfico neoplásico metastásico trombótico embólico tromboembólico aterosclerótico cálcico osteofítico escoliótico lítico blástico esclerótico necrótico séptico alérgico neurológico urológico ginecológico mesentérico mínimo máximo único simétrico asimétrico homogéneo heterogéneo espontáneo aéreo hidroaéreo atípico típico básico ácido úrico láctico cítrico ascórbico fólico tricíclico péptico genético químico bioquímico microbiológico bacteriológico límpido fétido cetónico linfocítico megaloblástico hipocrómico normocrómico microcítico macrocítico normocítico hemolítico ictérico lipémico coproscópico microscópico macroscópico físico orgánico traumático postraumático diastólico sistólico tricuspídeo hipocinético acinético discinético crítico médico ascítico pericárdico periférico sanguíneo amniótico cefálico podálico barbitúrico rígido céntrico excéntrico hídrico atmosférico neumónico bronquítico oncológico hematológico anatómico artrósico".split(" ")) for (const f of ["o", "a", "os", "as"]) pon(w.slice(0, -1) + f);
  return Object.assign(m, { muetra: "muestra", muetras: "muestras", negatvo: "negativo", negtivo: "negativo", postivo: "positivo", positvo: "positivo", escazo: "escaso", escaza: "escasa", escazos: "escasos", escazas: "escasas", abundates: "abundantes", leucositos: "leucocitos", linfositos: "linfocitos", vacterias: "bacterias", epitaliales: "epiteliales", amarilo: "amarillo", obserba: "observa", obserban: "observan", hemolisada: "hemolizada", coagulda: "coagulada", tamano: "tamaño", pequeno: "pequeño", pequena: "pequeña", pequenos: "pequeños", pequenas: "pequeñas", rinones: "riñones", "riñon": "riñón" }); })();
/* Tildes que faltan y errores de digitación evidentes del sistema. Solo palabras sin otro sentido posible; el resto queda como venía. */
const tildar = t => t.replace(/\p{L}+/gu, w => { const l = w.toLowerCase(), y = TILDES[l] ?? (/[csx]ion$/.test(l) && l.length > 4 ? l.slice(0, -2) + "ón" : /(?:fragmatic|costofrenic)[oa]s?$/.test(l) ? l.replace(/(at|en)ic([oa]s?)$/, (_, x, y) => (x === "at" ? "át" : "én") + "ic" + y) : /(?:grafia|logia|patia|tomia|metria)s?$/.test(l) ? l.replace(/ia(s?)$/, "ía$1") : null);
  return !y ? w : w.length > 1 && w === w.toUpperCase() ? y.toUpperCase() : w[0] !== w[0].toLowerCase() ? y[0].toUpperCase() + y.slice(1) : y; });
/* Nombre de un examen fuera de la lista: las siglas cortas y los números romanos quedan en mayúscula. */
const nombreDe = n => tildar(frase(n)).replace(/[\s.:]+$/, "").split(" ").map((w, i) => { const o = n.replace(/ \| /g, " ").trim().split(" ")[i] ?? ""; return i < 30 && /^\(?\p{Lu}{1,3}\)?$|^\(?[IVX]+\)?$/u.test(o) && !/^(?:de|del|la|las|el|los|en|por|con|y|a|e|para|sin|gap)$/i.test(o) ? o : w; }).join(" ");
const frase = t => { const x = t.replace(/ \| /g, " ").trim(), y = minusculas(x, true); return y === x && /^\p{Lu}{5,}$/u.test(x) && !SIGLAS.has(x) ? x[0] + x.slice(1).toLowerCase() : y; };
/* Nombre completo del estudio, sin siglas: TAC, RX, ECO, RMN. */
const PARTES = /^(?:t[oó]rax|cr[aá]neo|abdomen|cuello|columna|pelvis|senos|rodilla|mano|pie|tobillo|cadera|hombro|codo|mu[nñ]eca|cara|[oó]rbitas|pierna|antebrazo|f[eé]mur|car[oó]tidas?)(?!\p{L})/iu;
const estudio = n => { const m = [[/^angio[- ]?(?:tac|tc)(?!\p{L})/iu, "Angiografía por tomografía axial computada"], [/^uro[- ]?(?:tac|tc)(?!\p{L})/iu, "Urografía por tomografía axial computada"], [/^angio[- ]?(?:rmn?|resonancia)(?!\p{L})/iu, "Angiografía por resonancia magnética"], [/^colangio[- ]?(?:rmn?|resonancia)(?!\p{L})/iu, "Colangiografía por resonancia magnética"],
    [/^(?:tac|tc)(?!\p{L})/iu, "Tomografía axial computada"], [/^(?:rx|rayos x)(?!\p{L})/iu, "Radiografía"], [/^eco(?!\p{L})/iu, "Ecografía"], [/^rmn?(?!\p{L})/iu, "Resonancia magnética"], [/^(?:ekg|ecg)(?!\p{L})/iu, "Electrocardiograma"]].find(([r]) => r.test(n));
  if (!m) return n; const resto = n.replace(m[0], "").trim(); return m[1] + (resto ? (PARTES.test(resto) ? " de " : " ") + resto : ""); };
/* Las 10 sustancias del tamizaje, en su orden y con su nombre. */
const DROGAS = [["Amfetamina (AMP)", /\(amp\)|^a[mn]fetaminas?$/], ["Morfina (MOP)", /\(mop\)|^morfina$/], ["MDMA", /mdma|extasis/], ["Benzodiazepinas (BZO)", /\(bzo\)|^benzodia[zc]epinas?$/], ["Antidepresivos tricíclicos (TCA)", /\(tca\)|^antidepresivos triciclicos$/], ["Barbitúricos (BAR)", /\(bar\)|^barbituricos$/], ["Cocaína (COC)", /\(coc\)|^cocaina$/], ["Marihuana (THC)", /\(thc\)|^marihuana$|^cannabinoides$/], ["Fenciclidina (PCP)", /\(pcp\)|^fenciclidina$/], ["Fentanilo (FYL)", /\(fyl\)|^fentanil[o]?$/]];
const tamizaje = (xs, avisos) => { const de = x => DROGAS.findIndex(([, r]) => r.test(plano(x.n).trim())), k = xs.map(x => ({ ...x, i: de(x) })).map(x => (x.i < 0 ? { ...x, i: 99 } : { ...x, n: DROGAS[x.i][0] })), falta = DROGAS.filter((_, i) => !k.some(x => x.i === i)).map(([n]) => n);
  if (falta.length && falta.length < 6) avisos.add(`Tamizaje de drogas: no venía ${falta.join(", ")}.`); return k.sort((a, b) => a.i - b.i); };
/* Valor sin unidad, con punto decimal. Una coma seguida de tres cifras puede ser de miles: queda igual. */
function limpio(v, exacto) {
  let x = String(v).replace(/ \| /g, " ").trim(); const q = plano(x);
  const u = new RegExp(String.raw`^([<>≤≥+\-\d.,\s]*\d|negativ[oa]|positiv[oa]|normal)\s*${UNIDAD}$`).exec(q); if (u) x = x.slice(0, u[1].length);
  x = x.replace(/^([<>≤≥]=?)\s*(?=\d)/, "$1 ").replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2").replace(/(^|\D)0,(\d{3,})/g, "$10.$2");
  if (!exacto) x = x.replace(/^((?:[<>≤≥]=?\s*)?\d{4,})\.0+$/, "$1").replace(/^((?:[<>≤≥]=?\s*)?\d+\.\d)0$/, "$1"); // ceros de más: 1015.000 y 33.20
  if (/\p{L}{2}/u.test(x) && x === x.toUpperCase()) x = x.toLowerCase();
  return tildar(/^\p{Ll}{2}/u.test(x) ? x[0].toUpperCase() + x.slice(1) : x);
}
const canon = (n, orina) => { const t = plano(n).replace(/[\s.:]+$/, "").replace(/\s+(?:architect?|ar)$/, ""), s = t.replace(/\s*\([^)]*\)/g, ""); return (orina ? ORINA : []).concat(SANGRE).find(e => e.a === t || e.a === s); };

/* SAHI corta estos nombres ("IMG (GRANULOCITOS IN"): se dejan en su sigla, que está en la lista de omitidos. */
const R_CORTADO = /^(\*+ ?)?(img|nrbc)\s*[#%]?(?![a-z0-9])\s*(?:\((?:granulo|eritro)[^)|:\d]*\)?)?\s*[#%]?/i;
/* También corta a 20 letras los demás ("NITROGENO UREICO (BU"): se completan solo si no hay duda de cuál examen es. */
const CORTOS = new Map(); for (const e of SANGRE) if (e.a.length > 20) { const k = e.a.slice(0, 20).trim(); if (!CORTOS.has(k)) CORTOS.set(k, []); CORTOS.get(k).push(e); }
const completar = l => { const x = /^(?:\*+ ?)?/.exec(l)[0].length, t = plano(l).slice(x); for (const [k, es] of CORTOS) if (t.startsWith(k) && !/^[a-z0-9]/.test(t.slice(k.length)) && !SANGRE.some(e => e.a.length > k.length && t.startsWith(e.a)) && new Set(es.map(e => e.g + e.n)).size === 1 && !SANGRE.some(e => e.a === k && e.n !== es[0].n)) return l.slice(0, x) + es[0].a + l.slice(x + k.length); return l; };
/* Marca del visor de imágenes: "Sistema AGFA" no va en el reporte, venga sola o dentro de una frase. */
const R_VISOR = /[ \t]*[-–|,(]?[ \t]*(?:(?:(?:estudio|examen|im[aá]genes)[ \t]+)?(?:(?:le[ií]d|realizad|adquirid|procesad|visualizad|evaluad)[oa]s?[ \t]+)?(?:en|con|por)[ \t]+(?:el[ \t]+)?)?(?<!\p{L})sistema[ \t]*:?[ \t]*agfa(?!\p{L})[ \t]*\)?[ \t]*(\.?)/giu;
/* Encabezado de los informes de imagen: la especialidad no va, y la fecha de reporte solo sirve si no hay otra fecha. */
const R_ESPEC = /(?:^[ \t|]*especialidad[ \t]*:[^\n]*|[ \t|,;-]*(?<!\p{L})especialidad[ \t]*:[ \t|]*radiolog[ií]a(?:[ \t]+e[ \t]+im[aá]genes(?:[ \t]+diagn[oó]sticas)?)?(?!\p{L})\.?)/gimu;
const R_REPORTE = new RegExp(String.raw`[ \t|,;-]*(?<![a-z])fecha (?:del? )?(?:reporte|informe|lectura)[ \t]*:?[ \t|]*${DIA}(?:[ \t|T,-]+\d{1,2}:\d{2}(?::\d{2})?(?:[ \t]*[ap]\.?[ \t]?m\.?)?)?[ \t|,;.]*`, "gi");
const sinVisor = t => String(t ?? "").replace(R_ESPEC, " ").replace(R_VISOR, (x, punto, i, s) => (/[^\s.:]$/.test(s.slice(0, i).replace(/[ \t]+$/, "")) ? punto : "") + (/^[\p{L}\d]/u.test(s.slice(i + x.length)) ? " " : ""));
function analizar(texto) {
  const quitado = [["Sistema AGFA", R_VISOR], ["Especialidad", R_ESPEC], ["Fecha de reporte", R_REPORTE]].filter(([, r]) => String(texto ?? "").search(r) >= 0).map(([n]) => n), ls = sinVisor(texto).replace(R_REPORTE, "\n@reporte $1\n").split(/\r?\n/).map(l => l.replace(/[\u00a0\u200b]/g, " ").replace(/\t+| {2,}/g, " | ").replace(/ +/g, " ").replace(/^[\s|]+|[\s|]+$/g, "")
    .replace(R_CORTADO, "$1$2 ").replace(/^(\*+ ?)?pct\s*\(plaquet[^)|:\d]*\)?/i, "$1Plaquetocrito ").trim()).map(completar).filter(Boolean);
  const dias = new Map(), omitidas = quitado, dudas = [], avisos = new Set(); let fecha = "", rango = 0, ctx = { c: "", tipo: "" }, auto = false, bl = null, im = null, vb = null, saltaRef = false, hecho = false, soloVal = false, soloRep = false;
  const hoy = () => { if (!dias.has(fecha)) dias.set(fecha, { labs: [], hechas: [], est: [], img: [] }); if (rango === 1) soloVal = true; if (rango === .5) soloRep = true; return dias.get(fecha); };
  const orina = () => ctx.c === "uro" || ctx.c === "sed";
  const pon = (xs, l) => { for (const x of xs) {
    let { g, n } = x; if (R_SIN_DATO.test(plano(x.v).trim())) { omitidas.push(l); continue; }
    /* En líquidos y en orina el mismo nombre no es el de la sangre: va aparte, con el tipo de muestra. */
    if (ctx.c === "liq") { hoy().labs.push({ ...x, g: "liq", tipo: ctx.n, n: { Glicemia: "Glucosa", Crt: "Creatinina", Hb: "Hemoglobina" }[n] ?? n }); continue; }
    if (ctx.c === "uro" && x.sahi && !["uro", "sed", "emb", "drogas", "etanol", "texto"].includes(g) && !/orina/i.test(n)) { hoy().labs.push({ ...x, g: "otros", n: (n === "Crt" ? "Creatinina" : n) + " en orina" }); continue; }
    if (g === "omitir" || ctx.c === "gases" && (g === "hemo" || n === "SaFi")) { omitidas.push(l); continue; }
    if (g === "gases") x.tipo ||= ctx.tipo || (/pa(?:c?o2)/.test(plano(l)) ? "Arterial" : "");
    if (g === "uro" && n === "Leucocitos" && (ctx.c === "sed" || /campo|cpa|xc/i.test(x.u ?? "") || /\d-\d/.test(x.v))) g = "sed";
    if (ctx.c === "copro" && ["uro", "sed", "hemo"].includes(g)) g = "copro";
    if (g === "hemo" && x.sahi && !x.u && /^[NLME]$/.test(n) && Number(x.v.replace(",", ".")) < 1000) n += "#";
    hoy().labs.push({ ...x, g, n });
  } };
  const suelto = (n, v, u, sahi) => { // nombre y valor ya separados, aunque el examen no esté en la lista
    const e = canon(n, orina()), tipo = /venos/.test(plano(n)) ? "Venoso" : /arterial/.test(plano(n)) ? "Arterial" : "";
    const g = ctx.c === "liq" ? "liq" : !e && R_CULTIVO.test(plano(n)) ? "texto" : ["drogas", "copro"].includes(ctx.c) && (!e || ctx.c === "copro" || e.g !== "etanol") ? ctx.c : e?.g ?? (orina() ? ctx.c : "otros");
    pon([{ g, n: e && !["copro", "drogas"].includes(g) ? e.n : nombreDe(n), v: g === "texto" ? limpio(v) : v, u: u ?? "", tipo, sahi }], `${n}: ${v}`);
  };
  const cierraBloque = () => { if (!bl) return; const { n, v, u } = bl, t = plano(n); bl = null; const xs = v.filter(Boolean); if (!xs.length) { dudas.push(`${n}: sin resultado`); return; }
    if (/sedimento/.test(t)) { const c = ctx; ctx = { c: "sed", tipo: "" }; xs.forEach(l => { const m = /^(.+?)\s*(?:\||:|\s)\s*(\d.*|\++.*|(?:escas|abund|moder|ausen|present|negat|no se).*)$/i.exec(l); m ? suelto(m[1], m[2].replace(/ \| /g, " "), "") : dudas.push(l); }); ctx = c; return; }
    if (R_VERBATIM.test(t)) { hoy().labs.push({ g: "texto", n: tildar(frase(n)), v: xs.map(frase).join(" ") }); return; }
    if (R_CULTIVO.test(t) || ctx.c === "micro" && xs.length > 1) { hoy().labs.push({ g: "texto", n: tildar(frase(n)), v: cultivo(xs, omitidas) }); return; }
    const una = xs.join(" "), k = plano(n).trim();
    if (k === "pct") { if (/%/.test(u) || ctx.c === "hemo") omitidas.push(`${n}: ${una}`); else { if (!/ng/i.test(u)) avisos.add("PCT puede ser procalcitonina o plaquetocrito: verifica."); suelto(/ng/i.test(u) ? "Procalcitonina" : n, una, u, true); } return; }
    const p = leerLinea(`${n}: ${una} ${u}`, orina()); if (p?.length === 1 && ctx.c !== "drogas" && ctx.c !== "copro") pon([{ ...p[0], sahi: true }], `${n}: ${una}`); else suelto(n, una, u, true); };
  const cierraImagen = () => { if (!im) return; const x = im; im = null;
    const une = a => tildar(a.join(" ")).replace(/\s+/g, " ").trim().replace(/([^.!?])$/, "$1.");
    hoy()[R_OTRO.test(plano(x.n)) ? "est" : "img"].push(x.h.length || x.c.length ? `${x.n}: ${une(x.h)}${x.c.length ? `${x.h.length ? " " : ""}Conclusión: ${une(x.c)}` : ""}` : x.n); };
  const cierraTexto = () => { if (vb?.v.length) hoy().labs.push({ g: "texto", n: vb.n, v: vb.v.map(frase).join(" ") }); vb = null; };
  const cierra = () => { cierraBloque(); cierraImagen(); cierraTexto(); saltaRef = false; };

  for (let i = 0; i < ls.length; i++) {
    const l = ls[i], t = plano(l), f = R_FECHA.exec(t), rp = /^@reporte (.+)$/.exec(l);
    if (rp) { if (im?.t && ls[i + 1] && R_IMG.test(plano(ls[i + 1]))) cierra(); if (rango <= .5) { if (!im) cierra(); fecha = dia(rp[1]); rango = .5; } continue; }
    /* Fecha: manda la de la nota, la toma o la realización; luego la de recepción; la de validación solo si no hay otra. */
    const fs = [...l.matchAll(R_FECHAS)].filter(m => !/nacim|impres|ingreso|orden|solicit|procedimiento|egreso|vencim/i.test(m[1]));
    if (/^nota \d+/.test(t)) { cierra(); rango = 0; hecho = false; ctx = { c: "", tipo: "" }; }
    if (f || fs.length && (!im || /^fecha/.test(t))) {
      if (!(vb && /recibo/.test(t)) && !(im && !im.t)) cierra();
      hecho = !!f && t.startsWith(">");
      for (const [q, d] of f ? [["", f[1]]] : fs.map(m => [plano(m[1]), m[2]])) { const r = /valid/.test(q) ? 1 : /rece|recib/.test(q) ? 2 : 3; if (r >= rango) { fecha = dia(d); rango = r; } }
      if (!f) omitidas.push(l); continue;
    }
    if (/^(?:imagen(?:es)?|otros estudios)\s*:?$/.test(t)) { cierra(); continue; }
    if (/^\W+$/.test(l) && !/^\++$/.test(l)) { if (bl && bl.fin) cierraBloque(); continue; }

    /* Formato SAHI/LABCORE: ** EXAMEN, >Resultado:, >Unidades:, >Valores de Ref.: */
    if (/^\*+ ?\S/.test(l) && !/^\*+$/.test(l)) { cierra(); bl = { n: l.replace(/^\*+\s*/, "").replace(/ \| /g, " "), v: [], u: "" }; continue; }
    if (bl) {
      const m = /^>\s*(resultado|unidades|valores de ref[^:]*)\s*:\s*\|?\s*(.*)$/.exec(t);
      if (m) { const x = l.slice(l.length - m[2].length); if (m[1] === "resultado") { bl.v.push(m[2] ? x : ""); } else if (m[1] === "unidades") { bl.u = m[2] ? x : ""; bl.fin = true; } else { cierraBloque(); saltaRef = true; if (m[2]) omitidas.push(l); } continue; }
      if (!bl.fin && !/^estudio\s*:/.test(t)) { if (bl.v.length) bl.v.push(l); else dudas.push(l); continue; }
      cierraBloque();
    }
    if (R_IDENT.test(t) && !(im && /^historia/.test(t)) || R_ADMIN.test(t)) { if (!/^(?:unidades|valores)/.test(t)) cierraImagen(); omitidas.push(l); continue; }

    /* Imágenes: título, hallazgos y conclusión; técnica, clínica, dosis y firma se omiten. */
    const ti = R_IMG.exec(t);
    if (ti && !(im && !im.t && /[.,]$/.test(l) && !ti[2])) { cierra(); const a = l.length - (ti[2]?.length ?? 0); im = { n: estudio(tildar(frase(l.slice(0, a).replace(/^\s*estudio\s*:\s*/i, "").replace(/[\s:.]+$/, "")))), h: [], c: [], t: false, m: "h" }; if (ti[2]) { const p = l.slice(a), k = plano(p).search(/(?:^|[.\s])conclusion(?:es)?\s*:/); im.t = true; if (k < 0) im.h.push(frase(p)); else { const b = p.slice(0, k + 1).trim(); if (b) im.h.push(frase(b)); im.c.push(frase(p.slice(k + 1).replace(/^[^:]*:\s*/, ""))); } } continue; }
    const g = R_GRUPO.exec(t.replace(ANTES, "")), est = /^estudio\s*:\s*(.*)$/.exec(t);
    if (im && !g && !est) {
      const s = R_SECC.exec(t), labs = !s && leerLinea(l, false);
      if (!(labs && labs.some(x => !["uro", "sed", "omitir"].includes(x.g)))) {
        im.t = true;
        if (s) { im.m = /^(?:conclu|opinion|impres|idx)/.test(s[1]) ? "c" : /^(?:hallaz|descrip|informe|reporte)/.test(s[1]) ? "h" : "x"; const p = s[2] ? l.slice(l.length - s[2].length) : ""; if (im.m === "x") { omitidas.push(l); if (p && /\.$/.test(p)) im.m = "h"; } else if (p) im[im.m].push(frase(p)); continue; }
        const sig = ls[i + 1] && R_FIRMA.test(plano(ls[i + 1])) && !/[.,;:]/.test(l) && /^\p{Lu}[\p{L}]+(?: (?:de |del |la )?\p{Lu}[\p{L}]+){1,4}$/u.test(l);
        if (R_FIRMA.test(t) || sig || R_ENCAB.test(t)) { if (R_FIRMA.test(t) && !/^(?:dosis|dlp|ctdi)/.test(t)) im.fin = true; omitidas.push(l); continue; }
        if (im.fin) { dudas.push(l); continue; }
        if (im.m === "x") { omitidas.push(l); if (/\.$/.test(l) && !ls.slice(i + 1, i + 12).some(x => /^(?:hallaz|descrip)/.test(plano(x)))) im.m = "h"; continue; }
        im[im.m].push(frase(l.replace(/^[•·\-–*]+\s*/, ""))); continue;
      }
      cierraImagen();
    }

    if (g || est) { cierra(); hecho = hecho && !est; auto = false; ctx = contexto(g ? g[1] : est[1]); if (ctx.c === "verb") vb = { n: tildar(frase(l.replace(/^estudio\s*:\s*/i, ""))), v: [] }; continue; }
    if (vb) { if (!R_ENCAB.test(t)) vb.v.push(l); continue; }
    if (R_ENCAB.test(t) || soloExtra(l)) { omitidas.push(l); continue; } // títulos, y unidades o rangos sueltos

    /* Líneas que ya tienen el formato final (reporte anterior pegado para adicionarle): pasan igual. */
    const h = /^(hemograma|bun|crt|ionograma|electrolitos|tp|tpt|tamizaje de drogas de abuso|parcial de orina|sedimento urinario|coproscopico|gases|perfil hepatico|perfil lipidico|perfil tiroideo|perfil de hierro): /.exec(t);
    if (hecho && h && leerHecha(h[1])) { hoy().hechas.push({ g: leerHecha(h[1]), t: l.replace(/^ionograma:/i, "Electrolitos:") }); continue; }
    if (hecho && /: /.test(l) && (leerLinea(l, false) ?? []).every(x => x.g === "otros" && !x.u)) { hoy().hechas.push({ g: R_CULTIVO.test(t) || R_VERBATIM.test(t) ? "texto" : /^(?:lcr|liquido|orina de 24|orina aislada)/.test(t) ? "liq" : "otros", t: l }); continue; }

    const c = /^([^:]{4,30}):\s*(\S.*)$/.exec(l), pre = c && R_GRUPO.test(plano(c[1])) ? c[1] : "";
    if (pre) { ctx = contexto(plano(pre)); auto = false; }
    let linea = pre ? c[2] : l;
    if (ctx.c === "hemo" || dias.get(fecha)?.labs.at(-1)?.g === "hemo" || /(?:leu|hb)/.test(t)) linea = linea.replace(/(^|[,;|] ?| )([NLME])(?=[ :]+\d)/g, (_, a, k) => a + { N: "Neutrófilos", L: "Linfocitos", M: "Monocitos", E: "Eosinófilos" }[k]);
    const cel = new RegExp(String.raw`^(neutrofilos|linfocitos|monocitos|eosinofilos|basofilos)[\s:|]+(${NUM})[\s|]*%[\s|]+(${NUM})[\s|]*((?:x ?)?10 ?[\^*e]? ?3 ?\/ ?(?:[uµμ]l|mm3)|\/(?:mm3|[uµμ]l))`).exec(plano(linea));
    if (cel) { const k = cel[1][0].toUpperCase(); if (k === "B") omitidas.push(l); else pon([{ g: "hemo", n: k, v: cel[2], u: "%" }, { g: "hemo", n: k + "#", v: cel[3], u: cel[4] }], l); continue; }
    let xs = ["drogas", "copro"].includes(ctx.c) ? null : leerLinea(linea, orina());
    if (!xs && soloNombre(linea) && ls[i + 1]) { xs = leerLinea(linea + " " + ls[i + 1], orina()); if (xs) linea += " " + ls[++i]; }
    if (xs) {
      saltaRef = false;
      while (ls[i + 1] && soloExtra(ls[i + 1])) { const m = leerLinea(linea + " " + ls[i + 1], orina()); if (!m) break; xs = m; linea += " " + ls[++i]; }
      if (!orina() && xs.some(x => ["Densidad", "Color", "Aspecto"].includes(x.n))) { ctx = { c: "uro", tipo: "" }; auto = true; xs = leerLinea(linea, true) ?? xs; }
      else if (orina() && xs.every(x => !["uro", "sed"].includes(x.g))) ctx = { c: "", tipo: "" };
      pon(xs, linea); continue;
    }
    if (saltaRef) { omitidas.push(l); continue; }
    /* Columnas o "nombre: valor" con un examen fuera de la lista */
    const col = linea.split(/ \| |:\s+/), v = col[1] && plano(col[1]), especial = ["uro", "sed", "copro", "drogas", "liq"].includes(ctx.c) && !auto;
    if (col.length > 1 && /\p{L}/u.test(col[0]) && col[0].length < 60 && !/\d{6}/.test(l) && (especial || linea.includes(" | ") && new RegExp(String.raw`^(?:[<>≤≥]?=?\s*${NUM}|${CUALI})$`).test(v))) { if (ctx.c === "drogas" && col.length > 3 && !linea.includes(" | ") || /,.+:/.test(linea)) { linea.split(/,\s+/).forEach(p => { const [a, ...b] = p.split(/:\s*/); b.length ? suelto(a, b.join(": "), "") : dudas.push(p); }); } else suelto(col[0], linea.includes(" | ") ? col[1] : col.slice(1).join(": "), linea.includes(" | ") ? col[2] : ""); continue; }
    const q = R_LIBRE.exec(plano(linea));
    if (q && !/\d{6}/.test(l) && !R_NO_EXAMEN.test(q[1]) && (q[3] || /^\D|[:=]/.test(q[2]) || /:/.test(linea) || q[1].split(" ").length < 5)) { suelto(linea.slice(0, q[1].length), q[2], q[3] ?? ""); continue; }
    if (/^(?:edad|cama|piso|habitacion|consultorio|turno|sexo)(?![a-z])/.test(t)) { omitidas.push(l); continue; }
    if (/\d/.test(l) && !/\d{6}/.test(l)) hoy().labs.push({ g: "crudo", n: "", v: frase(l) }); else dudas.push(l);
  }
  cierra();
  /* El nombre del paciente o de quien firma se repite en cada hoja: una línea repetida, solo con palabras, no es un resultado. */
  const rep = dudas.filter((l, i) => !/\d/.test(l) && /^\p{Lu}[\p{L}.]+(?: \p{Lu}[\p{L}.]+){1,6}$/u.test(l) && !/muestra|suero|plasma|hemoli|coagul|lipem|icteri|insuficien|critic|rechaz|pendiente|repetir|confirm|contamin|crecimiento/.test(plano(l)) && dudas.indexOf(l) !== dudas.lastIndexOf(l) && !R_CUALI.test(plano(l.split(" ").at(-1))));
  omitidas.push(...rep); dudas.splice(0, dudas.length, ...dudas.filter(l => !rep.includes(l)));
  if (soloRep) avisos.add("Solo venía la fecha del reporte: confirma la del estudio.");
  if (soloVal) avisos.add("Solo venía la fecha de validación: confirma la del estudio.");
  return { dias, omitidas, dudas, avisos };
}
const leerHecha = p => ({ hemograma: "hemo", bun: "renal", crt: "renal", ionograma: "iono", electrolitos: "iono", tp: "coag", tpt: "coag", "tamizaje de drogas de abuso": "drogas", "parcial de orina": "uro", "sedimento urinario": "sed", coproscopico: "copro", gases: "gases", "perfil hepatico": "hepat", "perfil lipidico": "lipid", "perfil tiroideo": "tiro", "perfil de hierro": "hierro" })[p];

/* Cultivo en una línea; el antibiograma conserva la CIM y su interpretación. */
function cultivo(xs, omitidas) {
  const a = [], r = [];
  for (const l of xs) {
    const t = plano(l), p = l.split(/ \| |:\s+/).map(x => x.trim()).filter(Boolean);
    if (/^(?:estado de|antibiotico)|mic.*interpr/.test(t)) { omitidas.push(l); continue; }
    if (p.length >= 2 && /^(?:sensible|resistente|intermedi[oa]|s|r|i)$/i.test(p.at(-1))) { const q = { s: "sensible", r: "resistente", i: "intermedio" }[p.at(-1).toLowerCase()] ?? p.at(-1).toLowerCase(); a.push([frase(p[0]), ...p.slice(1, -1), q].join(" ")); continue; }
    r.push(p.length > 1 ? `${frase(p[0])}: ${frase(p.slice(1).join(" "))}` : frase(l));
  }
  return r.concat(a.length ? [`Antibiograma: ${a.join(", ")}`] : []).join(". ");
}

const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
/* Lleva leucocitos, absolutos y plaquetas a células/µL. Devuelve null si no es seguro. */
function celulas(x, plq) {
  const u = plano(x.u ?? "").replace(/\s/g, ""), v = x.v.replace(/[<>≤≥=\s]/g, ""), k = /10[\^*e]?[39³⁹]|mil|^k\//.test(u);
  const punto = /^\d{1,3}([.,]\d{3})+$/.test(v), entero = Number(v.replace(/[.,]/g, "")), dec = Number(v.replace(",", "."));
  if (punto && (!k || v.split(/[.,]/).length > 2)) return !u && plq && entero < 2000 ? null : entero;
  if (!(dec >= 0)) return null;
  const tope = plq ? 2000 : 500;
  if (k) return dec >= (plq ? 5000 : 1000) ? dec : dec * 1000;
  if (/mm|[uµμ]l/.test(u)) return dec < 100 && /[.,]/.test(v) ? dec * 1000 : dec;
  return dec < (plq ? tope : 100) ? dec * 1000 : dec < tope ? null : dec;
}
/* Unidades que cambian el sentido de un valor cuando se escribe sin unidad. */
const RARAS = { Crt: /mol/, Glicemia: /mol/, BUN: /mol/, Lactato: /mg/, Hb: /mol|g\/l/, "Dímero D": /[uµμ]g\/ml|mg\/l/, Troponina: /ng\/ml|[uµμ]g\/l/, Calcio: /mol/, Magnesio: /mol/ };

/* Orden de los grupos en cada fecha. Lo que no está en la lista de Joe va entre la glicemia y el lactato; los gases, al final. */
const ORDEN_REP = ["hemo", "renal", "tropo", "iono", "gluc", "hepat", "lipid", "tiro", "hierro", "otros", "liq", "texto", "crudo", "lact", "pcr", "coag", "dimero", "etanol", "drogas", "emb", "uro", "sed", "copro", "gases"];
/* Un estudio sin resultado no se escribe. */
const R_SIN_DATO = /^\(?(?:sin lectura|sin dato|sin resultado|no disponible|no reportad[oa]|no se reporta|pendiente|en proceso)\)?\W*$/;
const densidad = v => v.replace(/^1[.,](0\d{0,2})$/, (_, x) => "1" + x.padEnd(3, "0")); // 1.030 → 1030
const ND = "(?:no disponible|no reportad[oa]|en proceso|pendiente|sin resultado|sin dato)", R_ND = new RegExp(ND, "i"), R_ND_SOLO = new RegExp(`(?::\\s*${ND}?)\\W*$`, "i"), R_ND_PAR = new RegExp(`\\s*\\(${ND}\\)`, "gi"), R_ND_FIN = new RegExp(`\\s*Conclusi[oó]n:\\s*${ND}?\\.?\\s*$`, "i");
const conDato = (l, avisos) => { if (!R_ND.test(l)) return l; const x = l.replace(R_ND_PAR, "").replace(R_ND_FIN, "");
  const g = /^(?:Hemograma|Electrolitos|Perfil [^:,]+|Parcial de orina|Sedimento urinario|Coprosc[oó]pico|Tamizaje de drogas de abuso|Gases):\s*/i.exec(x)?.[0] ?? "", todos = x.slice(g.length).split(/,\s+(?=\p{L})/u).filter(y => y.trim()), xs = todos.filter(y => !R_ND_SOLO.test(g && todos.length === 1 && !y.includes(":") ? ":" + y : y));
  for (const y of todos) if (!xs.includes(y) && avisos?.add) avisos.add(`${y.split(":")[0]}: sin resultado todavía. No lo puse en el reporte.`);
  return !xs.length || /^Gases/i.test(g) && xs.length === 1 && /^(?:arterial|venos[oa])$/i.test(xs[0]) ? null : g + xs.join(", "); };
function lineasDe(d, avisos) {
  const por = new Map(), out = [], de = g => Object.fromEntries((EXAMENES[g] ?? []).map(([n], i) => [n, i]));
  /* Un examen repetido el mismo día abre otra línea: no se pierde ninguno. */
  for (const x of d.labs) { const k = ["gases", "liq"].includes(x.g) ? x.g + x.tipo : x.g; if (!por.has(k)) por.set(k, []); const xs = por.get(k);
    if (["otros", "texto", "crudo"].includes(x.g) || !xs.length || xs.at(-1).some(y => y.n === x.n)) xs.push([x]); else xs.at(-1).push(x);
    if (RARAS[x.n]?.test(plano(x.u ?? "").replace(/\s/g, ""))) avisos.add(`${x.n} venía en ${x.u}: el reporte va sin unidad.`); }
  const orden = ORDEN_REP, sale = (g, t) => { if (t) out.push({ g, t }); };
  for (const [k, ins] of por) for (const xs of ins) {
    const g = xs[0].g, o = de(g), v = n => { const x = xs.find(y => y.n === n); return x && limpio(x.v, g === "gases"); }; // en gases, los decimales exactos del laboratorio
    if (g === "hemo") sale(g, hemograma(xs, avisos));
    else if (g === "coag") { const c = n => (v(n) ? `${n}: ${v(n)}${v("c" + n) ? ` (control ${v("c" + n)})` : ""}` : v("c" + n) && `Control ${n}: ${v("c" + n)}`); sale(g, [c("TP"), v("INR") && `INR: ${v("INR")}`, c("TPT"), v("Fibrinógeno") && `Fibrinógeno: ${v("Fibrinógeno")}`].filter(Boolean).join(", ")); }
    else if (g === "gases") sale(g, gasesDe(xs, v, avisos));
    else if (g === "crudo") sale(g, xs[0].v);
    else {
      const ORO = ["Aspecto", "Color", "Densidad", "pH", "Proteínas", "Leucocitos", "Esterasa leucocitaria", "Nitritos", "Glucosa", "Cuerpos cetónicos", "Urobilinógeno", "Bilirrubina", "Sangre", "Ácido ascórbico"], SED = ["Hematíes", "Leucocitos", "Células escamosas", "Bacterias"], COP = ["color", "consistencia", "ph", "sangre oculta", "flora bacteriana", "leucocitos", "hematies", "levaduras", "parasitos intestinales"];
      const pos = n => { const i = g === "uro" ? ORO.indexOf(n) : g === "sed" ? SED.indexOf(n) : g === "copro" ? COP.indexOf(plano(n)) : o[n] ?? -1; return i < 0 ? 99 : i; };
      const val = x => { let y = limpio(x.v); if (g === "uro" && x.n === "Densidad") y = densidad(y); if (x.n === "Etanol") y = y.replace(/^<\s*/, "Menor a "); if (x.n === "Prueba de embarazo") y = y.replace(/^(Negativ|Positiv|Indeterminad)o$/, "$1a"); if (g === "sed" && /campo|xc|cpa/i.test((x.u ?? "") + x.v) && /\d$/.test(y)) y += " por campo"; return y; };
      const pre = { iono: "Electrolitos: ", drogas: "Tamizaje de drogas de abuso: ", uro: "Parcial de orina: ", sed: "Sedimento urinario: ", copro: "Coproscópico: ", hepat: "Perfil hepático: ", lipid: "Perfil lipídico: ", tiro: "Perfil tiroideo: ", hierro: "Perfil de hierro: ", liq: xs[0].tipo + ": " }[g] ?? "";
      sale(g, pre + (g === "drogas" ? tamizaje(xs, avisos) : [...xs].sort((a, b) => pos(a.n) - pos(b.n))).map(x => `${x.n}: ${g === "texto" ? x.v : val(x)}`).join(", "));
    }
  }
  out.unshift(...d.hechas); // lo ya reportado va antes que lo adicionado
  const vistas = new Set(), fin = out.map((x, i) => ({ ...x, i })).sort((a, b) => orden.indexOf(a.g) - orden.indexOf(b.g) || a.i - b.i).filter(x => { const largo = x.t.split(", ").length > 2; if (largo && vistas.has(x.t)) { avisos.add("Quité una línea que estaba pegada dos veces, idéntica."); return false; } vistas.add(x.t); return true; });
  return fin.map(x => conDato(tildar(x.t), avisos)).filter(Boolean);
}
function hemograma(xs, avisos) {
  const de = n => xs.find(y => y.n === n), r = [], cel = (x, plq, n) => { const c = celulas(x, plq), s = /^\s*([<>])/.exec(x.v)?.[1]; if (c == null) { avisos.add(`${n}: no es claro si ${x.v} está en miles. Quedó como venía.`); return limpio(x.v); }
    if (plq ? c < 5000 || c > 1500000 : n === "Leucocitos" && (c < 200 || c > 300000)) avisos.add(`Verifica ${n}: ${miles(c)}.`); return (s ? s + " " : "") + miles(c); };
  const L = de("Leucocitos"); if (L) r.push(`Leucocitos: ${cel(L, false, "Leucocitos")}`);
  const sueltos = ["N", "L", "M", "E"].map(de).filter(x => x && !x.u), mayor = Math.max(0, ...sueltos.map(x => Number(x.v.replace(",", ".")) || 0));
  for (const k of ["N", "L", "M", "E"]) {
    let p = de(k), a = de(k + "#");
    if (p && !p.u) { const n = Number(p.v.replace(",", ".")); if (!a && (p.sahi || n > 100)) { a = p; p = null; } else if (mayor <= 20) { avisos.add(`${k}: no es claro si ${p.v} es porcentaje o valor absoluto.`); r.push(`${k} ${limpio(p.v)}`); continue; } }
    const b = a && (Number(a.v.replace(",", ".")) === 0 ? "0" : cel(a, false, k));
    if (p) r.push(`${k} ${limpio(p.v)}%${b ? ` (${b})` : ""}`); else if (b) r.push(`${k} ${b}`);
  }
  for (const n of ["Cayados", "Hb", "VCM", "HCM", "HTO"]) if (de(n)) r.push(`${n} ${limpio(de(n).v)}${n === "Cayados" && de(n).u === "%" ? "%" : ""}`);
  if (de("PLQ")) r.push(`PLQ ${cel(de("PLQ"), true, "Plaquetas")}`);
  return "Hemograma: " + r.join(", ");
}
function gasesDe(xs, v, avisos) {
  const tipo = xs[0].tipo, num = x => Number(String(x ?? "").replace(",", ".")), hco3 = v("HCO3c") ?? v("HCO3") ?? v("HCO3s"), ph = v("pH")?.replace(",", ".");
  let f = num(v("FiO2")); if (f > 1) f /= 100; const ok = f >= 0.21 && f <= 1, art = tipo === "Arterial", po = num(v("PO2")), sat = num(v("Sat")), rel = (n, x, dado) => (art || dado ? (ok && x > 0 && art ? `${n}: ${Math.round(x / f + 1e-9)}` : dado && `${n}: ${dado}`) : null);
  if (!tipo) avisos.add("Los gases no dicen si son arteriales o venosos: no calculé PaO2/FiO2.");
  if (v("FiO2") && !ok) avisos.add(`Verifica la FiO2: ${v("FiO2")}.`);
  const p = [tipo, ph && `pH: ${ph}`, v("PO2") && `PO2: ${v("PO2")}`, v("PCO2") && `PCO2: ${v("PCO2")}`, hco3 && `HCO3: ${hco3}`, rel("PaO2/FiO2", po, v("PaFi")), rel("SatO2/FiO2", sat, v("SaFi")), !art && v("Sat") && `SatO2: ${v("Sat")}`].filter(Boolean);
  return `Gases: ${p.join(", ")}${v("FiO2") ? ` (FiO2 ${ok ? Number((f * 100).toFixed(1)) : v("FiO2")}%)` : ""}`;
}
function reporteDe(texto, may) {
  const a = analizar(texto), M = may ? mayusculas : x => x, fs = [...a.dias.keys()].sort((x, y) => clave(x).localeCompare(clave(y)));
  if (!fs.some(f => a.dias.get(f).labs.some(x => x.g !== "crudo") || a.dias.get(f).hechas.length || a.dias.get(f).est.length || a.dias.get(f).img.length)) return { texto: M(tildar(frase2(sinVisor(texto).replace(R_REPORTE, " ").trim()))), omitidas: [], dudas: [], avisos: [], n: 0 };
  const lab = [], est = [], img = [];
  for (const f of fs) { const d = a.dias.get(f), h = f ? [`> ${f}:`] : [], ls = lineasDe(d, a.avisos); if (ls.length) lab.push([...h, ...ls].join("\n")); if (d.est.length) est.push([...h, ...d.est].join("\n")); const im = d.img.map(x => conDato(x, a.avisos)).filter(Boolean); if (im.length) img.push([...h, ...im].join("\n")); }
  if (a.dias.has("")) a.avisos.add("Hay resultados sin fecha: agrégala arriba, por ejemplo 29/12/2026.");
  return { texto: M(lab.concat(est.length ? ["OTROS ESTUDIOS\n" + est.join("\n")] : [], img.length ? ["IMAGEN\n" + separar(img.join("\n").split("\n")).join("\n")] : []).join("\n\n")), omitidas: a.omitidas, dudas: a.dudas, avisos: [...a.avisos], n: lab.length + est.length + img.length };
}
/* Texto libre sin exámenes ni título de imagen: queda igual, solo en minúscula si venía en mayúscula. */
const frase2 = t => String(t).trim().split(/\r?\n/).map(l => minusculas(l, true)).join("\n");
/* µ queda igual: en mayúscula se ve como M y µg pasaría por mg. */
const mayusculas = t => t.split(/([µμ])/).map((x, i) => (i % 2 ? "µ" : x.toUpperCase())).join("");
/* Pasa a minúscula un texto escrito todo en mayúscula. Conserva encabezados, siglas y códigos como L4 o SpO2. Con "todo", también las líneas cortas. */
const SIGLAS = new Set("QT QTC QRS PR ABCDE ACV AINES ALT AST AVDI BUN DAI DM ECG EKG EPOC ETCO EV FC FR FV GCS HTA IAM IM INR IOT IV LCR PAD PAM PAS PCR PTT RCP RM RX SC SDRA SNC SNG SV TA TAC TAD TAM TAS TCE TEP TP TV TVP UCI VIH VMI VMNI VO VD VI AD AI FEVI TAPSE PSAP LSD LID LSI LII UH DD AMP BZO COC THC MET OPI MOP BAR TCA PCP MTD MDMA FEN CIM BLEE UFC KPC NDM GGT LDH AP PA RADS VDRL RPR ANA ANCA DNA RNA PCR HCG BHCG HCV HBV VPH TSH T4 IGG IGM IGA NS1 BK KOH".split(" "));
const FORMAS = { mmhg: "mmHg", cmh2o: "cmH2O", meq: "mEq", ml: "mL", dl: "dL", kcal: "kcal", spo2: "SpO2", fio2: "FiO2", pao2: "PaO2", paco2: "PaCO2", ph: "pH", glasgow: "Glasgow", prolene: "Prolene", vicryl: "Vicryl",
  ...Object.fromEntries("Murphy Douglas Morison Hounsfield Meckel Crohn Hodgkin Bosniak Fleischner Kerley Hampton Westermark Gerota Glisson Schatzker Weber Schmorl Modic Colles Charcot Virchow Wirsung Vater Oddi Treitz Spiegel Hartmann Stanford Balthazar Fazekas Willis Monro Silvio Chilaiditi Bochdalek Baker Pott".split(" ").map(w => [w.toLowerCase(), w])) };
const enMayuscula = (t, min = 20) => { const l = t.match(/\p{L}/gu) ?? []; return l.length > min && l.filter(c => c !== c.toLowerCase()).length / l.length > .8; };
const minusculas = (t, todo) => t.split("\n").map(l => {
  if (!enMayuscula(l, todo ? 4 : 20) || /^\W*[.:=*#-]{3}/.test(l) || !todo && l.trim().length <= 60 && !/[.,;]/.test(l)) return l;
  return l.replace(/[\p{L}\d]+/gu, w => FORMAS[w.toLowerCase()] ?? (SIGLAS.has(w) || /^\p{Lu}+\d/u.test(w) ? w : w.toLowerCase()))
    .replace(/(^[^\p{L}\d]*|[.!?:]\s+)(\p{Ll})(?!H\b)/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b(bi|ti|pi|li|lung)-RADS/gi, w => w.toUpperCase());
}).join("\n");
/* Del reporte a los scores: el valor más reciente de cada examen, en las unidades de la app. Los gases salen todos de un mismo día y tipo.
   Devuelve { pac, ext, sel, usados: [{ n, v, f, viejo }], avisos }. "sel" guarda la opción elegida de cada ítem. */
const PAC_LAB = { Crt: "creat", BUN: "bun", Sodio: "na", Cloro: "cl", Albúmina: "alb", Lactato: "lact", LDH: "ldhs", Glicemia: "glus" };
const corte = (v, ...cs) => cs.filter(c => v >= c).length;
const ITEM_LAB = {
  PLQ: { sofa: ["i1", v => 4 - corte(v, 20, 50, 100, 150)], isth: ["i0", v => 2 - corte(v, 50, 100)], preec: ["i1", v => +(v < 100)] },
  "Bilirrubina total": { sofa: ["i2", v => corte(v, 1.2, 2, 6, 12)], child: ["i0", v => (v < 2 ? 0 : v <= 3 ? 1 : 2)], asge: ["i2", v => +(v > 4)] },
  INR: { child: ["i2", v => (v < 1.7 ? 0 : v <= 2.3 ? 1 : 2)], aims65: ["i1", v => +(v > 1.5)] },
  Leucocitos: { lrinec: ["i1", v => (v < 15 ? 0 : v <= 25 ? 1 : 2)], ranson: ["i1", v => +(v > 16)], tg18: ["i1", v => +(v > 18)], alvarado: ["l", v => +(v > 10)], air: ["i5", v => corte(v, 10, 15)], alt70: ["i1", v => +(v >= 10)], sirs: ["i3", v => (v > 12 || v < 4 ? 1 : undefined)] },
  Hb: { tash: ["i3", v => corte(v, 7, 9, 10, 11, 12)], gbs: ["i1", (v, sexo) => (v < 10 ? 3 : sexo === "M" ? (v >= 13 ? 0 : v >= 12 ? 1 : 2) : sexo === "F" ? (v >= 12 ? 0 : 1) : undefined)], lrinec: ["i2", v => (v > 13.5 ? 0 : v >= 11 ? 1 : 2)], oakland: ["i6", v => corte(v, 7, 9, 11, 13, 16)] },
  Glicemia: { lrinec: ["i5", v => +(v > 180)], ranson: ["i2", v => +(v > 200)], psi: ["i14", v => +(v >= 250)] },
  HTO: { psi: ["i15", v => +(v < 30)], sfsr: ["i1", v => +(v < 30)] },
};
function paraScores(texto, sexo) {
  const { dias } = analizar(texto), orden = [...dias.keys()].sort((a, b) => clave(b).localeCompare(clave(a))), hoy = orden.find(f => dias.get(f).labs.length), o = { pac: {}, ext: {}, sel: {}, usados: [], avisos: [] }, S = new Set(["liq", "uro", "sed", "copro", "drogas", "verb", "gases"]);
  const num = v => { const m = /^\*?\s*(\d+(?:[.,]\d+)?)\s*(?:%|$)/.exec(String(v ?? "").trim()); return m ? Number(m[1].replace(",", ".")) : undefined; }, txt = v => String(Number(v.toFixed(2))).replace(".", ",");
  const usa = (n, v, f) => o.usados.push({ n, v: txt(v), f, viejo: f !== hoy }), en = (c, k, v) => { if (v !== undefined) (o.sel[c] ??= {})[k] = v; };
  const saca = (n, xs) => { const vs = xs.filter(l => l.n === n).map(l => ({ v: num(l.v), u: String(l.u ?? "").toLowerCase() })).filter(x => x.v !== undefined); return vs; };
  const varios = (n, vs, f) => { if (new Set(vs.map(x => x.v)).size > 1) o.avisos.push(`${n}: hay ${vs.length} valores${f ? ` el ${f}` : ""}. Usé ${txt(vs.at(-1).v)}; revísalo.`); };
  for (const n of new Set([...Object.keys(PAC_LAB), ...Object.keys(ITEM_LAB), "Urea"])) for (const f of orden) {
    const vs = saca(n, dias.get(f).labs.filter(l => !S.has(l.g))); if (!vs.length) continue; let { v, u } = vs.at(-1);
    if (n === "Lactato" && /mg/.test(u)) v /= 9; else if ((n === "Albúmina" || n === "Hb") && /g\/l$/.test(u)) v /= 10; else if (RARAS[n]?.test(u) || /mol/.test(u) && !/Lactato|Sodio|Cloro/.test(n)) { o.avisos.push(`${n}: no lo usé porque viene en ${u}.`); break; }
    if (n === "Leucocitos" && v >= 500 || n === "PLQ" && v >= 2000) v /= 1000;
    if (n === "Urea") { if (o.pac.bun) break; v /= 2.14; o.avisos.push("BUN calculado desde la urea."); o.pac.bun = txt(v); usa("BUN", v, f); break; }
    varios(n, vs, f); usa(n, v, f);
    if (PAC_LAB[n]) o.pac[PAC_LAB[n]] = txt(v); for (const [c, [k, fn]] of Object.entries(ITEM_LAB[n] ?? {})) en(c, k, fn(v, sexo));
    if (n === "INR") (o.ext.meld ??= {}).inr = txt(v); if (n === "Bilirrubina total") (o.ext.meld ??= {}).bili = txt(v); if (n === "Hb") (o.ext.gases ??= {}).hb = txt(v);
    break;
  }
  const f = orden.find(x => dias.get(x).labs.some(l => l.g === "gases" && l.n === "pH")), gs = f === undefined ? [] : dias.get(f).labs.filter(l => l.g === "gases");
  for (const [ven, xs] of [[false, gs.filter(l => l.tipo !== "Venoso")], [true, gs.filter(l => l.tipo === "Venoso")]]) {
    if (!xs.length) continue; const nom = ven ? " venoso" : "", dato = n => { const vs = saca(n, xs); if (!vs.length) return undefined; varios(n + nom, vs, f); return vs.at(-1).v; };
    if (ven) { const e = o.ext.gases ??= {}; for (const [n, k] of [["PCO2", "pvco2"], ["PO2", "pvo2"], ["Sat", "svo2"]]) { const v = dato(n); if (v !== undefined) { e[k] = txt(v); usa(n + nom, v, f); } }
      if (gs.every(l => l.tipo === "Venoso")) o.avisos.push("Los gases son venosos: van a los campos venosos y no sirven para la PaFi."); continue; }
    if (!xs[0].tipo) o.avisos.push("Los gases no dicen si son arteriales: los tomé como arteriales.");
    const hco3 = dato("HCO3c") ?? dato("HCO3") ?? dato("HCO3s"); let fi = dato("FiO2"); if (fi <= 1) fi *= 100; const g = { ph: dato("pH"), pco2: dato("PCO2"), po2: dato("PO2"), hco3, fio2: fi >= 21 && fi <= 100 ? fi : undefined };
    for (const [k, n] of [["ph", "pH"], ["pco2", "PCO2"], ["po2", "PO2"], ["hco3", "HCO3"], ["fio2", "FiO2"]]) if (g[k] !== undefined) { o.pac[k] = txt(g[k]); usa(n, g[k], f); }
    const pf = g.po2 && g.fio2 ? g.po2 / g.fio2 * 100 : dato("PaFi"), sa = dato("Sat"); if (sa !== undefined && sa >= 20) (o.ext.gases ??= {}).sao2 = txt(sa);
    if (pf) { en("sofa", "i0", pf >= 400 ? 0 : pf >= 300 ? 1 : 2); if (pf < 200) o.avisos.push(`PaFi de ${Math.round(pf)}: puse 2 puntos en SOFA. Con soporte ventilatorio son ${pf < 100 ? 4 : 3}: cámbialo.`); }
  }
  if (o.usados.some(x => x.viejo)) o.avisos.push("Hay datos de fechas distintas: revisa que sirvan para el mismo momento.");
  return o;
}
/* ---------- Reporte con IA ---------- */
/* Quita del texto lo que identifica a personas antes de enviarlo. De esas líneas solo quedan las fechas de los estudios. */
function sinIdentidad(texto) {
  const ls = sinVisor(texto).replace(R_REPORTE, "\nFecha de reporte: $1\n").split(/\r?\n/), quien = new Set(), nombre = l => /^\s*\p{Lu}[\p{L}.]+(?:[ ^,]+\p{Lu}[\p{L}.]+){1,6}\s*$/u.test(l), veces = new Map();
  for (const l of ls) { const m = /^\W*(?:nombres?|apellidos?|paciente)(?! examen)[^:]{0,25}:\s*(.*)$/.exec(plano(l)); if (m) for (const w of m[1].split(/(?:^|\s)(?:documento|identificacion|c\.?c|edad|sexo|hc|historia|eps)(?![a-z])/)[0].split(/[^a-z]+/)) if (w.length > 1) quien.add(w); veces.set(l.trim(), (veces.get(l.trim()) ?? 0) + 1); }
  const omit = new Set(analizar(texto).omitidas), out = [], w = [...quien].join("|"), junto = w && new RegExp(`(?<![a-z])(?:${w})(?:[\\s^,]+(?:${w})(?![a-z]))+`, "g");
  ls.forEach((l, i) => {
    const t = plano(l).replace(/^[\s|>*]+/, ""), f = [...l.matchAll(R_FECHAS)].filter(m => !/nacim|impres|ingreso|orden|solicit|egreso|vencim/i.test(m[1])).map(m => `Fecha${m[1].trimEnd()}: ${m[2]}`);
    const firma = R_FIRMA.test(t) && !/^(?:dosis|dlp|ctdi)/.test(t), sig = ls.slice(i + 1).find(x => x.trim());
    if (R_IDENT.test(t) || firma || /^(?:orden medica|numero de|nota \d+|importado|validado por|bacteriolog|registro medico)/.test(t)) { out.push(...f); return; }
    if (nombre(l) && (veces.get(l.trim()) > 1 && omit.has(l.trim()) || sig && R_FIRMA.test(plano(sig).trim()) && !/^\s*(?:dosis|dlp|ctdi)/.test(plano(sig)))) return;
    let x = l; if (junto) { let k = plano(x), m; junto.lastIndex = 0; const cortes = []; while ((m = junto.exec(k))) cortes.push([m.index, m.index + m[0].length]); for (const [a, b] of cortes.reverse()) x = x.slice(0, a) + x.slice(b); }
    out.push(x.replace(/(?:c\.?\s?c\.?|documento|c[eé]dula|identificaci[oó]n|historia cl[ií]nica)\s*(?:n\S{0,3}\s*)?[:#]?\s*[\d^.]{5,}/gi, "").replace(/(?<![\d.,])\d{8,}(?![\d.,]\d)/g, ""));
  });
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
/* Detalles de forma del reporte de la IA; no toca ningún valor. */
const ORDEN_IA = ["hemograma", "(?:bun|crt|urea|tfg)", "troponina", "electrolitos", "glicemia", "perfil hepatico", "perfil lipidico", "perfil tiroideo", "perfil de hierro", "(?!)", "lactato", "pcr", "(?:tp|inr|tpt|control tp|fibrinogeno)", "dimero d", "etanol", "tamizaje", "(?:prueba de embarazo|bhcg)", "parcial de orina", "sedimento", "coproscopico", "gases"].map(x => new RegExp(`^${x}(?![a-z])`)), OTROS_IA = 9;
/* Un renglón en blanco entre una imagen y la siguiente. */
const R_ESTUDIO = /^(?:tomografia|radiografia|ecografia|ecocardiograma|resonancia|angiografia|urografia|colangiografia|angio|uro|tac|tc|rx|eco|rmn?|doppler|mamografia|gammagrafia)(?![a-z])[^.]{0,140}?:/;
const separar = ls => ls.flatMap((l, i) => (i && (R_FECHA.test(plano(l)) || R_ESTUDIO.test(plano(l)) && !R_FECHA.test(plano(ls[i - 1]))) ? ["", l] : [l]));
/* Los exámenes de cada fecha en su orden. Una línea que no se reconoce sigue a la anterior. */
const PERFILES = { hepat: "Perfil hepático", lipid: "Perfil lipídico", tiro: "Perfil tiroideo", hierro: "Perfil de hierro" };
/* Rótulos que la IA olvida o cambia: Gases, Hemograma y los exámenes puestos en un perfil que no es el suyo. */
const rotular = l => { const x = l.trim();
  if (/^(?:arterial|venos[oa]), (?:pH|PO2|PCO2)/i.test(x)) return ["Gases: " + x];
  if (/^(?:Leucocitos: [\d.]+(?:,|$)|(?:N|Hb|VCM|HCM|HTO|PLQ):? \d)/.test(x)) return ["Hemograma: " + x.replace(/\b(Hb|VCM|HCM|HTO|PLQ|[NLME]): /g, "$1 ")];
  if (!/^perfil (?:hepatico|lipidico|tiroideo|de hierro):/.test(plano(x))) return [l];
  const por = new Map(), ini = x.slice(0, x.indexOf(":")), pon = (k, v) => por.set(k, [...(por.get(k) ?? []), v]); pon(ini, null);
  for (const y of x.slice(ini.length + 1).trim().split(/,\s+(?=\p{L})/u)) { let g = null, z = y; for (const k in EXAMENES) for (const [n] of EXAMENES[k]) if (k !== "omitir" && plano(y).startsWith(plano(n)) && /^:?\s/.test(y.slice(n.length))) { g = k; z = `${n}: ${y.slice(n.length).replace(/^:?\s+/, "")}`; }
    if (PERFILES[g]) pon(PERFILES[g], z); else if (g === "otros") pon(z, z); else pon(ini, y); }
  return [...por].map(([k, v]) => [k, v.filter(Boolean)]).filter(([, v]) => v.length).map(([k, v]) => (k === v[0] ? k : `${k}: ${v.join(", ")}`)); };
const R_HEPATICO = /^(?:ast|alt|ggt|fosfatasa alcalina|bilirrubina (?:total|directa|indirecta)|amilasa|lipasa)\s*:/;
const ordenar = ls0 => { const ls = []; let h = -1; // amilasa, lipasa y las demás sueltas se unen al perfil hepático de su fecha
  for (const l of ls0.flatMap(rotular)) { const p = plano(l.trim()); if (R_FECHA.test(p)) h = -1; if (/^perfil hepatico:/.test(p) || R_HEPATICO.test(p)) { const x = l.trim().replace(/^perfil hep[aá]tico:\s*/i, ""); if (h >= 0) { ls[h] += ", " + x; continue; } h = ls.push("Perfil hepático: " + x) - 1; continue; } ls.push(l); }
  const out = []; let g = [], r = -1; const cierra = () => { out.push(...g.sort((x, y) => x.r - y.r).map(x => x.l)); g = []; r = -1; };
  for (const l of ls) { const p = plano(l.trim()); if (!p || R_FECHA.test(p)) { cierra(); out.push(l); continue; } const k = ORDEN_IA.findIndex(x => x.test(p)); if (k >= 0) r = k; else if (/^[a-z][^:,]{1,40}: /.test(p)) r = OTROS_IA; g.push({ l, r }); }
  cierra(); return out; };
/* pH, PO2, PCO2 y HCO3 por fecha, tal como los reporta el laboratorio. */
const gasesPorFecha = t => { const m = {}; let f = ""; for (const l of String(t).split("\n")) { const d = R_FECHA.exec(plano(l.trim())); if (d) f = dia(d[1]); if (/^Gases:/.test(l)) for (const [, k, v] of l.matchAll(/(?<![\p{L}\d/])(pH|PO2|PCO2|HCO3): (\d+(?:\.\d+)?)(?![\d.])/gu)) (m[f + k] ??= []).push(v); } return m; };
/* La IA a veces pone un resultado en la fecha de la imagen. Si la línea es idéntica a la de las reglas y allí tiene una sola fecha (la que la precede en el texto), vuelve a esa. Lo demás no se mueve. */
const fechar = (ls, reglas) => { const llave = l => plano(l).replace(/\s+/g, " ").trim(), con = xs => { let f = ""; return xs.flatMap(l => { const k = llave(l), d = R_FECHA.exec(k); if (d) { f = dia(d[1]); return []; } return k ? [{ l, f, k }] : []; }); };
  const de = new Map(); for (const x of con(String(reglas).split(/\n(?=IMAGEN|OTROS ESTUDIOS)|^(?=IMAGEN|OTROS ESTUDIOS)/)[0].split("\n"))) de.set(x.k, (de.get(x.k) ?? new Set()).add(x.f));
  const xs = con(ls); let hubo = false, g = new Map(), vistos = new Set();
  for (const x of xs) { const s = de.get(x.k), f = s && !s.has(x.f) && s.size === 1 ? [...s][0] : x.f; if (f !== x.f) hubo = true; if (s && vistos.has(f + x.k)) continue; vistos.add(f + x.k); if (!g.has(f)) g.set(f, []); g.get(f).push(x.l); }
  if (!hubo) return ls;
  return [...g].sort(([x], [y]) => clave(x).localeCompare(clave(y))).flatMap(([f, l], i) => [...(i ? [""] : []), ...(f ? [`> ${f}:`] : []), ...ordenar(l)]); };
/* Un absoluto que la IA calculó: si las reglas tienen el mismo porcentaje ese día, queda el del laboratorio. */
const absolutos = (l, f, reglas) => { let g = ""; const m = new Map(); for (const r of String(reglas).split("\n")) { const d = R_FECHA.exec(plano(r.trim())); if (d) g = dia(d[1]); if (g === f && /^Hemograma:/.test(r)) for (const [, k, p, a] of r.matchAll(/\b([NLME]) ([\d.]+)% \(([\d.]+)\)/g)) { const c = k + Number(p); m.set(c, m.has(c) && m.get(c) !== a ? null : a); } }
  return l.replace(/\b([NLME]) ([\d.]+)% \(([\d.]+)\)/g, (t, k, p) => { const a = m.get(k + Number(p)); return a ? `${k} ${p}% (${a})` : t; }); };
/* Relaciones de los gases: si pH, PO2, PCO2 y HCO3 son los de las reglas, queda la línea de las reglas, que divide exacto. Si no, se recalcula PaO2/FiO2 con lo escrito. */
const gasExacto = (l, f, reglas) => { const lee = x => Object.fromEntries([...x.matchAll(/(?<![\p{L}\d/])([\p{L}\d/]+): ([\d.]+)/gu)].map(m => [m[1], Number(m[2])])), tipo = x => /^Gases: (\p{L}+)/u.exec(x)?.[1], a = lee(l); let g = ""; const xs = [];
  for (const r of String(reglas).split("\n")) { const d = R_FECHA.exec(plano(r.trim())); if (d) g = dia(d[1]); if (g === f && /^Gases:/.test(r) && tipo(r) === tipo(l)) { const b = lee(r); if (["pH", "PO2", "PCO2", "HCO3"].every(k => a[k] === b[k]) && Object.keys(a).every(k => k in b)) xs.push(r); } }
  if (xs.length === 1) return xs[0];
  const fi = Number(/FiO2 (\d+(?:\.\d+)?)\s*%/.exec(l)?.[1]) / 100; return fi >= .21 && fi <= 1 && a.PO2 && tipo(l) === "Arterial" ? l.replace(/PaO2\/FiO2: [\d.]+/, `PaO2/FiO2: ${Math.round(a.PO2 / fi + 1e-9)}`) : l; };
const pulirIA = (t, reglas = "") => {
  const ls = tildar(String(t).trim()).split("\n").map(l => conDato(l.trimEnd())).filter((l, n, xs) => l != null && !(R_FECHA.test(plano(l)) && /^(?:$|imagen)/.test(plano(xs.slice(n + 1).find(y => y?.trim()) ?? "").replace(R_FECHA, "")))), i = ls.findIndex(l => /^\s*imagen(?:es)?\s*:?\s*$/i.test(l)), lab = i < 0 ? ls : ls.slice(0, i), gas = gasesPorFecha(reglas); let f = "", f2 = "";
  let a = ordenar(lab.map(l => l.replace(/^Hemograma:.*/, h => h.replace(/\b(Hb|VCM|HCM|HTO|PLQ|[NLME]): /g, "$1 ")).replace(/^coagulaci[oó]n:\s*(?=TP|INR|TPT)/i, "").replace(/^BUN y creatinina:\s*(?=BUN|Crt)/i, "").replace(/^(Etanol:)\s*<\s*/i, "$1 Menor a "))).map(l => {
    const d = R_FECHA.exec(plano(l.trim())); if (d) f = dia(d[1]);
    return !/^Gases:/.test(l) ? l : l.replace(/(?<![\p{L}\d/])(pH|PO2|PCO2|HCO3): (\d+(?:\.\d+)?)(?![\d.])/gu, (todo, k, v) => { const xs = new Set((gas[f + k] ?? []).filter(x => Number(x) === Number(v))); return xs.size === 1 ? `${k}: ${[...xs][0]}` : todo; }); }).map(l => { const d = R_FECHA.exec(plano(l.trim())); if (d) f2 = dia(d[1]); return /^Gases:/.test(l) ? gasExacto(l, f2, reglas) : /^Hemograma:/.test(l) ? absolutos(l, f2, reglas) : /^Parcial de orina:/.test(l) ? l.replace(/(Densidad: )([\d.,]*\d)/, (_, x, v) => x + densidad(v)) : l; });
  const b = i < 0 ? [] : ls.slice(i + 1).filter(l => l.trim()).map(l => l.replace(/((?:^|[^\s.\d][.:])\s*)(?<=^|\s)(\p{Ll})/gu, (_, x, y) => x + y.toUpperCase()));
  let u = ""; const c = b.filter(l => { const d = R_FECHA.exec(plano(l.trim())); if (!d) return true; const igual = dia(d[1]) === u; u = dia(d[1]); return !igual; }); // la misma fecha no se repite
  a = fechar(a, reglas); while (a.length && !a.at(-1).trim()) a.pop();
  return [...a, ...(i < 0 ? [] : [...(a.length ? [""] : []), "IMAGEN", ...separar(c)])].join("\n"); };
/* Compara el reporte de la IA con el de las reglas y con el texto de origen. Devuelve lo que la persona debe mirar. */
function compararReportes(reglas, ia, fuente) {
  const pto = t => t.replace(/(\d),(?=\d)/g, "$1."), corto = n => (n.includes(".") ? n.replace(/\.?0+$/, "") : n), nums = t => [...pto(String(t)).matchAll(/\d+(?:\.\d+)*/g)].map(m => m[0]), palabras = t => plano(t).match(/[a-z]+|\d+(?:[.,]\d+)*/g)?.map(pto) ?? [];
  const partes = t => { let f = "", img = false; const items = new Map(), lect = [];
    for (const l of String(t).split("\n").map(x => x.trim()).filter(Boolean)) { const p = plano(l);
      if (/^(?:imagen(?:es)?|otros estudios)\s*:?$/.test(p)) { img = true; continue; } const d = R_FECHA.exec(p); if (d) { f = dia(d[1]); continue; }
      if (img) { lect.push(l); continue; }
      const g = /^(hemograma|electrolitos|ionograma|gases|perfil [a-z ]+|tamizaje de drogas de abuso|parcial de orina|sedimento urinario|coproscopico)\s*:\s*/.exec(p), n = g ? l.slice(0, g[1].length) : "";
      for (const x of (g ? l.slice(g[0].length) : l).split(/,\s+(?=\p{L})/u)) { const propio = /^(?:gases|parcial|sedimento|coproscopico)/.test(plano(n)); items.set(f + (propio ? plano(n) : "") + pto(plano(x)).replace(/[\s:]+/g, "").replace(/\.$/, ""), (f ? f.slice(0, 5) + " " : "") + (propio ? n + ", " : "") + x); } }
    return { items, lect }; };
  const a = partes(reglas), b = partes(ia), hay = new Set();
  for (const n of [...nums(fuente), ...nums(reglas)]) { hay.add(corto(n)); const v = Number(n); if (Number.isFinite(v)) for (const y of [v, v * 1000]) if (y >= 1000) hay.add(corto(String(Math.round(y)).replace(/\B(?=(?:\d{3})+$)/g, "."))); }
  const cuerpo = String(ia).split("\n").filter(l => !R_FECHA.test(plano(l.trim()))).join("\n").replace(/\b(?:P[CO]?O2|PaO2|SatO2|FiO2|HCO3|T[34]|C[34]|B12)\b/gi, "");
  const nuevos = [...new Set(nums(cuerpo).filter(n => !hay.has(corto(n))))], x = palabras(a.lect.join(" ")), y = palabras(b.lect.join(" ")), sx = new Set([...x, ...palabras(fuente), "conclusion"]), sy = new Set(y);
  const lectura = x.join(" ") === y.join(" ") ? null : { nuevas: [...new Set(y.filter(w => !sx.has(w)))], faltan: [...new Set(x.filter(w => !sy.has(w)))] };
  const dicho = new Set([...palabras(fuente), ...palabras(reglas)]), ajeno = z => { const n = palabras(z.replace(/^\d\d\/\d\d /, "").replace(/^[^:,]+, /, "").split(":")[0]).filter(w => /^[a-z]{4}/.test(w)); return z.includes(": ") && n.length > 0 && !n.some(w => dicho.has(w)); }; // el nombre de un examen que no está en el texto
  const cualis = [...b.items].filter(([k, z]) => !a.items.has(k) && (ajeno(z) || /(?:detectable|negativ[oa]|positiv[oa]|reactiv[oa]|normal)\W*$/i.test(z))).map(z => z[1].replace(/^\d\d\/\d\d /, "").replace(/^[^:,]+, /, ""));
  return { cualis, nuevos, soloIA: [...b.items].filter(([k]) => !a.items.has(k)).map(z => z[1]), faltan: [...a.items].filter(([k]) => !b.items.has(k)).map(z => z[1]), lectura };
}

if (typeof module !== "undefined") module.exports = { sinIdentidad, pulirIA, compararReportes, paraScores, PAC_LAB, ITEM_LAB, analizar, reporteDe, mayusculas, minusculas, enMayuscula, leerLinea };
