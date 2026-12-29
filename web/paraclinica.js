/* Pestaña Paraclínica: hemodinamia por ecocardiografía. Todos los datos son opcionales: se calcula lo que se pueda con lo que haya. */
(D => {
const { CALCS } = D, r = (x, d = 1) => Number(x.toFixed(d)), pm = n => `https://pubmed.ncbi.nlm.nih.gov/${n}/`;
const POSITIVA = "Ventilación mecánica";
/* PVC según ASE 2025: colapso de la cava con respiración espontánea; con presión positiva el colapso no sirve. */
const pvcCava = (max, colapso) => max <= 21 && colapso >= 50 ? 3 : max > 21 && colapso < 50 ? 15 : 8;
function ecohemo({ p, x }) {
  const { tas, tad, fc, peso, talla } = p, { resp, pvc, cesp, cins, dtsvi, itv, elat, esep, e, a } = x, vm = resp === POSITIVA;
  if (tas !== undefined && tad !== undefined && tad >= tas) return { error: "La TAD debe ser menor que la TAS." };
  if (!vm && cins !== undefined && cesp !== undefined && cins > cesp) return { error: "En respiración espontánea la cava en inspiración no debe medir más que en espiración. Si tiene ventilación mecánica, elígela en Respiración." };
  const f = [], alerta = [], F = (n, v, u, d, mal) => { f.push([n, `${v}${u ? " " + u : ""}`, d]); if (mal) alerta.push(mal); };
  const sc = peso && talla ? Math.sqrt(peso * talla / 3600) : undefined, pam = tas !== undefined && tad !== undefined ? (tas + 2 * tad) / 3 : undefined;
  const area = dtsvi ? Math.PI * (dtsvi / 20) ** 2 : undefined, vs = area && itv ? area * itv : undefined, vsi = vs && sc ? vs / sc : undefined;
  const gc = vs && fc ? vs * fc / 1000 : undefined, ic = gc && sc ? gc / sc : undefined;
  let ad = pvc, deAd = "medida";
  const hayCava = cesp !== undefined && cins !== undefined, colapso = hayCava ? (cesp - cins) / cesp * 100 : undefined;
  if (ad === undefined && hayCava && !vm) { ad = pvcCava(cesp, colapso); deAd = "estimada"; }
  const rvs = pam !== undefined && gc && ad !== undefined ? (pam - ad) * 80 / gc : undefined;
  if (rvs !== undefined && rvs <= 0) return { error: "La PVC no puede ser igual o mayor que la presión arterial media. Revisa los datos." };

  if (gc) F("Gasto cardíaco", r(gc, 2), "L/min", "Volumen sistólico × FC");
  if (ic) F("Índice cardíaco", r(ic, 2), "L/min/m²", `Bajo si es menor de 2,2, que en este paciente equivale a un gasto de ${String(r(2.2 * sc, 2)).replace(".", ",")} L/min`, ic < 2.2 && "Índice cardíaco bajo.");
  if (vs) F("Volumen sistólico", r(vs, 1), "mL", `Área del TSVI × ITV. Área: ${String(r(area, 2)).replace(".", ",")} cm²`);
  if (vsi) F("Volumen sistólico indexado", r(vsi, 1), "mL/m²", "Menor de 35 se asoció a mayor mortalidad en cuidado coronario", vsi < 35 && "Volumen sistólico indexado menor de 35 mL/m².");
  if (itv) F("ITV del TSVI", itv, "cm", "Normal mayor de 18", itv <= 18 && "ITV del TSVI disminuida.");
  if (pam !== undefined) { F("Presión arterial media", r(pam, 0), "mmHg", "(TAS + 2 × TAD) / 3", pam < 65 && "Presión arterial media menor de 65 mmHg."); F("Presión de pulso", tas - tad, "mmHg", "TAS − TAD"); }
  if (pam !== undefined && gc) { const po = pam * gc / 451; F("Poder cardíaco", r(po, 2), "W", "PAM × gasto / 451. Menor de 0,6 se asoció a mayor mortalidad", po < 0.6 && "Poder cardíaco menor de 0,6 W."); if (sc) F("Poder cardíaco indexado", r(po / sc, 2), "W/m²", "PAM × índice cardíaco / 451"); }
  if (hayCava) { const mx = Math.max(cesp, cins), mn = Math.min(cesp, cins);
    if (vm) F("Distensibilidad de la cava", mn ? r((mx - mn) / mn * 100, 0) : "No calculable", mn ? "%" : "", "Mayor de 18 % predijo respuesta a volumen en 23 pacientes sépticos ventilados y adaptados al ventilador");
    else F("Colapso de la cava", r(colapso, 0), "%", "(Espiración − inspiración) / espiración"); }
  if (ad !== undefined) F(`PVC ${deAd}`, ad, "mmHg", deAd === "medida" ? "Dato ingresado" : ad === 3 ? "Normal, rango 0 a 5: cava de 21 mm o menos que colapsa 50 % o más" : ad === 15 ? "Elevada, rango 10 a 20: cava mayor de 21 mm que colapsa menos de 50 %" : "Intermedia, rango 5 a 10: busca otros signos de presión derecha alta", ad >= 15 && "PVC elevada.");
  if (rvs !== undefined) { F("Resistencia vascular sistémica", r(rvs, 0), "din·s/cm⁵", "(PAM − PVC) × 80 / gasto. Referencia habitual: 800 a 1.200"); if (sc) F("Resistencia indexada", r(rvs * sc, 0), "din·s·m²/cm⁵", "(PAM − PVC) × 80 / índice cardíaco"); }
  const em = elat && esep ? (elat + esep) / 2 : undefined;
  if (e && a) F("Relación E/A", r(e / a, 2), "", "Interprétala con el resto de la función diastólica");
  if (em) F("e′ promedio", r(em, 1), "cm/s", "Reducida si es 6,5 o menos", em <= 6.5 && "Velocidad e′ promedio reducida: relajación anormal del ventrículo izquierdo.");
  if (esep) F("e′ septal", esep, "cm/s", "Reducida si es 6 o menos");
  if (elat) F("e′ lateral", elat, "cm/s", "Reducida si es 7 o menos");
  if (e && esep) F("E/e′ septal", r(e / esep, 1), "", "Aumentada si es 15 o más", !em && e / esep >= 15 && "E/e′ septal aumentada: sugiere presión de llenado izquierda alta.");
  if (e && elat) F("E/e′ lateral", r(e / elat, 1), "", "Aumentada si es 13 o más", !em && e / elat >= 13 && "E/e′ lateral aumentada: sugiere presión de llenado izquierda alta.");
  if (e && em) { F("E/e′ promedio", r(e / em, 1), "", "Aumentada si es 14 o más", e / em >= 14 && "E/e′ promedio aumentada: sugiere presión de llenado izquierda alta."); F("Presión en cuña estimada", r(1.24 * e / em + 1.9, 0), "mmHg", "1,24 × E/e′ promedio + 1,9. Estimación con correlación modesta"); }
  if (!f.length) return { error: "Faltan datos para calcular. Por ejemplo: TAS y TAD; diámetro del TSVI, ITV y FC; las dos medidas de la cava; o E con e′." };

  const bajo = ic !== undefined && ic < 2.2;
  const perfil = ic === undefined || rvs === undefined ? "" : bajo && rvs > 1200 ? "Gasto bajo con resistencia alta: patrón de choque cardiogénico, hipovolémico u obstructivo si hay hipoperfusión." : bajo ? "Gasto bajo sin aumento de la resistencia: busca un componente mixto si hay choque." : rvs < 800 ? "Resistencia baja con gasto conservado: patrón distributivo si hay choque." : "";
  const [valor, unidad] = ic ? [r(ic, 2), "L/min/m²"] : gc ? [r(gc, 2), "L/min"] : [f[0][1], ""];
  const titulo = bajo ? "Índice cardíaco bajo" : ic ? "Índice cardíaco conservado" : gc ? "Gasto cardíaco. Agrega peso y talla para indexarlo" : f[0][0];
  return { valor, unidad, nivel: alerta.length || perfil ? "medio" : "info", titulo, filas: f,
    conducta: [perfil, ...alerta, vm && pvc === undefined ? "Con ventilación mecánica, el colapso de la cava no estima la PVC: ingresa la medida para calcular la resistencia." : "", "Correlaciona con la clínica, el lactato y la perfusión. Ningún valor aislado diagnostica choque ni congestión."].filter(Boolean) };
}
const X = (id, n, u, min, max) => ({ id, n, u, min, max, opc: true });
CALCS.push({ id: "ecohemo", libre: true, n: "Hemodinamia por ecocardiografía", sub: "Llena lo que tengas: se calcula lo que sea posible", sis: ["cardio", "sepsis"],
  tags: "eco ecocardiograma pocus gasto cardiaco indice cardiaco vti itv tsvi lvot vena cava pvc resistencia vascular rvs svr poder cardiaco cpo e/e' presion en cuna pcwp diastolica choque paraclinica",
  campos: ["tas", "tad", "fc", "peso", "talla"], opc: ["tas", "tad", "fc", "peso", "talla"], items: [],
  extra: [X("dtsvi", "Diámetro del TSVI", "mm", 10, 40), X("itv", "ITV del TSVI", "cm", 2, 60),
    { id: "resp", n: "Respiración", ops: ["Espontánea", POSITIVA], opc: true }, X("pvc", "PVC medida", "mmHg", 0, 40),
    X("cesp", "Cava en espiración", "mm", 2, 50), X("cins", "Cava en inspiración", "mm", 0, 50),
    X("e", "Onda E mitral", "cm/s", 10, 300), X("a", "Onda A mitral", "cm/s", 5, 300), X("elat", "e′ lateral", "cm/s", 1, 40), X("esep", "e′ septal", "cm/s", 1, 40)],
  calc: ecohemo, sig: ["gases", "vmpanel"],
  lim: "Son estimaciones, no mediciones invasivas. El diámetro del TSVI se eleva al cuadrado: un error pequeño cambia mucho el gasto. Es menos confiable con mala alineación del Doppler, insuficiencia aórtica significativa, cortocircuitos o arritmia. E/e′ no aplica bien con calcificación o prótesis mitral, y su correlación con la presión en cuña es modesta (r 0,43). La PVC por cava falla con ventilación mecánica, mal esfuerzo inspiratorio, atletas y embarazo. Si no eliges la respiración, se asume espontánea. Superficie corporal por Mosteller.",
  refs: [["Guía ASE de corazón derecho. J Am Soc Echocardiogr 2025;38:141", pm(40044341)], ["Guía ASE de función diastólica. J Am Soc Echocardiogr 2025;38:537", pm(40617625)], ["Guía ASE de ecocardiografía como monitor. J Am Soc Echocardiogr 2015;28:40", pm(25559474)], ["Jentzer. JACC Cardiovasc Imaging 2021;14:321", pm(32828777)],
    ["Fincke. Poder cardíaco. J Am Coll Cardiol 2004;44:340", pm(15261929)], ["Nagueh. Presión en cuña. J Am Coll Cardiol 1997;30:1527", pm(9362412)], ["Martelli. E/e′ y presión en cuña. J Crit Care 2023;76:154281", pm(36867978)], ["Barbier. Distensibilidad de la cava. Intensive Care Med 2004;30:1740", pm(15034650)], ["Mosteller. N Engl J Med 1987;317:1098", pm(3657876)], ["Idea original: Appcardio, Echocardiography Hemodynamics", "https://appcardio.com/echocardiography-hemodynamics/"]] });
if (typeof module !== "undefined") module.exports = { ecohemo };
})(typeof module !== "undefined" ? require("./datos.js") : { CALCS });
