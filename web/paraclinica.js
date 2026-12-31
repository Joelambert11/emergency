/* Pestaña Paraclínica: herramientas con "para" (su ícono en la lista) y "cuenta" (cuántos resultados entrega con todos los datos). Todos los datos son opcionales: se calcula lo que se pueda con lo que haya. */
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
  if (vs) F("Volumen sistólico", r(vs, 1), "mL", `Área del LVOT × VTI. Área: ${String(r(area, 2)).replace(".", ",")} cm²`);
  if (vsi) F("Volumen sistólico indexado", r(vsi, 1), "mL/m²", "Menor de 35 se asoció a mayor mortalidad en cuidado coronario", vsi < 35 && "Volumen sistólico indexado menor de 35 mL/m².");
  if (itv) F("VTI del LVOT", itv, "cm", "Normal: 17 a 23 con FC normal", (fc < 55 ? itv <= 18 : itv < 17) && "VTI del LVOT disminuido.");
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
  if (!f.length) return { error: "Faltan datos para calcular. Por ejemplo: TAS y TAD; diámetro del LVOT, VTI y FC; las dos medidas de la cava; o E con e′." };

  const bajo = ic !== undefined && ic < 2.2;
  const perfil = ic === undefined || rvs === undefined ? "" : bajo && rvs > 1200 ? "Gasto bajo con resistencia alta: patrón de choque cardiogénico, hipovolémico u obstructivo si hay hipoperfusión." : bajo ? "Gasto bajo sin aumento de la resistencia: busca un componente mixto si hay choque." : rvs < 800 ? "Resistencia baja con gasto conservado: patrón distributivo si hay choque." : "";
  const [valor, unidad] = ic ? [r(ic, 2), "L/min/m²"] : gc ? [r(gc, 2), "L/min"] : [f[0][1], ""];
  const titulo = bajo ? "Índice cardíaco bajo" : ic ? "Índice cardíaco conservado" : gc ? "Gasto cardíaco. Agrega peso y talla para indexarlo" : f[0][0];
  return { valor, unidad, nivel: alerta.length || perfil ? "medio" : "info", titulo, filas: f,
    conducta: [perfil, ...alerta, vm && pvc === undefined ? "Con ventilación mecánica, el colapso de la cava no estima la PVC: ingresa la medida para calcular la resistencia." : "", "Correlaciona con la clínica, el lactato y la perfusión. Ningún valor aislado diagnostica choque ni congestión."].filter(Boolean) };
}
/* VTI del LVOT: volumen latido, distancia minuto y respuesta a una maniobra. */
const PIERNAS = "Elevación pasiva de piernas", LIQ = "Líquidos u otro tratamiento";
function vtilvot({ p, x }) {
  const { fc, peso, talla } = p, { dtsvi, itv, itv2, man } = x, coma = v => String(v).replace(".", ",");
  if (!itv) return { error: "Escribe el VTI del LVOT. Con el diámetro y la FC se calculan el volumen sistólico y el gasto." };
  const est = !dtsvi && talla ? 0.01 * talla + 0.25 : undefined, d = dtsvi ? dtsvi / 10 : est, sc = peso && talla ? Math.sqrt(peso * talla / 3600) : undefined;
  const area = d ? Math.PI * (d / 2) ** 2 : undefined, vs = area ? area * itv : undefined, gc = vs && fc ? vs * fc / 1000 : undefined, ic = gc && sc ? gc / sc : undefined, dm = fc ? itv * fc : undefined;
  const lento = fc !== undefined && fc < 55, rapido = fc !== undefined && fc > 95, bajo = lento ? itv <= 18 : itv < 17, alto = rapido ? itv >= 22 : !lento && itv > 23;
  const f = [["VTI del LVOT", `${coma(itv)} cm`, lento ? "Con FC menor de 55 debe ser mayor de 18 cm" : rapido ? "Con FC mayor de 95, 22 cm o más sugiere gasto alto" : "Normal: 17 a 23 cm con FC normal"]], F = (n, v, u, t) => f.push([n, `${v} ${u}`, t]);
  if (dm) F("Distancia minuto", r(dm, 0), "cm/min", "VTI × FC. Sirve para seguir el gasto sin medir el diámetro");
  if (d) F("Diámetro del LVOT", coma(r(d * 10, 1)), "mm", dtsvi ? "Dato ingresado. Se mide una vez y se usa el mismo en los controles" : "Estimado por la talla: 0,01 × talla + 0,25 cm. Mídelo si puedes");
  if (area) F("Área del LVOT", coma(r(area, 2)), "cm²", "π × (diámetro / 2)²");
  if (vs) F("Volumen sistólico", r(vs, 1), "mL", "Área × VTI"); if (vs && sc) F("Volumen sistólico indexado", r(vs / sc, 1), "mL/m²", "Volumen sistólico / superficie corporal. Bajo si es menor de 35");
  if (gc) F("Gasto cardíaco", r(gc, 2), "L/min", "Volumen sistólico × FC"); if (ic) F("Índice cardíaco", r(ic, 2), "L/min/m²", "Bajo si es menor de 2,2");
  const cambio = itv2 ? (itv2 - itv) / itv * 100 : undefined, corte = man === PIERNAS ? 12 : 15; let resp = "";
  if (cambio !== undefined) { const c = Math.round(cambio * 10) / 10; F("Cambio del VTI", `${c > 0 ? "+" : ""}${coma(c)}`, "%", man === PIERNAS ? "Responde si aumenta más de 12 %; de 10 a 12 % es dudoso" : "Responde si aumenta más de 15 %");
    resp = c > corte ? (man === PIERNAS ? "La prueba sugiere respuesta a líquidos. Dalos solo si hay hipoperfusión y sin signos de congestión." : "Hubo respuesta al tratamiento: aumentó el volumen sistólico.")
      : man === PIERNAS && c >= 10 ? "Zona dudosa, 10 a 12 %: puede responder; repite la medición. El corte del metaanálisis es 10 ± 2 % y el error entre dos exámenes es cercano a 11 %."
      : man === PIERNAS ? "La prueba no sugiere respuesta a líquidos: más volumen probablemente no aumentará el gasto." : "Sin respuesta clara: el volumen sistólico no aumentó lo suficiente. Reconsidera la causa del choque y el tratamiento."; }
  return { valor: coma(itv), unidad: "cm", nivel: bajo ? "medio" : "info", titulo: bajo ? "VTI bajo: volumen sistólico reducido" : alto ? "VTI alto: sugiere volumen sistólico alto" : "VTI en rango normal", filas: f,
    conducta: [resp, bajo && itv < 15 ? "Menor de 15 cm se asoció a peor pronóstico en embolia pulmonar y a gasto bajo en falla cardíaca aguda." : "", bajo ? "Busca la causa: hipovolemia, disfunción ventricular, taponamiento o embolia pulmonar." : "", alto ? "Descarta insuficiencia aórtica u obstrucción del LVOT, que elevan el VTI falsamente; si no, piensa en estado hiperdinámico o vasodilatación." : "", "Importa más el cambio con el tratamiento que un valor aislado."].filter(Boolean) };
}
const X = (id, n, u, min, max) => ({ id, n, u, min, max, opc: true });
CALCS.push({ id: "ecohemo", para: "cardio", cuenta: 21, libre: true, n: "Hemodinamia por ecocardiografía", sub: "Llena lo que tengas: se calcula lo que sea posible", sis: ["cardio", "sepsis"],
  tags: "eco ecocardiograma pocus gasto cardiaco indice cardiaco vti itv tsvi lvot vena cava pvc resistencia vascular rvs svr poder cardiaco cpo e/e' presion en cuna pcwp diastolica choque paraclinica",
  campos: ["tas", "tad", "fc", "peso", "talla"], opc: ["tas", "tad", "fc", "peso", "talla"], items: [],
  extra: [X("dtsvi", "Diámetro del LVOT", "mm", 10, 40), X("itv", "VTI del LVOT", "cm", 2, 60),
    { id: "resp", n: "Respiración", ops: ["Espontánea", POSITIVA], opc: true }, X("pvc", "PVC medida", "mmHg", 0, 40),
    X("cesp", "Cava en espiración", "mm", 2, 50), X("cins", "Cava en inspiración", "mm", 0, 50),
    X("e", "Onda E mitral", "cm/s", 10, 300), X("a", "Onda A mitral", "cm/s", 5, 300), X("elat", "e′ lateral", "cm/s", 1, 40), X("esep", "e′ septal", "cm/s", 1, 40)],
  calc: ecohemo, sig: ["vtilvot", "gases", "vmpanel"],
  lim: "Son estimaciones, no mediciones invasivas. El diámetro del LVOT se eleva al cuadrado: un error pequeño cambia mucho el gasto. Es menos confiable con mala alineación del Doppler, insuficiencia aórtica significativa, cortocircuitos o arritmia. E/e′ no aplica bien con calcificación o prótesis mitral, y su correlación con la presión en cuña es modesta (r 0,43). La PVC por cava falla con ventilación mecánica, mal esfuerzo inspiratorio, atletas y embarazo. Si no eliges la respiración, se asume espontánea. Superficie corporal por Mosteller.",
  refs: [["Guía ASE de corazón derecho. J Am Soc Echocardiogr 2025;38:141", pm(40044341)], ["Guía ASE de función diastólica. J Am Soc Echocardiogr 2025;38:537", pm(40617625)], ["Guía ASE de ecocardiografía como monitor. J Am Soc Echocardiogr 2015;28:40", pm(25559474)], ["Jentzer. JACC Cardiovasc Imaging 2021;14:321", pm(32828777)],
    ["Fincke. Poder cardíaco. J Am Coll Cardiol 2004;44:340", pm(15261929)], ["Nagueh. Presión en cuña. J Am Coll Cardiol 1997;30:1527", pm(9362412)], ["Martelli. E/e′ y presión en cuña. J Crit Care 2023;76:154281", pm(36867978)], ["Barbier. Distensibilidad de la cava. Intensive Care Med 2004;30:1740", pm(15034650)], ["Mosteller. N Engl J Med 1987;317:1098", pm(3657876)], ["Idea original: Appcardio, Echocardiography Hemodynamics", "https://appcardio.com/echocardiography-hemodynamics/"]] });

/* ---------- Gases arteriales, con venosos si los hay: los datos se escriben una vez y cada reporte sale con su operación ---------- */
const G = typeof module !== "undefined" ? require("./gases.js") : window.GASES;
/* Curva de Severinghaus con efecto del pH: saturación que se espera para una PO₂. */
const satEsperada = (po2, ph = 7.4) => { const p = po2 * 10 ** (0.48 * (ph - 7.4)); return 100 / (23400 / (p ** 3 + 150 * p) + 1); };
function gases({ p, x }) {
  const R = G.REFGAS[p.lugar], { ph, pco2, po2, fio2, na, cl, lact, fr } = p, { sao2, hb, svo2, pvo2, pvco2, gc, eco, pm: pmva, meta } = x, f = [], alerta = [], sec = {};
  /* F(sección, nombre, valor, unidad, operación o lectura, alerta) */
  const F = (s, n, v, u, d, mal) => { (sec[s] ??= []).push([n, `${v}${u ? " " + u : ""}`, d, !!mal]); if (typeof mal === "string") alerta.push(mal); };
  if (sao2 !== undefined && svo2 !== undefined && svo2 > sao2) return { error: "La SvO₂ no puede ser mayor que la SaO₂. Revisa si las muestras están intercambiadas." };
  const fi = fio2 / 100, O = "Oxigenación", T = "Transporte de oxígeno", P = "Perfusión", A = "Ácido-base", V = "Ventilación";

  /* Oxigenación */
  if (po2 !== undefined) { const bajo = po2 < R.o[0]; F(O, "PaO₂", r(po2), "mmHg", `${fio2 === undefined || fio2 === 21 ? `Referencia al aire: ${R.o[0]} a ${R.o[1]}. ` : "Con oxígeno suplementario. "}${bajo ? "Baja" : "No baja"}`, bajo && "Trata la hipoxemia y busca su causa."); }
  if (sao2 !== undefined && fio2 !== undefined) F(O, "SaO₂/FiO₂", r(sao2 / fi, 0), "", `${sao2} ÷ ${fio2} %. ${sao2 <= 97 ? "315 equivale a una PaFi de 300, y 235 a una de 200" : "Con saturación mayor de 97 % no se debe interpretar"}`, sao2 <= 97 && sao2 / fi <= 235);
  if (po2 !== undefined && fio2 !== undefined) { const m = po2 / fi, q = R.alt ? m * R.pb / 760 : m, g = q <= 100 ? "rango grave de Berlín" : q <= 200 ? "rango moderado de Berlín" : q <= 300 ? "rango leve de Berlín" : "mayor de 300";
    F(O, "PaO₂/FiO₂", r(m, 0), "", `${po2} ÷ ${fio2} %${R.alt ? "" : `: ${g}`}`, !R.alt && q <= 200);
    if (R.alt) F(O, "PaO₂/FiO₂ ajustada", r(q, 0), "", `${r(m, 0)} × ${R.pb} ÷ 760: ${g}. Una persona sana en Bogotá al aire queda cerca de 235`, q <= 200);
    if (q <= 150) alerta.push("PaFi de 150 o menos: hipoxemia importante, valora soporte ventilatorio y causa."); }
  if (pco2 !== undefined && fio2 !== undefined) { const al = fi * (R.pb - 47) - pco2 * (fi + (1 - fi) / 0.8);
    if (po2 !== undefined && al - po2 < -10) return { error: `Con FiO₂ de ${fio2} % la PaO₂ no puede pasar de ${r(al, 0)} mmHg en ${R.n}. Revisa la FiO₂, la PaO₂ y el lugar.` };
    F(O, "PAO₂ alveolar", r(al, 0), "mmHg", `${r(fi, 2)} × (${R.pb} − 47) − ${pco2} × ${r(fi + (1 - fi) / 0.8, 2)}`);
    if (po2 !== undefined) { const aa = Math.max(al - po2, 0), lim = R.aa(p.edad), alto = fio2 === 21 && aa > lim; F(O, "Gradiente alvéolo-arterial", r(aa, 0), "mmHg", `${r(al, 0)} − ${po2}. ${fio2 === 21 ? `${alto ? "Elevado" : "No elevado"}: referencia de ${r(lim, 0)} o menos` : "Sube con la FiO₂: interprétalo al aire ambiente"}`, alto && "Gradiente alvéolo-arterial elevado: alteración V/Q, cortocircuito o difusión."); } }
  if (pmva !== undefined && po2 !== undefined && fio2 !== undefined) F(O, "Índice de oxigenación", r(pmva * fio2 / po2), "", `${pmva} × ${fio2} ÷ ${po2}. Más alto es peor: compara con valores previos`);
  if (sao2 !== undefined && po2 !== undefined) { const s = satEsperada(po2, ph); if (Math.abs(s - sao2) > 10) F(O, "Coherencia de la muestra", `Esperada ${r(s, 0)}`, "%", `Saturación que corresponde a una PaO₂ de ${po2}; escribiste ${sao2} %`, "La SaO₂ y la PaO₂ no concuerdan: revisa los datos o si la muestra es venosa. Los cálculos de oxígeno pueden ser falsos."); }

  /* Transporte de oxígeno */
  const cont = (s, o) => 1.34 * hb * s / 100 + 0.003 * (o ?? 0), op = (s, o) => `${hb} × 1.34 × ${s} %${o === undefined ? ". Sin el oxígeno disuelto" : ` + 0.003 × ${o}`}`;
  const ca = hb !== undefined && sao2 !== undefined ? cont(sao2, po2) : undefined, cv = hb !== undefined && svo2 !== undefined ? cont(svo2, pvo2) : undefined, dav = ca !== undefined && cv !== undefined ? ca - cv : undefined;
  if (ca !== undefined) F(T, "Contenido arterial (CaO₂)", r(ca), "mL/dL", `${op(sao2, po2)}. Habitual: 16 a 22`, ca < 16 && "Contenido arterial de oxígeno bajo: revisa hemoglobina y saturación.");
  if (cv !== undefined) F(T, "Contenido venoso (CvO₂)", r(cv), "mL/dL", `${op(svo2, pvo2)}. Habitual: 12 a 17`);
  if (dav !== undefined) F(T, "Diferencia arteriovenosa de O₂", r(dav), "mL/dL", `${r(ca)} − ${r(cv)}. Habitual: 4 a 6`, dav < 4 || dav > 6);
  const ext = dav !== undefined ? dav / ca * 100 : sao2 !== undefined && svo2 !== undefined ? (sao2 - svo2) / sao2 * 100 : undefined;
  if (ext !== undefined) F(T, "Extracción de O₂", r(ext, 0), "%", `${dav !== undefined ? `${r(dav)} ÷ ${r(ca)}` : `(${sao2} − ${svo2}) ÷ ${sao2}`}. Habitual: 20 a 30 %`, ext < 20 || ext > 30);
  if (gc !== undefined && ca !== undefined) { const d = eco ? " Gasto tomado de Hemodinamia por ecocardiografía." : ""; F(T, "Entrega de O₂ (DO₂)", r(gc * ca * 10, 0), "mL/min", `${gc} × ${r(ca)} × 10. Habitual: cerca de 1.000.${d}`); if (dav !== undefined) F(T, "Consumo de O₂ (VO₂)", r(gc * dav * 10, 0), "mL/min", `${gc} × ${r(dav)} × 10. Habitual: cerca de 250`); }

  /* Perfusión */
  const dco2 = pvco2 !== undefined && pco2 !== undefined ? pvco2 - pco2 : undefined, raz = dco2 > 0 && dav > 0 ? dco2 / dav : undefined;
  if (svo2 !== undefined) F(P, "Saturación venosa", svo2, "%", `${svo2 < 70 ? "Baja" : "No baja"}: referencia central de 70 o más. Normal o alta no descarta hipoperfusión`, svo2 < 70);
  if (dco2 !== undefined) F(P, "Diferencia venoarterial de CO₂", r(dco2), "mmHg", `${pvco2} − ${pco2}. ${dco2 < 0 ? "Negativa" : dco2 > 6 ? "Alta: mayor de 6" : "No elevada: 6 o menos"}`, dco2 < 0 ? "La PvCO₂ es menor que la PaCO₂: revisa que las muestras no estén intercambiadas y sean simultáneas." : dco2 > 6);
  if (raz !== undefined) F(P, "ΔPCO₂ / diferencia a-v de O₂", r(raz, 2), "", `${r(dco2)} ÷ ${r(dav)}. ${raz >= 1.4 ? "Alta: 1,4 o más se asoció a metabolismo anaerobio" : "Menor de 1,4"}`, raz >= 1.4);
  if (lact !== undefined && (ph === undefined || pco2 === undefined)) F(P, "Lactato", r(lact), "mmol/L", lact >= 4 ? "Muy elevado" : lact > 2 ? "Elevado" : "No elevado", lact > 2 && "Lactato elevado: busca hipoperfusión y otras causas.");
  const flujo = dco2 > 6, perfil = flujo && (ext > 30 || svo2 < 70) ? "Extracción alta o saturación venosa baja con ΔPCO₂ alta: sugiere flujo insuficiente. Evalúa gasto cardíaco, volemia y contractilidad."
    : flujo ? "ΔPCO₂ alta sin saturación venosa baja: el flujo puede ser insuficiente aunque la saturación parezca buena." : raz >= 1.4 ? "ΔPCO₂ no elevada con razón alta: posible alteración microcirculatoria o celular; subir el gasto puede no bastar."
    : ext > 30 ? "Extracción de O₂ alta sin ΔPCO₂ elevada: revisa anemia, hipoxemia y aumento de la demanda." : ext < 20 ? "Extracción de O₂ baja: patrón distributivo, gasto alto o baja demanda." : "";

  /* Ácido-base: con pH y PaCO₂ usa el intérprete de gases.js. */
  let ab, b = p.hco3, metab = false; const esp = b => R.alt ? R.c0 - 1.2 * (R.b0 - b) : 1.5 * b + 8;
  if (ph !== undefined && pco2 !== undefined) { ab = G.interpretar(p); if (ab.error) return ab; b ??= G.bicarbonato(ph, pco2); metab = /^Acidosis (metabólica|mixta)/.test(ab.valor);
    sec[A] = ab.filas.filter(([n]) => !/^(PaO₂|PaFi|Diferencia A-a)/.test(n)).map(([n, v, d]) => [n, v, n === "Anión gap" && v !== "Falta" ? `${na} − (${cl} + ${r(b)}). ${d}` : d, false]); }
  else if (b !== undefined) { metab = b < R.b[0]; F(A, "HCO₃", r(b), "mEq/L", `${metab ? "Bajo" : b > R.b[1] ? "Alto" : "En rango"}. Agrega pH y PaCO₂ para interpretar el trastorno`, metab);
    if (na !== undefined && cl !== undefined) { const gap = na - cl - b + (p.alb === undefined ? 0 : 2.5 * (4 - p.alb)); F(A, "Anión gap", r(gap), "mEq/L", `${na} − (${cl} + ${b})${p.alb === undefined ? ". Sin corregir por albúmina" : " + 2.5 × (4 − albúmina)"}. ${gap > 12 ? "Elevado: más de 12" : "No elevado"}`, gap > 12 && "Anión gap elevado: busca lactato, cetonas, uremia y tóxicos.");
      if (metab && gap > 12) { const q = (gap - 12) / (R.b0 - b); F(A, "Delta-delta", r(q, 2), "", `(${r(gap)} − 12) ÷ (${R.b0} − ${b}). ${q < 0.4 ? "Predomina acidosis hiperclorémica" : q < 0.8 ? "Anión gap elevado más acidosis hiperclorémica" : q <= 2 ? "Acidosis con anión gap elevado pura" : "Alcalosis metabólica agregada, o HCO₃ alto de base"}`); } }
    if (metab) F(A, "PaCO₂ esperada", `${r(esp(b) - 2, 0)} a ${r(esp(b) + 2, 0)}`, "mmHg", "Si el trastorno es una acidosis metabólica"); }
  if (metab && R.alt && sec[A]) sec[A].push(["Winter a nivel del mar", `${r(1.5 * b + 6, 0)} a ${r(1.5 * b + 10, 0)} mmHg`, `1.5 × ${r(b)} + 8 ± 2. En Bogotá manda la PaCO₂ esperada de arriba`, false]);

  /* Ventilación: en acidosis metabólica la meta es la compensación esperada, no una PaCO₂ normal. */
  if (fr !== undefined && pco2 !== undefined) { const obj = meta ?? (metab ? Math.max(esp(b), 10) : R.c0), n = fr * pco2 / obj;
    F(V, "FR estimada", r(n, 0), "rpm", `${fr} × ${pco2} ÷ ${r(obj, 0)}. Meta: ${meta !== undefined ? "la que escribiste" : metab ? "PaCO₂ esperada para la acidosis metabólica" : `PaCO₂ habitual en ${R.n}`}`, n > 35);
    if (n > 35) alerta.push("La FR estimada supera 35: vigila auto-PEEP y atrapamiento aéreo.");
    if (metab && meta > esp(b) + 2) alerta.push("La PaCO₂ meta es mayor que la compensación esperada: bajar la ventilación puede empeorar la acidemia.");
    if (ph !== undefined) F(V, "pH esperado con esa meta", (6.1 + Math.log10(b / (0.0307 * obj))).toFixed(2), "", "Si el HCO₃ no cambia"); }

  for (const s of [A, O, T, P, V]) if (sec[s]) f.push([s], ...sec[s]);
  if (!f.length) return { error: "Faltan datos para calcular. Por ejemplo: PaO₂ con FiO₂; Hb con SaO₂; PaCO₂ con PvCO₂; o sodio, cloro y HCO₃." };
  const malos = f.some(q => q[3]);
  return { valor: ab ? ab.valor : "Resultados", unidad: "", nivel: ab?.nivel === "alto" || lact >= 4 ? "alto" : malos || alerta.length || perfil || ab?.nivel === "medio" ? "medio" : ab ? "ok" : "info", titulo: ab ? ab.titulo : "Agrega pH y PaCO₂ para el diagnóstico ácido-base", filas: f,
    conducta: [perfil, ...alerta, ...(ab?.conducta ?? []).filter(t => t !== "Correlaciona con la clínica." && !alerta.includes(t)), "Correlaciona con la clínica, el llenado capilar y la tendencia."].filter(Boolean) };
}
CALCS.push({ id: "vtilvot", para: "cardio", cuenta: 9, libre: true, n: "VTI y LVOT por ecografía", sub: "Volumen sistólico, gasto y respuesta a líquidos", sis: ["cardio", "sepsis"],
  tags: "vti lvot itv tsvi integral velocidad tiempo tracto de salida ventriculo izquierdo eco pocus gasto cardiaco volumen sistolico respuesta a liquidos elevacion pasiva de piernas plr distancia minuto choque paraclinica",
  campos: ["fc", "peso", "talla"], opc: ["fc", "peso", "talla"], items: [],
  extra: [X("dtsvi", "Diámetro del LVOT", "mm", 10, 40), X("itv", "VTI del LVOT", "cm", 2, 60), { id: "man", n: "Maniobra", ops: [PIERNAS, LIQ], opc: true }, X("itv2", "VTI después de la maniobra", "cm", 2, 60)],
  calc: vtilvot, sig: ["ecohemo", "vmpanel"],
  como: "LVOT: paraesternal eje largo, en mitad de la sístole, de borde interno a borde interno. VTI: apical de 5 o 3 cámaras, Doppler pulsado paralelo al flujo, a cerca de 1 cm de la válvula aórtica, trazando el contorno; promedia 3 latidos, o 5 o más en fibrilación auricular.",
  lim: "No es confiable con insuficiencia aórtica moderada o grave ni con obstrucción del LVOT. El diámetro se eleva al cuadrado: 2 mm de error cambian el gasto cerca de 25 %. Entre dos exámenes del mismo operador, un cambio menor de 11 % puede ser error de medición; con operadores distintos, menor de 14 %. Sin maniobra elegida se usa el corte de 15 %.",
  refs: [["Blanco. VTI y distancia minuto. Ultrasound J 2020;12:21", "https://doi.org/10.1186/s13089-020-00170-x"], ["Guía ASE de ecocardiografía como monitor. J Am Soc Echocardiogr 2015;28:40", pm(25559474)], ["Monnet. Elevación pasiva de piernas, metaanálisis. Intensive Care Med 2016;42:1935", "https://doi.org/10.1007/s00134-015-4134-1"], ["Jozwiak. Menor cambio detectable. Crit Care 2019;23:116", "https://doi.org/10.1186/s13054-019-2413-x"], ["Jentzer. JACC Cardiovasc Imaging 2021;14:321", pm(32828777)], ["Mosteller. N Engl J Med 1987;317:1098", pm(3657876)]] });
CALCS.push({ id: "gases", destaca: "gota", cuenta: 27, para: "gota", pri: true, lector: true, libre: true, n: "Gases arteriales", sub: "Ácido-base, oxigenación y perfusión", sis: ["resp", "renal", "vent", "sepsis"],
  tags: "gasometria gasimetria agv ga lector interprete acidosis alcalosis bicarbonato ph po2 lactato bogota gases venosos venosa central svo2 scvo2 cao2 cvo2 do2 vo2 aporte entrega consumo extraccion delta co2 pco2 gap diferencia venoarterial arteriovenosa pafi safi gradiente alveolar winter anion gap delta ratio choque perfusion paraclinica flexicalc",
  campos: ["lugar", "ph", "pco2", "po2", "hco3", "fio2", "na", "cl", "alb", "lact", "edad", "fr"], opc: ["ph", "pco2", "po2", "hco3", "fio2", "na", "cl", "alb", "lact", "edad", "fr"], items: [],
  extra: [X("sao2", "SaO₂", "%", 20, 100), X("svo2", "SvO₂ o ScvO₂", "%", 10, 100), X("pvo2", "PvO₂", "mmHg", 10, 150), X("pvco2", "PvCO₂", "mmHg", 10, 200), X("hb", "Hemoglobina", "g/dL", 2, 25), X("gc", "Gasto cardíaco", "L/min", 0.5, 25), X("pm", "Presión media de vía aérea", "cmH₂O", 1, 60), X("meta", "PaCO₂ meta", "mmHg", 10, 100), { id: "eco", n: "", ops: ["si"], opc: true }],
  grupos: [["Gases arteriales", ["lugar", "fio2", "ph", "pco2", "po2", "sao2", "hco3", "lact"]], ["Gases venosos, si los tienes", ["svo2", "pvo2", "pvco2"]], ["Laboratorio", ["hb", "na", "cl", "alb"]], ["Paciente y ventilación", ["edad", "fr", "gc", "pm", "meta"]]],
  /* Sin gasto escrito, usa el de la herramienta de ecocardiografía si ya se calculó. */
  hereda: (y, otros, pac) => { if (y.gc) return {}; const g = D.evaluar(CALCS.find(c => c.id === "ecohemo"), {}, pac, otros.ecohemo ?? {}).res?.filas.find(q => q[0] === "Gasto cardíaco"); return g ? { gc: String(parseFloat(g[1])), eco: "si" } : {}; },
  calc: gases, sig: ["ecohemo", "vmpanel", "vmajuste", "berlin", "osm", "cad"],
  lim: "Las muestras arterial y venosa deben ser simultáneas. La venosa debe ser central o mixta: una periférica no sirve para estos cálculos. La saturación central suele diferir de la mixta. Los cortes de ΔPCO₂ (6 mmHg) y de su razón con la diferencia de O₂ (1,4) vienen de estudios observacionales, no de una guía, y no se han validado para la altura de Bogotá; la razón es poco confiable si la diferencia arteriovenosa es muy pequeña o hay hiperventilación. Los rangos habituales de contenido, entrega y consumo de O₂ son de fisiología a nivel del mar. La FR estimada supone volumen corriente, espacio muerto y producción de CO₂ constantes. " + G.TEXTOS.lim,
  refs: [["Mesquida. Razón ΔPCO₂/Ca-vO₂ y fórmulas de contenido. Crit Care 2015;19:126", pm(25888382)], ["Mekontso-Dessap. Intensive Care Med 2002;28:272", pm(11904655)], ["Vallée. ΔPCO₂ en choque séptico. Intensive Care Med 2008;34:2218", pm(18607565)], ["Gavelli. Índices derivados del CO₂. J Thorac Dis 2019;11:S1528", pm(31388457)], ["Guía ESICM de choque y monitoría. Intensive Care Med 2025;51:1971", pm(41236566)],
    ["Rice. SpO₂/FiO₂ y PaO₂/FiO₂. Chest 2007;132:410", pm(17573487)], ["Severinghaus. Curva de disociación. J Appl Physiol 1979;46:599", pm(35496)], ["Extracción de oxígeno. LITFL", "https://litfl.com/oxygen-extraction-ratio/"], ...G.TEXTOS.refs] });
if (typeof module !== "undefined") module.exports = { ecohemo, vtilvot, gases, satEsperada }; else window.GASES.satEsperada = satEsperada;
})(typeof module !== "undefined" ? require("./datos.js") : { CALCS, evaluar });
