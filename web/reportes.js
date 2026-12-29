/* Reportador. Para agregar un examen: [id, nombre, unidad] en su grupo.
   Para agregar un estudio: [id, nombre, [[campo, frase de normalidad], ...]].
   Solo se reporta lo que se escribe; las frases normales nunca vienen puestas. */
const LABS = [
  ["Hemograma", [["leu", "Leucocitos", "/mm³"], ["neu", "Neutrófilos", "%"], ["lin", "Linfocitos", "%"], ["hb", "Hemoglobina", "g/dL"], ["hto", "Hematocrito", "%"], ["plq", "Plaquetas", "/mm³"]]],
  ["Función renal y electrolitos", [["crea", "Creatinina", "mg/dL"], ["bun", "BUN", "mg/dL"], ["na", "Sodio", "mEq/L"], ["k", "Potasio", "mEq/L"], ["cl", "Cloro", "mEq/L"], ["ca", "Calcio", "mg/dL"], ["mg", "Magnesio", "mg/dL"], ["p", "Fósforo", "mg/dL"]]],
  ["Gases arteriales", [["ph", "pH", ""], ["pco2", "PaCO₂", "mmHg"], ["po2", "PaO₂", "mmHg"], ["hco3", "HCO₃", "mEq/L"], ["be", "Base exceso", "mEq/L"], ["sao2", "SaO₂", "%"], ["fio2", "FiO₂", "%"], ["lac", "Lactato", "mmol/L"]]],
  ["Metabólico", [["glu", "Glucemia", "mg/dL"], ["hba1c", "HbA1c", "%"], ["cet", "Cetonas", ""]]],
  ["Perfil hepático y páncreas", [["ast", "AST", "U/L"], ["alt", "ALT", "U/L"], ["fa", "Fosfatasa alcalina", "U/L"], ["ggt", "GGT", "U/L"], ["bt", "Bilirrubina total", "mg/dL"], ["bd", "Bilirrubina directa", "mg/dL"], ["alb", "Albúmina", "g/dL"], ["lip", "Lipasa", "U/L"], ["ami", "Amilasa", "U/L"]]],
  ["Coagulación", [["pt", "PT", "s"], ["inr", "INR", ""], ["ptt", "PTT", "s"], ["fib", "Fibrinógeno", "mg/dL"], ["dd", "Dímero D", ""]]],
  ["Cardíacos", [["tro", "Troponina", ""], ["tro2", "Troponina de control", ""], ["bnp", "BNP o NT-proBNP", "pg/mL"], ["ck", "CK total", "U/L"]]],
  ["Infección e inflamación", [["pcr", "PCR", ""], ["pct", "Procalcitonina", "ng/mL"], ["vsg", "VSG", "mm/h"], ["vih", "VIH", ""], ["sif", "Prueba treponémica", ""], ["hemo", "Hemocultivos", ""]]],
  ["Uroanálisis y embarazo", [["uden", "Densidad", ""], ["uph", "pH urinario", ""], ["unit", "Nitritos", ""], ["uest", "Esterasa leucocitaria", ""], ["uleu", "Leucocitos", "por campo"], ["uhem", "Hematíes", "por campo"], ["ubac", "Bacterias", ""], ["hcg", "Prueba de embarazo", ""]]],
  ["Otros paraclínicos", [["otros", "Otros", ""]]],
];
const ESTUDIOS = [
  ["rxt", "Radiografía de tórax", [["Tráquea y mediastino", "Tráquea central, mediastino de amplitud normal"], ["Silueta cardíaca", "Silueta cardíaca de tamaño normal"], ["Parénquima pulmonar", "Sin consolidaciones ni opacidades"], ["Pleura", "Ángulos costofrénicos libres, sin neumotórax"], ["Estructuras óseas", "Sin lesiones óseas evidentes"], ["Dispositivos", "Sin dispositivos"]]],
  ["rxe", "Radiografía de extremidad", [["Región y proyecciones", ""], ["Corticales", "Corticales íntegras, sin trazos de fractura"], ["Articulación", "Relaciones articulares conservadas"], ["Tejidos blandos", "Tejidos blandos sin alteraciones"]]],
  ["tcc", "TC de cráneo simple", [["Parénquima", "Sin hemorragia intracraneal, diferenciación sustancia gris-blanca conservada"], ["Sistema ventricular y cisternas", "Ventrículos de tamaño normal, cisternas de la base permeables"], ["Línea media", "Línea media centrada"], ["Estructuras óseas", "Sin fracturas"]]],
  ["tct", "TC o angioTC de tórax", [["Arterias pulmonares", "Sin defectos de llenamiento en las arterias pulmonares"], ["Aorta", "Aorta de calibre normal, sin disección"], ["Parénquima pulmonar", "Sin consolidaciones ni vidrio esmerilado"], ["Pleura y pericardio", "Sin derrame pleural ni pericárdico"], ["Corazón", "Sin signos de sobrecarga de cavidades derechas"]]],
  ["tca", "TC de abdomen y pelvis", [["Hígado y vía biliar", "Hígado de aspecto normal, vía biliar no dilatada"], ["Páncreas y bazo", "Páncreas y bazo sin alteraciones"], ["Riñones y vía urinaria", "Riñones sin hidronefrosis ni litiasis"], ["Asas y apéndice", "Asas no distendidas, apéndice de calibre normal"], ["Líquido y gas libre", "Sin líquido ni gas libre"], ["Vasos", "Aorta de calibre normal"]]],
  ["eco", "Ecografía abdominal", [["Hígado", "Hígado de tamaño y ecogenicidad normales"], ["Vesícula", "Vesícula de paredes finas, sin cálculos"], ["Vía biliar", "Vía biliar no dilatada"], ["Riñones", "Riñones sin hidronefrosis"], ["Apéndice", ""], ["Líquido libre", "Sin líquido libre"]]],
  ["fast", "E-FAST", [["Hepatorrenal", "Sin líquido libre"], ["Esplenorrenal", "Sin líquido libre"], ["Pelvis", "Sin líquido libre"], ["Pericardio", "Sin derrame pericárdico"], ["Pleura derecha", "Deslizamiento pleural presente, sin derrame"], ["Pleura izquierda", "Deslizamiento pleural presente, sin derrame"]]],
  ["ecg", "Electrocardiograma", [["Ritmo y frecuencia", ""], ["Eje", "Eje normal"], ["PR, QRS y QTc", ""], ["Segmento ST", "Sin cambios del segmento ST"], ["Onda T", "Sin alteraciones de la onda T"]]],
  ["otro", "Otro estudio", [["Nombre del estudio", ""], ["Hallazgos", ""]]],
];
const limpio = t => String(t ?? "").trim().replace(/\s+/g, " ").replace(/[.\s]+$/, "");
/* "2026-12-29T14:05" a "29/12/2026 14:05" */
const fechaCorta = f => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/.exec(f ?? ""); return m ? ` (${m[3]}/${m[2]}/${m[1]} ${m[4]})` : ""; };
const pafi = l => { const n = k => Number(limpio(l[k]).replace(",", ".")), o = n("po2"), f = n("fio2"); return o > 0 && f >= 21 && f <= 100 ? Math.round(o / (f / 100)) : null; };
const reporteLabs = (l, fecha) => {
  const g = LABS.map(([t, xs]) => {
    const v = xs.filter(x => limpio(l[x[0]])).map(([id, n, u]) => { const x = limpio(l[id]); return `${id === "otros" ? "" : n + " "}${x}${u && /^[<>]?\s*[-+]?\d[\d.,]*$/.test(x) ? (u === "%" ? "" : " ") + u : ""}`; });
    if (t === "Gases arteriales" && pafi(l)) v.push(`PaFi ${pafi(l)}`);
    return v.length ? `${t}: ${v.join(", ")}.` : "";
  }).filter(Boolean);
  return g.length ? `Paraclínicos${fechaCorta(fecha)}:\n${g.join("\n")}` : "";
};
const reporteImagen = ([id, nombre, campos], d = {}) => {
  const c = d.c ?? {}, dx = limpio(d.dx); let xs = campos.map(([n], i) => [n, limpio(c[i])]).filter(x => x[1]), t = nombre;
  if (id === "otro") { t = limpio(c[0]) || nombre; xs = xs.filter(x => x[0] !== "Nombre del estudio"); }
  if (!xs.length && !dx) return "";
  return `${t}${fechaCorta(d.f)}${d.l ? ", " + d.l : ""}:\n${xs.map(x => `${x[0]}: ${x[1]}.`).join("\n")}${dx ? `${xs.length ? "\n" : ""}Conclusión: ${dx}.` : ""}`;
};
const reporteCompleto = r => [reporteLabs(r.lab, r.fecha), ...ESTUDIOS.map(e => reporteImagen(e, r.img[e[0]]))].filter(Boolean).join("\n\n");
if (typeof module !== "undefined") module.exports = { LABS, ESTUDIOS, reporteLabs, reporteImagen, reporteCompleto };
