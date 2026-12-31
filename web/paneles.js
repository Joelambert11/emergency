/* Cálculo rápido de gases y de ventilación: datos arriba, y cada resultado aparece solo apenas tiene lo que necesita.
   Usa los mismos datos (pac y ext) que la vista completa de cada herramienta. app.js lo dibuja. */
(({ CAMPOS }, G) => {
const r = (x, d = 1) => Number(x.toFixed(d)), hay = (...x) => x.every(v => v !== undefined && Number.isFinite(v));
/* Casillas: [llave, nombre corto, unidad]. "x" son datos propios de la herramienta: [llave, nombre, unidad, mín, máx]. */
const P = (k, n) => ({ k, id: "p-" + k, n, u: CAMPOS[k]?.[1] ?? "", min: CAMPOS[k]?.[2], max: CAMPOS[k]?.[3] });
const Y = (k, n, u, min, max) => ({ k, id: "x-" + k, n, u, min, max, x: true });
/* Cálculo: d.op da la operación; un texto es un signo y [nombre, valor] un número con su nombre. dec: decimales. lee(v, d) → [nivel, lectura]. */
const Q = (id, n, u, dec, op, v, lee, nota) => ({ id, n, u, dec, op, v, lee, nota });

/* ---------- Gases ---------- */
const gas = d => { const R = G.REFGAS[d.lugar] ?? G.REFGAS["Bogotá"]; d.R = R; d.fi = hay(d.fio2) ? d.fio2 / 100 : undefined;
  if (!hay(d.hco3) && hay(d.ph, d.pco2)) { d.hco3 = r(G.bicarbonato(d.ph, d.pco2)); d.calc = true; }
  d.k = hay(d.fi) ? d.fi + (1 - d.fi) / 0.8 : undefined; d.pao = hay(d.fi, d.pco2) ? d.fi * (R.pb - 47) - d.pco2 * d.k : undefined;
  d.pafi = hay(d.po2, d.fi) ? d.po2 / d.fi : undefined;
  d.ca = hay(d.hb, d.sao2, d.po2) ? 1.34 * d.hb * d.sao2 / 100 + 0.003 * d.po2 : undefined; d.cv = hay(d.hb, d.svo2, d.pvo2) ? 1.34 * d.hb * d.svo2 / 100 + 0.003 * d.pvo2 : undefined;
  d.dav = hay(d.ca, d.cv) ? d.ca - d.cv : undefined; d.dco2 = hay(d.pvco2, d.pco2) ? d.pvco2 - d.pco2 : undefined;
  d.gap0 = hay(d.na, d.cl, d.hco3) ? d.na - d.cl - d.hco3 : undefined; d.gapc = hay(d.gap0, d.alb) ? d.gap0 + 2.5 * (4 - d.alb) : undefined; d.gap = d.gapc ?? d.gap0;
  d.metab = hay(d.hco3) ? d.hco3 < R.b[0] : undefined; d.esp = hay(d.hco3) ? (R.alt ? R.c0 - 1.2 * (R.b0 - d.hco3) : 1.5 * d.hco3 + 8) : undefined;
  d.obj = d.meta ?? (hay(d.hco3) ? (d.metab ? Math.max(d.esp, 10) : R.c0) : undefined); return d; };
const bic = d => [d.calc ? "HCO₃ calculado" : "HCO₃", d.hco3], berlin = q => q <= 100 ? ["alto", "Rango grave de Berlín"] : q <= 200 ? ["alto", "Rango moderado de Berlín"] : q <= 300 ? ["medio", "Rango leve de Berlín"] : ["ok", "Mayor de 300"];
const SOLOMETAB = "El HCO₃ no está bajo: solo aplica en acidosis metabólica";
const GAS = {
  tab: "Interpretación completa", lee: gas, lugar: ["lugar"],
  grupos: [["Gases arteriales", [P("fio2", "FiO₂"), Y("sao2", "SatO₂", "%", 20, 100), P("po2", "PaO₂"), P("pco2", "PaCO₂"), P("hco3", "HCO₃"), P("ph", "pH"), P("na", "Na⁺"), P("cl", "Cl⁻")]],
    ["Gases venosos", [Y("svo2", "SatvO₂", "%", 10, 100), Y("pvo2", "PvO₂", "mmHg", 10, 150), Y("pvco2", "PvCO₂", "mmHg", 10, 200)]],
    ["Laboratorio y ventilación", [Y("hb", "Hb", "g/dL", 2, 25), P("alb", "Albúmina"), P("lact", "Lactato"), P("fr", "FR actual"), P("edad", "Edad"), Y("gc", "Gasto card.", "L/min", 0.5, 25), Y("pm", "P. media", "cmH₂O", 1, 60), Y("meta", "PaCO₂ meta", "mmHg", 10, 100)]]],
  avisos: d => [
    hay(d.ph, d.pco2, d.hco3) && !d.calc && Math.abs(d.hco3 - G.bicarbonato(d.ph, d.pco2)) > 3 && `pH, PaCO₂ y HCO₃ no concuerdan: el HCO₃ calculado es ${r(G.bicarbonato(d.ph, d.pco2))}.`,
    hay(d.svo2, d.sao2) && d.svo2 > d.sao2 && "La saturación venosa es mayor que la arterial: revisa si las muestras están intercambiadas.",
    hay(d.dco2) && d.dco2 < 0 && "La PvCO₂ es menor que la PaCO₂: revisa si las muestras están intercambiadas.",
    hay(d.pao, d.po2) && d.pao - d.po2 < -10 && `Con esa FiO₂ la PaO₂ no puede pasar de ${r(d.pao, 0)} mmHg en ${d.R.n}.`,
    hay(d.sao2, d.po2) && Math.abs(G.satEsperada(d.po2, d.ph) - d.sao2) > 10 && `La SatO₂ y la PaO₂ no concuerdan: para esa PaO₂ se espera cerca de ${r(G.satEsperada(d.po2, d.ph), 0)} %.`,
    d.lact >= 4 ? "Lactato muy elevado: busca hipoperfusión." : d.lact > 2 && "Lactato elevado."].filter(Boolean),
  sec: [["Oxigenación", [
    Q("safi", "SaO₂/FiO₂", "", 0, d => [["SatO₂", d.sao2, "%"], "÷", ["FiO₂", d.fio2, "%"]], d => d.sao2 / d.fi, (v, d) => d.sao2 > 97 ? ["", "Con SatO₂ mayor de 97 % no se debe interpretar"] : v <= 235 ? ["alto", "Equivale a una PaFi de 200 o menos"] : v <= 315 ? ["medio", "Equivale a una PaFi de 300 o menos"] : ["ok", "Equivale a una PaFi mayor de 300"],
      "315 equivale a una PaFi de 300.\n235 equivale a una PaFi de 200.\nSolo sirve con SatO₂ de 97 % o menos."),
    Q("pafi", "PaO₂/FiO₂", "", 0, d => [["PaO₂", d.po2], "÷", ["FiO₂", d.fio2, "%"]], d => d.pafi, (v, d) => d.R.alt ? ((q, [n, t]) => [n, `Ajustada a Bogotá: ${r(q, 0)}. ${t}`])(v * d.R.pb / 760, berlin(v * d.R.pb / 760)) : berlin(v),
      ">300: sin trastorno de oxigenación.\n201 a 300: leve.\n101 a 200: moderado.\n≤100: grave.\nEn Bogotá se clasifica con la ajustada: PaFi × 560 ÷ 760. Una persona sana al aire queda cerca de 235."),
    Q("pao", "PAO₂ (ecuación alveolar)", "mmHg", 0, d => [["FiO₂", d.fio2, "%"], "×", "(", ["PBar", d.R.pb], "−", ["H₂O", 47], ")", "−", ["PaCO₂", d.pco2], "×", ["Factor R", hay(d.k) ? r(d.k, 2) : undefined]], d => d.pao, () => ["", ""],
      "Sube con la FiO₂.\nBaja con la altura y con la hipercapnia.\nFactor R: corrige el cociente respiratorio de 0,8 según la FiO₂; al aire equivale a dividir por 0,83."),
    Q("aa", "Gradiente A-a de O₂", "mmHg", 0, d => [["PAO₂", hay(d.pao) ? r(d.pao, 0) : undefined], "−", ["PaO₂", d.po2]], d => Math.max(d.pao - d.po2, 0), (v, d) => d.fio2 !== 21 ? ["", "Sube con la FiO₂: interprétalo al aire ambiente"] : v > d.R.aa(d.edad) ? ["alto", `Elevado: referencia de ${r(d.R.aa(d.edad), 0)} o menos`] : ["ok", `No elevado: referencia de ${r(d.R.aa(d.edad), 0)} o menos`],
      "VN: <10 a 15 mmHg en jóvenes; sube con la edad (edad ÷ 4 + 4).\nElevado: alteración V/Q, cortocircuito o difusión.\nNormal con hipoxemia: hipoventilación o altura."),
    Q("oi", "Índice de oxigenación", "", 1, d => [["P. media", d.pm], "×", ["FiO₂", d.fio2], "÷", ["PaO₂", d.po2]], d => d.pm * d.fio2 / d.po2, () => ["", "Más alto es peor: compara con valores previos"],
      "Más alto es peor.\nEn adultos no hay un corte único aceptado.")]],
  ["Ácido-base", [
    Q("gap", "Anión gap", "mEq/L", 1, d => [["Na⁺", d.na], "−", "(", ["Cl⁻", d.cl], "+", bic(d), ")"], d => d.gap0, (v, d) => hay(d.gapc) ? ["", "Mira el corregido por albúmina"] : v > 12 ? ["alto", "Elevado. Sin corregir por albúmina"] : v < 8 ? ["medio", "Bajo. Sin corregir por albúmina"] : ["ok", "Normal. Sin corregir por albúmina"],
      "8 a 12: normal.\n>12: lactato, cetoacidosis, uremia o tóxicos (metanol, etilenglicol, salicilatos).\nNormal con acidosis: diarrea, acidosis tubular renal o exceso de solución salina.\n<8: albúmina baja, paraproteínas, litio o error de laboratorio."),
    Q("gapc", "Anión gap corregido", "mEq/L", 1, d => [["Anión gap", hay(d.gap0) ? r(d.gap0) : undefined], "+", "2,5", "×", "(", "4", "−", ["Albúmina", d.alb], ")"], d => d.gapc, v => v > 12 ? ["alto", "Elevado"] : ["ok", "No elevado"],
      "Cada 1 g/dL que baja la albúmina oculta 2,5 de anión gap.\n>12: elevado aunque el anión gap simple parezca normal."),
    Q("delta", "Delta ratio (Δ ratio)", "", 2, d => ["(", ["Anión gap", hay(d.gap) ? r(d.gap) : undefined], "−", "12", ")", "÷", "(", ["HCO₃ normal", d.R.b0], "−", bic(d), ")"], d => d.metab ? (d.gap - 12) / (d.R.b0 - d.hco3) : undefined, (v, d) => d.gap <= 12 ? ["", "El anión gap no está elevado: no aplica"] : v < 0.4 ? ["medio", "Predomina acidosis hiperclorémica"] : v < 0.8 ? ["medio", "Anión gap elevado más acidosis hiperclorémica"] : v <= 2 ? ["medio", "Acidosis con anión gap elevado pura"] : ["alto", "Alcalosis metabólica agregada, o HCO₃ alto de base"],
      "Detecta un trastorno metabólico mixto.\n<0,4: acidosis hiperclorémica predominante.\n0,4 a 0,8: anión gap elevado más acidosis hiperclorémica.\n0,8 a 2: acidosis con anión gap elevado.\n>2: además alcalosis metabólica o acidosis respiratoria crónica."),
    Q("esp", "CO₂ esperado", "mmHg", 0, d => d.R.alt ? [["Normal", d.R.c0], "−", "1,2", "×", "(", ["HCO₃ normal", d.R.b0], "−", bic(d), ")"] : ["1,5", "×", bic(d), "+", "8"], d => d.esp, (v, d) => !d.metab ? ["", SOLOMETAB] : !hay(d.pco2) ? ["", `Rango: ${r(v - 2, 0)} a ${r(v + 2, 0)}`] : d.pco2 < v - 2 ? ["medio", `Rango ${r(v - 2, 0)} a ${r(v + 2, 0)}: alcalosis respiratoria agregada`] : d.pco2 > v + 2 ? ["medio", `Rango ${r(v - 2, 0)} a ${r(v + 2, 0)}: acidosis respiratoria agregada`] : ["ok", `Rango ${r(v - 2, 0)} a ${r(v + 2, 0)}: compensación adecuada`],
      "Solo en acidosis metabólica. Margen: ± 2.\nPaCO₂ menor que el rango: alcalosis respiratoria agregada.\nPaCO₂ mayor que el rango: acidosis respiratoria agregada."),
    Q("winter", "Winter clásico (nivel del mar)", "mmHg", 0, d => ["1,5", "×", bic(d), "+", "8"], d => 1.5 * d.hco3 + 8, (v, d) => !d.metab ? ["", SOLOMETAB] : ["", `Rango: ${r(v - 2, 0)} a ${r(v + 2, 0)}${d.R.alt ? ". En Bogotá manda el CO₂ esperado de arriba" : ""}`],
      "1,5 × HCO₃ + 8 ± 2.\nSe derivó a nivel del mar.")]],
  ["Transporte de oxígeno", [
    Q("cao", "Contenido arterial (CaO₂)", "mL/dL", 1, d => ["(", ["Hb", d.hb], "×", "1,34", "×", ["SatO₂", d.sao2, "%"], ")", "+", "(", "0,003", "×", ["PaO₂", d.po2], ")"], d => d.ca, v => v < 16 ? ["medio", "Bajo"] : ["ok", "No bajo"],
      "VN: 16 a 22 mL/dL.\nBajo: anemia o hipoxemia."),
    Q("cvo", "Contenido venoso (CvO₂)", "mL/dL", 1, d => ["(", ["Hb", d.hb], "×", "1,34", "×", ["SatvO₂", d.svo2, "%"], ")", "+", "(", "0,003", "×", ["PvO₂", d.pvo2], ")"], d => d.cv, () => ["", ""],
      "VN: 12 a 17 mL/dL.\nLa muestra debe ser venosa central o mixta."),
    Q("dav", "Diferencia a-v de O₂", "mL/dL", 1, d => [["CaO₂", hay(d.ca) ? r(d.ca) : undefined], "−", ["CvO₂", hay(d.cv) ? r(d.cv) : undefined]], d => d.dav, v => v < 4 ? ["medio", "Baja"] : v > 6 ? ["medio", "Alta"] : ["ok", "Habitual"],
      "VN: 4 a 6 mL/dL.\nAlta: gasto bajo o más demanda.\nBaja: patrón distributivo, gasto alto o baja demanda."),
    Q("ext", "Extracción de O₂", "%", 0, d => hay(d.dav) || !hay(d.sao2, d.svo2) ? [["Dif. a-v", hay(d.dav) ? r(d.dav) : undefined], "÷", ["CaO₂", hay(d.ca) ? r(d.ca) : undefined]] : ["(", ["SatO₂", d.sao2], "−", ["SatvO₂", d.svo2], ")", "÷", ["SatO₂", d.sao2]], d => hay(d.dav) ? d.dav / d.ca * 100 : (d.sao2 - d.svo2) / d.sao2 * 100, v => v < 20 ? ["medio", "Baja"] : v > 30 ? ["alto", "Alta"] : ["ok", "Habitual"],
      "VN: 20 a 30 %.\n<20 %: hiperdinámico, gasto alto (distributivo).\n>30 %: hipodinámico (otros choques), anemia o hipoxemia.\nSaturación venosa <60 %: se asoció a más mortalidad."),
    Q("do2", "Aporte de O₂ (DO₂)", "mL/min", 0, d => [["Gasto card.", d.gc], "×", ["CaO₂", hay(d.ca) ? r(d.ca) : undefined], "×", "10"], d => d.gc * d.ca * 10, () => ["", ""], "Habitual: cerca de 1.000 mL/min."),
    Q("vo2", "Consumo de O₂ (VO₂)", "mL/min", 0, d => [["Gasto card.", d.gc], "×", ["Dif. a-v", hay(d.dav) ? r(d.dav) : undefined], "×", "10"], d => d.gc * d.dav * 10, () => ["", ""], "Habitual: cerca de 250 mL/min.")]],
  ["Perfusión", [
    Q("dco", "Delta venoarterial de CO₂", "mmHg", 1, d => [["PvCO₂", d.pvco2], "−", ["PaCO₂", d.pco2]], d => d.dco2, v => v > 6 ? ["alto", "Alto: el flujo puede ser insuficiente"] : ["ok", "No elevado"],
      "≤6: normal.\n>6: flujo insuficiente; evalúa gasto cardíaco y volemia.\nLa hiperventilación también lo puede subir."),
    Q("raz", "Delta CO₂ / diferencia a-v de O₂", "", 2, d => [["Delta CO₂", hay(d.dco2) ? r(d.dco2) : undefined], "÷", ["Dif. a-v", hay(d.dav) ? r(d.dav) : undefined]], d => d.dco2 > 0 && d.dav > 0 ? d.dco2 / d.dav : undefined, v => v >= 1.4 ? ["alto", "Alta: sugiere metabolismo anaerobio"] : ["ok", "No elevada"],
      "≥1,4: alterado, sugiere metabolismo anaerobio.\n≥1,6: mal pronóstico (estudio pequeño en niños).\nPoco confiable si la diferencia a-v es muy pequeña.")]],
  ["Ventilación", [
    Q("frid", "FR ideal", "rpm", 0, d => [["FR actual", d.fr], "×", ["PaCO₂", d.pco2], "÷", [hay(d.meta) ? "PaCO₂ meta" : d.metab ? "CO₂ esperado" : "PaCO₂ normal", hay(d.obj) ? r(d.obj, 0) : undefined]], d => d.fr * d.pco2 / d.obj, (v, d) => d.metab && d.meta > d.esp + 2 ? ["alto", "La meta es mayor que el CO₂ esperado: puede empeorar la acidemia"] : v > 35 ? ["alto", "Mayor de 35: vigila auto-PEEP"] : ["", ""],
      "En acidosis metabólica la meta es el CO₂ esperado, no un CO₂ normal.\nSupone el mismo volumen corriente y espacio muerto.\nRepite gases a los 20 a 30 minutos.")]]],
  lim: "Cada cálculo usa los datos que escribas, sin redondear los pasos intermedios. En Bogotá usa presión de 560 mmHg, HCO₃ normal de 22 y PaCO₂ normal de 33; a nivel del mar, 760, 24 y 40.",
  refs: [["Bracht. Saturación venosa central menor de 60 %. Crit Care 2007;11:R2", "https://doi.org/10.1186/cc5144"], ["Ma. Razón de 1,6 en niños con choque séptico. Zhonghua Wei Zhong Bing Ji Jiu Yi Xue 2023;35:77", "https://doi.org/10.3760/cma.j.cn121430-20220624-00600"]] };

/* ---------- Ventilación ---------- */
const VC = "Volumen control";
const vent = d => { d.R = G.REFGAS[d.lugar] ?? G.REFGAS["Bogotá"]; d.base = d.sexo ? (d.sexo === "F" ? 45.5 : 50) : undefined; d.pbw = hay(d.base, d.talla) ? d.base + 0.91 * (d.talla - 152.4) : undefined;
  d.pe = d.pt ?? d.peep; d.npe = hay(d.pt) ? "PEEP total" : "PEEP"; const ok = (a, b) => hay(a, b) && a > b ? a - b : undefined;
  d.dp = ok(d.pplat, d.pe); d.din = ok(d.ppico, d.pe); d.cest = hay(d.vt, d.dp) ? d.vt / d.dp : undefined;
  d.res = d.modo === VC && hay(d.ppico, d.pplat, d.flujo) && d.ppico >= d.pplat ? (d.ppico - d.pplat) / (d.flujo / 60) : undefined;
  d.te = hay(d.fr, d.ti) ? 60 / d.fr - d.ti : undefined; d.tau = hay(d.res, d.cest) ? d.res * d.cest / 1000 : undefined; return d; };
const VEN = {
  tab: "Panel completo", lee: vent, lugar: ["sexo", "lugar", "modo"],
  grupos: [["Ventilador", [P("talla", "Talla"), P("vt", "Vt"), P("fr", "FR"), P("peep", "PEEP"), P("pplat", "Meseta"), P("ppico", "P. pico"), P("flujo", "Flujo insp."), P("fio2", "FiO₂")]],
    ["Pausas y gases", [Y("ti", "T. insp.", "s", 0.2, 5), Y("pt", "PEEP total", "cmH₂O", 0, 50), Y("pm", "P. media", "cmH₂O", 1, 60), P("pco2", "PaCO₂"), P("po2", "PaO₂"), Y("meta", "PaCO₂ meta", "mmHg", 10, 100)]]],
  avisos: d => [hay(d.pplat) && d.pplat > 30 && "Presión meseta mayor de 30 cmH₂O: bájala.", hay(d.pplat, d.pe) && d.pplat <= d.pe && "La presión meseta debe ser mayor que la PEEP.", hay(d.ppico, d.pplat) && d.ppico < d.pplat && "La presión pico no puede ser menor que la meseta.", hay(d.pt, d.peep) && d.pt < d.peep && "La PEEP total no puede ser menor que la programada.", hay(d.te) && d.te <= 0 && "El tiempo inspiratorio es mayor que el ciclo respiratorio."].filter(Boolean),
  sec: [["Protección pulmonar", [
    Q("dp", "Driving pressure", "cmH₂O", 1, d => [["Meseta", d.pplat], "−", [d.npe, d.pe]], d => d.dp, v => v > 15 ? ["alto", "Elevada: más de 15"] : v >= 14 ? ["medio", "En el límite"] : ["ok", "Menor de 14"],
      "Meta: 15 o menos; idealmente menos de 14.\nAlta: baja el volumen corriente o ajusta la PEEP.\nMide con pausa inspiratoria y paciente pasivo."),
    Q("poder", "Poder mecánico", "J/min", 1, d => d.modo === "Presión control" ? ["0,098", "×", ["FR", d.fr], "×", ["Vt (L)", hay(d.vt) ? d.vt / 1000 : undefined], "×", ["P. pico", d.ppico]] : ["0,098", "×", ["FR", d.fr], "×", ["Vt (L)", hay(d.vt) ? d.vt / 1000 : undefined], "×", "(", ["P. pico", d.ppico], "−", ["Driving p.", hay(d.pplat, d.peep) && d.pplat > d.peep ? r(d.pplat - d.peep) : undefined], "÷", "2", ")"],
      d => !d.modo ? undefined : 0.098 * d.fr * d.vt / 1000 * (d.modo === VC ? (d.pplat > d.peep ? d.ppico - (d.pplat - d.peep) / 2 : undefined) : d.ppico), v => v > 17 ? ["alto", "Mayor de 17: se asocia con más mortalidad"] : v > 12 ? ["medio", "17 o menos"] : ["ok", "17 o menos"],
      ">17 J/min: se asocia con más mortalidad.\nPara bajarlo: primero volumen y driving pressure; luego la frecuencia.\nElige el modo: la fórmula cambia."),
    Q("pbw", "Peso predicho", "kg", 1, d => [["Según sexo", d.base], "+", "0,91", "×", "(", ["Talla", d.talla], "−", "152,4", ")"], d => d.pbw, v => ["", `6 mL/kg: ${r(6 * v, 0)} mL. 8 mL/kg: ${r(8 * v, 0)} mL`], "Se calcula con la talla y el sexo, no con el peso real."),
    Q("vtkg", "Volumen por peso predicho", "mL/kg", 1, d => [["Vt", d.vt], "÷", ["Peso predicho", hay(d.pbw) ? r(d.pbw) : undefined]], d => d.vt / d.pbw, v => v > 8 ? ["alto", "Mayor de 8"] : v < 4 ? ["medio", "Menor de 4"] : ["ok", "Entre 4 y 8"], "SDRA: empieza en 6, rango de 4 a 8 mL/kg."),
    Q("cuatro", "4 × driving pressure + FR", "", 0, d => ["4", "×", ["Driving p.", hay(d.dp) ? r(d.dp) : undefined], "+", ["FR", d.fr]], d => 4 * d.dp + d.fr, () => ["", "Compara antes y después de un ajuste"], "Alternativa simple al poder mecánico.\nSin límite validado.")]],
  ["Mecánica", [
    Q("cest", "Distensibilidad estática", "mL/cmH₂O", 0, d => [["Vt", d.vt], "÷", ["Driving p.", hay(d.dp) ? r(d.dp) : undefined]], d => d.cest, v => v < 40 ? ["medio", "Baja: menor de 40"] : ["ok", "No reducida de forma importante"],
      "<40: SDRA, edema, atelectasia, derrame, neumotórax, intubación selectiva o abdomen a tensión."),
    Q("cdin", "Distensibilidad dinámica", "mL/cmH₂O", 0, d => [["Vt", d.vt], "÷", "(", ["P. pico", d.ppico], "−", [d.npe, d.pe], ")"], d => d.vt / d.din, () => ["", ""], "Baja solo la dinámica: resistencia alta (tubo, secreciones, broncoespasmo).\nBajan las dos: problema del pulmón, la pleura o la pared."),
    Q("res", "Resistencia", "cmH₂O/L/s", 0, d => ["(", ["P. pico", d.ppico], "−", ["Meseta", d.pplat], ")", "÷", "(", ["Flujo insp.", d.flujo], "÷", "60", ")"], d => d.res, v => v > 15 ? ["alto", "Alta"] : ["ok", "No elevada de forma importante"], ">15: revisa tubo, secreciones y broncoespasmo.\nSolo en volumen control con flujo constante.")]],
  ["Tiempos y atrapamiento", [
    Q("te", "Tiempo espiratorio", "s", 2, d => ["(", "60", "÷", ["FR", d.fr], ")", "−", ["T. insp.", d.ti]], d => d.te > 0 ? d.te : undefined, (v, d) => v >= d.ti ? ["ok", `Relación I:E de 1:${r(v / d.ti)}`] : ["medio", `Relación invertida, ${r(d.ti / v)}:1`], "Asma o EPOC: alarga la espiración bajando primero la frecuencia."),
    Q("tau", "Constante de tiempo", "s", 2, d => [["Resistencia", hay(d.res) ? r(d.res) : undefined], "×", ["Distensib.", hay(d.cest) ? r(d.cest) : undefined], "÷", "1000"], d => d.tau, (v, d) => !hay(d.te) ? ["", `Tres constantes: ${r(3 * v, 2)} s`] : d.te < 3 * v ? ["alto", `Tres constantes: ${r(3 * v, 2)} s. El tiempo espiratorio no alcanza`] : ["ok", `Tres constantes: ${r(3 * v, 2)} s. El tiempo espiratorio alcanza`], "El pulmón necesita unas 3 constantes de tiempo para vaciarse."),
    Q("auto", "Auto-PEEP", "cmH₂O", 1, d => [["PEEP total", d.pt], "−", ["PEEP", d.peep]], d => d.pt >= d.peep ? d.pt - d.peep : undefined, v => v > 5 ? ["alto", "Significativa"] : v > 0 ? ["medio", "Presente"] : ["ok", "Ausente"], ">5: baja la frecuencia, alarga la espiración y trata el broncoespasmo.\nSi hay colapso: desconecta del ventilador y descarta neumotórax a tensión.")]],
  ["Intercambio de gases", [
    Q("vmin", "Ventilación minuto", "L/min", 1, d => [["Vt (L)", hay(d.vt) ? d.vt / 1000 : undefined], "×", ["FR", d.fr]], d => d.vt * d.fr / 1000, () => ["", ""], "En acidosis metabólica no la reduzcas al intubar."),
    Q("vr", "Razón ventilatoria", "", 2, d => ["(", ["Vt", d.vt], "×", ["FR", d.fr], "×", ["PaCO₂", d.pco2], ")", "÷", "(", ["Peso predicho", hay(d.pbw) ? r(d.pbw) : undefined], "×", "100", "×", "37,5", ")"], d => d.vt * d.fr * d.pco2 / (d.pbw * 100 * 37.5), v => v >= 2 ? ["alto", "Ventilación muy ineficiente"] : v > 1.3 ? ["medio", "Ventilación ineficiente"] : ["ok", "Cercana a lo normal"], "Cerca de 1: normal.\n≥2: espacio muerto alto; busca sobredistensión, TEP o gasto bajo."),
    Q("vpafi", "PaO₂/FiO₂", "", 0, d => [["PaO₂", d.po2], "÷", ["FiO₂", d.fio2, "%"]], d => d.po2 / (d.fio2 / 100), (v, d) => { const q = d.R.alt ? v * d.R.pb / 760 : v, [n, t] = berlin(q); return [n, d.R.alt ? `Ajustada a Bogotá: ${r(q, 0)}. ${t}` : t]; }, "≤150 en SDRA: optimiza la PEEP y valora posición prono."),
    Q("voi", "Índice de oxigenación", "", 1, d => [["P. media", d.pm], "×", ["FiO₂", d.fio2], "÷", ["PaO₂", d.po2]], d => d.pm * d.fio2 / d.po2, () => ["", "Más alto es peor: compara con valores previos"], "En adultos no hay un corte único aceptado."),
    Q("frm", "FR para la PaCO₂ meta", "rpm", 0, d => [["FR", d.fr], "×", ["PaCO₂", d.pco2], "÷", ["PaCO₂ meta", d.meta]], d => d.fr * d.pco2 / d.meta, v => v > 35 ? ["alto", "Mayor de 35: vigila auto-PEEP"] : ["", ""], "En acidosis metabólica, la meta es el CO₂ esperado.\nRepite gases a los 20 a 30 minutos.")]]],
  lim: "La mecánica solo es válida con el paciente pasivo y con pausa inspiratoria. Si escribes la PEEP total, la driving pressure y la distensibilidad la usan en lugar de la programada; el poder mecánico usa siempre la programada, como en su fórmula original.",
  refs: [] };
/* porque(d): explica por qué falta el resultado aunque los datos estén. */
for (const [id, f] of [["poder", d => !d.modo && "Elige el modo ventilatorio"], ["res", d => d.modo !== VC && "Solo en volumen control: elige el modo"]]) for (const [, qs] of VEN.sec) for (const q of qs) if (q.id === id) q.porque = f;
for (const [, qs] of GAS.sec) for (const q of qs) if (q.id === "delta") q.porque = d => d.metab === false && SOLOMETAB;

const PANELES = { gases: GAS, vmpanel: VEN };
/* crudo: textos escritos; leer(texto, mín, máx) da número, undefined si está vacío o null si no es válido. */
const calcularPanel = (id, pac, x, leer) => { const p = PANELES[id], d = { lugar: pac.lugar || "Bogotá", modo: pac.modo || undefined, sexo: pac.sexo || undefined }, mal = [];
  for (const [, cs] of p.grupos) for (const c of cs) { const v = leer((c.x ? x : pac)[c.k], c.min, c.max); if (v === null) mal.push(c); else d[c.k] = v; }
  p.lee(d); const res = {};
  for (const [, qs] of p.sec) for (const q of qs) { const op = q.op(d), v = op.every(t => typeof t === "string" || t[1] !== undefined) ? q.v(d) : undefined, si = hay(v), [nivel, t] = si ? q.lee(v, d) : ["", q.porque?.(d) || ""]; res[q.id] = { op, v: si ? r(v, q.dec) : undefined, nivel, t }; }
  return { d, mal, res, avisos: p.avisos(d) }; };
if (typeof module !== "undefined") module.exports = { PANELES, calcularPanel }; else Object.assign(window, { PANELES, calcularPanel });
})(typeof module !== "undefined" ? require("./datos.js") : { CAMPOS }, typeof module !== "undefined" ? { ...require("./gases.js"), ...require("./paraclinica.js") } : window.GASES);
