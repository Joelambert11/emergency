/* Contenido clínico. Para agregar una calculadora, añade un objeto a CALCS.
   campos:  datos numéricos compartidos del paciente (ver CAMPOS)
   items:   preguntas con opciones [puntos, texto]; auto(p) devuelve el índice sugerido o undefined
   extra:   datos propios de la calculadora: {id, n, u, min, max, opc: opcional, ops: lista de opciones}
   opc:     campos que pueden faltar;  sig: herramientas para continuar con los mismos datos;  lector: acepta texto pegado
   calc(v): v.p = datos del paciente, v.s = puntos por item, v.x = datos propios de la calculadora
   Devuelve {valor, unidad, nivel: ok|medio|alto|info, titulo, conducta:[], filas:[[nombre, valor, detalle]]} */
const CAMPOS = {
  edad: ["Edad", "años", 18, 120], peso: ["Peso real", "kg", 30, 350], talla: ["Talla", "cm", 120, 230],
  fc: ["FC", "lpm", 20, 300], tas: ["TAS", "mmHg", 30, 300], tad: ["TAD", "mmHg", 10, 200],
  fr: ["FR", "rpm", 4, 80], spo2: ["SpO₂", "%", 40, 100],
  creat: ["Creatinina", "mg/dL", 0.1, 25], bun: ["BUN", "mg/dL", 1, 250],
  na: ["Sodio", "mEq/L", 90, 200], cl: ["Cloro", "mEq/L", 50, 160], hco3: ["HCO₃", "mEq/L", 1, 60],
  alb: ["Albúmina", "g/dL", 0.5, 7], temp: ["Temperatura", "°C", 25, 44],
  ph: ["pH", "", 6.5, 7.9], pco2: ["PaCO₂", "mmHg", 8, 200], po2: ["PaO₂", "mmHg", 15, 650], fio2: ["FiO₂", "%", 21, 100], lact: ["Lactato", "mmol/L", 0.1, 40],
  vt: ["Volumen corriente", "mL", 100, 1500], peep: ["PEEP", "cmH₂O", 0, 40], pplat: ["Presión meseta", "cmH₂O", 5, 80], ppico: ["Presión pico", "cmH₂O", 5, 120], flujo: ["Flujo inspiratorio", "L/min", 10, 150],
  litros: ["Líquido extraído", "L", 0.1, 25], albasc: ["Albúmina del líquido", "g/dL", 0.1, 7], pmnasc: ["Neutrófilos del líquido", "/mm³", 0, 100000],
  protp: ["Proteínas pleurales", "g/dL", 0.1, 12], prots: ["Proteínas séricas", "g/dL", 2, 12], ldhp: ["LDH pleural", "U/L", 5, 50000], ldhs: ["LDH sérica", "U/L", 50, 20000], ldhn: ["LDH: límite normal superior", "U/L", 100, 700],
  glulcr: ["Glucosa del LCR", "mg/dL", 1, 500], glus: ["Glucosa sérica", "mg/dL", 20, 1500], leulcr: ["Leucocitos del LCR", "/µL", 0, 100000], hemlcr: ["Glóbulos rojos del LCR", "/µL", 0, 2000000],
};
/* Datos de lista: [nombre, opciones, valor por defecto] */
const LISTAS = { lugar: ["Lugar", ["Bogotá", "Nivel del mar"], "Bogotá"], modo: ["Modo ventilatorio", ["Volumen control", "Presión control"], ""] };
/* Una herramienta que sirve en varios sistemas va en todos: en "sis", primero el principal. */
const SISTEMAS = [
  ["anest", "Anestesiología"],
  ["cardio", "Cardiovascular"], ["resp", "Respiratorio"], ["trauma", "Trauma"], ["neuro", "Neurológico"],
  ["qx", "Digestivo y quirúrgico"], ["sepsis", "Sepsis y choque"], ["renal", "Renal y metabólico"],
  ["via", "Vía aérea y sedación"], ["tox", "Toxicología"], ["gine", "Gineco-obstetricia"], ["palia", "Paliativos"], ["vent", "Ventilación mecánica"],
].sort((a, b) => a[1].localeCompare(b[1], "es")); // siempre en orden alfabético
const sn = (id, txt, pts, auto) => ({ id, txt, ops: [[0, "No"], [pts, "Sí"]], auto });
const si = (dato, cond) => (dato === undefined ? undefined : cond ? 1 : 0);
const suma = s => Object.values(s).reduce((a, b) => a + b, 0);
const r = (x, d = 1) => Number(x.toFixed(d));
const PE26 = ["Guía AHA/ACC de TEP aguda en adultos. Circulation 2026;153:e977", "https://doi.org/10.1161/CIR.0000000000001415"];
const SSC26 = ["Surviving Sepsis Campaign. Crit Care Med 2026", "https://doi.org/10.1097/CCM.0000000000007075"];
const RSI23 = ["Guía SCCM de secuencia rápida. Crit Care Med 2023;51:1411", "https://doi.org/10.1097/CCM.0000000000006000"];

/* Peso ideal de Devine; si el peso real es menor, se usa el real. */
const pesoIdeal = p => {
  const ibw = (p.sexo === "F" ? 45.5 : 50) + 0.91 * (p.talla - 152.4);
  return Math.min(ibw, p.peso);
};
const RSI = [
  { id: "etomidato", n: "Etomidato", min: 0.3, max: 0.3, peso: "real", conc: 2, grupo: "Inductor" },
  { id: "ketamina", n: "Ketamina", min: 1, max: 2, peso: "ideal", conc: 50, grupo: "Inductor" },
  { id: "propofol", n: "Propofol", min: 1.5, max: 2.5, peso: "ideal", conc: 10, grupo: "Inductor" },
  { id: "rocuronio", n: "Rocuronio", min: 1.2, max: 1.2, peso: "ideal", conc: 10, grupo: "Relajante" },
  { id: "succinilcolina", n: "Succinilcolina", min: 1.5, max: 1.5, peso: "real", conc: null, grupo: "Relajante" },
];
/* f convierte la dosis a masa por hora en la unidad de la mezcla (mg o U) */
const INFUSIONES = [
  { n: "Norepinefrina", u: "mcg/kg/min", m: "mg", min: 0.05, max: 1 },
  { n: "Epinefrina", u: "mcg/kg/min", m: "mg", min: 0.01, max: 0.5 },
  { n: "Dobutamina", u: "mcg/kg/min", m: "mg", min: 2, max: 20 },
  { n: "Dopamina", u: "mcg/kg/min", m: "mg", min: 2, max: 20 },
  { n: "Nitroglicerina", u: "mcg/min", m: "mg", min: 5, max: 200 },
  { n: "Vasopresina", u: "U/min", m: "U", min: 0.01, max: 0.04 },
];
const porHora = (d, dosis, peso) => d.u === "mcg/kg/min" ? dosis * peso * 60 / 1000 : d.u === "mcg/min" ? dosis * 60 / 1000 : dosis * 60;
const mlHora = (d, dosis, peso, masa, vol) => porHora(d, dosis, peso) / (masa / vol);

const CALCS = [
  { id: "heart", n: "HEART", sub: "Dolor torácico sin elevación del ST", sis: ["cardio"], tags: "sca infarto troponina angina",
    campos: ["edad"],
    items: [
      { id: "h", txt: "Historia", ops: [[0, "Poco sospechosa"], [1, "Moderada"], [2, "Muy sospechosa"]] },
      { id: "e", txt: "ECG", ops: [[0, "Normal"], [1, "Repolarización inespecífica, BRI o HVI"], [2, "Descenso significativo del ST"]] },
      { id: "a", txt: "Edad", ops: [[0, "Menor de 45"], [1, "45 a 64"], [2, "65 o más"]], auto: p => p.edad === undefined ? undefined : p.edad >= 65 ? 2 : p.edad >= 45 ? 1 : 0 },
      { id: "r", txt: "Factores de riesgo", nota: "HTA, dislipidemia, diabetes, obesidad, tabaquismo, historia familiar", ops: [[0, "Ninguno"], [1, "1 o 2"], [2, "3 o más, o aterosclerosis conocida"]] },
      { id: "t", txt: "Troponina", ops: [[0, "Hasta el límite normal"], [1, "1 a 3 veces el límite"], [2, "Más de 3 veces"]] }],
    calc: v => { const n = suma(v.s); return { valor: n, unidad: "/10", ...(n <= 3
      ? { nivel: "ok", titulo: "Riesgo bajo: 2,5 % de eventos", conducta: ["Con troponinas seriadas negativas, valora alta con seguimiento."] }
      : n <= 6 ? { nivel: "medio", titulo: "Riesgo intermedio: 20,3 % de eventos", conducta: ["Observación, ECG y troponinas seriadas.", "Valora estudio adicional según el protocolo."] }
      : { nivel: "alto", titulo: "Riesgo alto: 72,7 % de eventos", conducta: ["Hospitaliza y consulta a cardiología.", "Valora estrategia invasiva temprana."] }) }; },
    lim: "No lo uses con elevación del ST ni inestabilidad: esos pacientes no se estratifican, se tratan. Los porcentajes son del estudio original (122 pacientes); cohortes posteriores reportan otros.",
    refs: [["Six AJ. Neth Heart J 2008;16:191", "https://doi.org/10.1007/BF03086144"]] },

  { id: "choque", n: "Índices de choque", sub: "PAM, presión de pulso, índice sistólico y diastólico", sis: ["sepsis", "cardio", "trauma"], tags: "shock pam tam presion media hipotension",
    campos: ["fc", "tas", "tad"], items: [],
    calc: v => { const { fc, tas, tad } = v.p; if (tad >= tas) return { error: "La TAD debe ser menor que la TAS." };
      const pam = (tas + 2 * tad) / 3, is = fc / tas, id = fc / tad, alto = pam < 65 || is >= 0.9;
      return { valor: r(is, 2), unidad: "FC/TAS", nivel: alto ? "alto" : is > 0.7 ? "medio" : "ok",
        titulo: pam < 65 ? "PAM menor de 65 mmHg" : is >= 0.9 ? "Índice de choque elevado" : is > 0.7 ? "Índice de choque en el límite" : "Sin elevación del índice de choque",
        filas: [["PAM", r(pam, 0) + " mmHg", "(TAS + 2 × TAD) / 3"], ["Presión de pulso", tas - tad + " mmHg", "TAS − TAD"], ["Índice diastólico", r(id, 2) + "", "FC / TAD. A mayor valor, mayor mortalidad en choque séptico"]],
        conducta: alto ? ["Busca la causa del choque y signos de hipoperfusión.", "Reevalúa la tendencia después de cada intervención."] : ["Un valor normal no descarta choque: mira perfusión, lactato y tendencia."] }; },
    lim: "Betabloqueadores, marcapasos, HTA crónica y embarazo alteran la lectura. El índice diastólico se estudió en choque séptico y aún no se ha validado como gatillo para tratar. Umbral 0,9 del índice sistólico: referencia habitual, por confirmar con tu fuente.",
    refs: [["Ospina-Tascón GA. Ann Intensive Care 2020;10:41", "https://doi.org/10.1186/s13613-020-00658-8"]] },

  { id: "wells", n: "Wells para TEP", sub: "Probabilidad de embolia pulmonar", sis: ["cardio", "resp"], tags: "tromboembolismo embolia dimero disnea",
    campos: ["fc"],
    items: [sn("tvp", "Signos clínicos de TVP", 3), sn("dx", "Ningún diagnóstico alternativo es más probable que TEP", 3), sn("fc", "FC mayor de 100", 1.5, p => si(p.fc, p.fc > 100)),
      sn("inm", "Inmovilización o cirugía en las últimas 4 semanas", 1.5), sn("prev", "TVP o TEP previa", 1.5), sn("hem", "Hemoptisis", 1), sn("ca", "Cáncer activo", 1)],
    calc: v => { const n = suma(v.s); return { valor: n, unidad: "/12,5", ...(n > 4
      ? { nivel: "alto", titulo: "TEP probable (más de 4)", conducta: ["AngioTC pulmonar; un dímero D negativo no basta para descartar."] }
      : { nivel: "medio", titulo: "TEP poco probable (4 o menos)", conducta: ["Dímero D. Si es negativo, descarta TEP sin imagen.", "Si es positivo, angioTC pulmonar."] }),
      filas: [["Tres niveles", n < 2 ? "Baja" : n <= 6 ? "Moderada" : "Alta", "Menos de 2, 2 a 6, más de 6"]] }; },
    lim: "Para pacientes con sospecha de TEP y estables. No validado así en embarazo.",
    refs: [["Wells PS. Thromb Haemost 2000;83:416", "https://pubmed.ncbi.nlm.nih.gov/10744147/"], PE26] },

  { id: "perc", n: "PERC", sub: "Descartar TEP sin dímero D", sis: ["cardio", "resp"], tags: "tromboembolismo embolia",
    campos: ["edad", "fc", "spo2"],
    items: [sn("ed", "Edad de 50 años o más", 1, p => si(p.edad, p.edad >= 50)), sn("fc", "FC de 100 o más", 1, p => si(p.fc, p.fc >= 100)), sn("sat", "SpO₂ menor de 95 % con aire ambiente", 1, p => si(p.spo2, p.spo2 < 95)),
      sn("ede", "Edema unilateral de una pierna", 1), sn("hem", "Hemoptisis", 1), sn("qx", "Cirugía o trauma en las últimas 4 semanas", 1), sn("prev", "TVP o TEP previa", 1), sn("est", "Uso de estrógenos", 1)],
    calc: v => { const n = suma(v.s); return { valor: n, unidad: "/8", ...(n === 0
      ? { nivel: "ok", titulo: "PERC negativo", conducta: ["Si tu sospecha clínica ya era baja (menos de 15 %), no necesita más estudio para TEP."] }
      : { nivel: "medio", titulo: "PERC positivo: no descarta", conducta: ["Sigue con Wells y dímero D.", "Positivo no significa que tenga TEP."] }) }; },
    lim: "Solo sirve si la probabilidad previa es baja. No lo uses con sospecha intermedia o alta.",
    refs: [["Kline JA. J Thromb Haemost 2008;6:772", "https://pubmed.ncbi.nlm.nih.gov/18318689/"]] },

  { id: "curb", n: "CURB-65", sub: "Gravedad de la neumonía adquirida en comunidad", sis: ["resp", "sepsis"], tags: "nac neumonia bun",
    campos: ["edad", "fr", "tas", "tad", "bun"],
    items: [sn("c", "Confusión nueva", 1), sn("u", "BUN mayor de 19 mg/dL", 1, p => si(p.bun, p.bun > 19)), sn("r", "FR de 30 o más", 1, p => si(p.fr, p.fr >= 30)),
      sn("b", "TAS menor de 90 o TAD de 60 o menos", 1, p => p.tas < 90 || p.tad <= 60 ? 1 : p.tas === undefined || p.tad === undefined ? undefined : 0), sn("e", "Edad de 65 años o más", 1, p => si(p.edad, p.edad >= 65))],
    calc: v => { const n = suma(v.s), m = ["0,7", "3,2", "3", "17", "41,5", "57"][n]; return { valor: n, unidad: "/5", nivel: n <= 1 ? "ok" : n === 2 ? "medio" : "alto", titulo: `Mortalidad a 30 días: ${m} %`,
      conducta: n <= 1 ? ["Valora manejo ambulatorio si tolera vía oral, oxigena bien y tiene apoyo."] : n === 2 ? ["Valora hospitalización corta u observación."] : ["Hospitaliza y valora UCI, sobre todo con 4 o 5."] }; },
    lim: "La guía americana ATS/IDSA 2019 prefiere el PSI sobre el CURB-65 para decidir hospitalización. No incluye hipoxemia: un puntaje bajo con SpO₂ baja no es bajo riesgo. Mortalidad de la cohorte de derivación.",
    refs: [["Lim WS. Thorax 2003;58:377", "https://doi.org/10.1136/thorax.58.5.377"], ["Metlay JP. Guía ATS/IDSA. AJRCCM 2019;200:e45", "https://pubmed.ncbi.nlm.nih.gov/31573350/"]] },

  { id: "glasgow", n: "Glasgow", sub: "Nivel de consciencia", sis: ["neuro", "trauma"], tags: "gcs tce coma conciencia",
    campos: [],
    items: [
      { id: "o", txt: "Apertura ocular", ops: [[4, "Espontánea"], [3, "Al sonido"], [2, "A la presión"], [1, "Ninguna"], [null, "No valorable"]] },
      { id: "v", txt: "Respuesta verbal", ops: [[5, "Orientado"], [4, "Confuso"], [3, "Palabras"], [2, "Sonidos"], [1, "Ninguna"], [null, "No valorable"]] },
      { id: "m", txt: "Respuesta motora", ops: [[6, "Obedece órdenes"], [5, "Localiza"], [4, "Retira"], [3, "Flexión anormal"], [2, "Extensión"], [1, "Ninguna"], [null, "No valorable"]] }],
    calc: v => { const { o, v: b, m } = v.s, det = `O${o ?? "NV"} V${b ?? "NV"} M${m ?? "NV"}`;
      if ([o, b, m].includes(null)) return { valor: det, unidad: "", nivel: "info", titulo: "Sin total: hay un componente no valorable", conducta: ["Registra los componentes por separado y anota el motivo (tubo, edema, sedación)."] };
      const n = o + b + m; return { valor: n, unidad: "/15 · " + det, nivel: n <= 8 ? "alto" : n <= 12 ? "medio" : "ok", titulo: n <= 8 ? "TCE grave (8 o menos)" : n <= 12 ? "TCE moderado (9 a 12)" : "TCE leve (13 a 15)",
        conducta: n <= 8 ? ["Evalúa protección de la vía aérea; la decisión de intubar no depende solo del número.", "TC de cráneo y neurocirugía si hay trauma."] : ["Repite en serie: una caída de 2 puntos o más es alarma."] }; },
    lim: "Las categorías leve, moderado y grave aplican a trauma craneoencefálico. Sedación, alcohol e intubación alteran el puntaje.",
    refs: [["Teasdale G. Lancet 1974;2:81", "https://pubmed.ncbi.nlm.nih.gov/4136544/"]] },

  { id: "qsofa", n: "qSOFA", sub: "Riesgo de mal desenlace con infección", sis: ["sepsis"], tags: "sepsis infeccion",
    campos: ["fr", "tas"],
    items: [sn("fr", "FR de 22 o más", 1, p => si(p.fr, p.fr >= 22)), sn("men", "Alteración del estado mental", 1), sn("tas", "TAS de 100 o menos", 1, p => si(p.tas, p.tas <= 100))],
    calc: v => { const n = suma(v.s); return { valor: n, unidad: "/3", ...(n >= 2
      ? { nivel: "alto", titulo: "Mayor riesgo de mal desenlace", conducta: ["Busca disfunción de órganos y mide lactato.", "Si la sepsis es probable, no demores el antibiótico."] }
      : { nivel: "medio", titulo: "No descarta sepsis", conducta: ["Si sospechas infección, complementa con NEWS, NEWS2, MEWS o SIRS."] }) }; },
    lim: "La Surviving Sepsis Campaign 2026 recomienda NEWS, NEWS2, MEWS o SIRS en lugar de qSOFA como herramienta única de tamizaje.",
    refs: [["Singer M. Sepsis-3. JAMA 2016;315:801", "https://pubmed.ncbi.nlm.nih.gov/26903338/"], SSC26] },

  { id: "alvarado", n: "Alvarado", sub: "Sospecha de apendicitis aguda", sis: ["qx"], tags: "apendicitis abdomen dolor mantrels",
    campos: [],
    items: [sn("m", "Dolor que migra a fosa iliaca derecha", 1), sn("a", "Anorexia", 1), sn("n", "Náuseas o vómito", 1), sn("d", "Dolor a la palpación en fosa iliaca derecha", 2), sn("r", "Rebote", 1), sn("t", "Temperatura de 37,3 °C o más", 1), sn("l", "Leucocitos por encima de 10.000", 2), sn("s", "Desviación a la izquierda", 1)],
    calc: v => { const n = suma(v.s); return { valor: n, unidad: "/10", ...(n <= 4
      ? { nivel: "ok", titulo: "Apendicitis poco probable", conducta: ["Busca otros diagnósticos y da signos de alarma si hay alta."] }
      : n <= 6 ? { nivel: "medio", titulo: "Apendicitis posible", conducta: ["Imagen diagnóstica u observación con reevaluación."] }
      : { nivel: "alto", titulo: "Apendicitis probable", conducta: ["Consulta a cirugía; imagen según el caso y el protocolo."] }) }; },
    lim: "Menos fiable en mujeres en edad fértil, adultos mayores e inmunosuprimidos. Pide prueba de embarazo cuando corresponda.",
    refs: [["Alvarado A. Ann Emerg Med 1986;15:557", "https://pubmed.ncbi.nlm.nih.gov/3963537/"]] },

  { id: "crcl", n: "Depuración de creatinina", sub: "Cockcroft-Gault, para ajustar dosis", sis: ["renal"], tags: "cockcroft gault funcion renal tfg erc",
    campos: ["edad", "sexo", "peso", "creat"], items: [],
    calc: v => { const { edad, peso, creat, sexo } = v.p, c = (140 - edad) * peso / (72 * creat) * (sexo === "F" ? 0.85 : 1);
      return { valor: r(c, 0), unidad: "mL/min", nivel: c < 30 ? "alto" : c < 60 ? "medio" : "ok", titulo: c < 30 ? "Reducción grave" : c < 60 ? "Reducción moderada" : "Sin reducción importante",
        conducta: ["Revisa el ajuste renal en la ficha de cada medicamento."] }; },
    lim: "No sirve si la creatinina está cambiando (lesión renal aguda). Usa el peso real: en obesidad sobrestima.",
    refs: [["Cockcroft DW. Nephron 1976;16:31", "https://pubmed.ncbi.nlm.nih.gov/1244564/"]] },

  { id: "gap", n: "Anión gap", sub: "Corregido por albúmina", sis: ["renal", "tox"], tags: "acidosis metabolica brecha anionica cetoacidosis",
    campos: ["na", "cl", "hco3", "alb"], items: [],
    calc: v => { const { na, cl, hco3, alb } = v.p, g = na - cl - hco3, c = g + 2.5 * (4 - alb);
      return { valor: r(c), unidad: "mEq/L corregido", nivel: c > 12 ? "alto" : "ok", titulo: c > 12 ? "Anión gap elevado" : "Anión gap no elevado", filas: [["Sin corregir", r(g) + " mEq/L", "Na − (Cl + HCO₃)"]],
        conducta: c > 12 ? ["Busca lactato, cetonas, uremia y tóxicos (metanol, etilenglicol, salicilatos)."] : ["Si hay acidosis metabólica, piensa en pérdidas digestivas o acidosis tubular renal."] }; },
    lim: "Corte de 12 sin potasio; el normal depende del laboratorio. Se asume albúmina normal de 4 g/dL.",
    refs: [["Figge J. Crit Care Med 1998;26:1807", "https://doi.org/10.1097/00003246-199811000-00019"]] },

  { id: "rsi", n: "Secuencia rápida de intubación", sub: "Dosis de inductor y relajante por peso", sis: ["via", "anest"], tags: "sir isr rsi iot intubacion etomidato ketamina propofol rocuronio succinilcolina dosis", tipo: "dosis",
    campos: ["sexo", "peso", "talla"], items: [], conc: RSI,
    calc: v => { const ideal = pesoIdeal(v.p);
      return { valor: r(ideal), unidad: "kg de peso ideal", nivel: "info", titulo: `Peso real: ${String(r(v.p.peso)).replace(".", ",")} kg`,
        filas: RSI.map(d => { const w = d.peso === "ideal" ? ideal : v.p.peso, a = d.min * w, b = d.max * w, c = v.x[d.id];
          const rango = (x, y, k) => x === y ? `${r(x, k)}` : `${r(x, k)} a ${r(y, k)}`;
          return [d.n, rango(a, b, 0) + " mg", `${d.grupo}. ${rango(d.min, d.max, 1)} mg/kg de peso ${d.peso}. ` + (!v.x.ok ? "Confirma las concentraciones para ver mL." : c ? `${rango(a / c, b / c, 1)} mL a ${c} mg/mL.` : "Falta la concentración para ver mL.")]; }),
        conducta: ["Con hipotensión o índice de choque de 0,9 o más: reanima antes, prefiere etomidato; ketamina como alternativa. Reduce la dosis del inductor.", "No uses succinilcolina con hiperkalemia, quemadura o aplastamiento no reciente, denervación, miopatía o antecedente de hipertermia maligna."] }; },
    lim: "Dosis habituales de urgencias que debes contrastar con tu fuente. El peso para dosificar en obesidad está en discusión. La concentración cambia según la ampolla: verifícala siempre.",
    refs: [RSI23, ["Ketamina o etomidato. N Engl J Med 2026;394:1608", "https://doi.org/10.1056/NEJMoa2511420"]] },

  { id: "infusion", n: "Infusiones", sub: "De dosis a mL/h para vasoactivos", sis: ["sepsis", "cardio"], tags: "norepinefrina noradrenalina vasopresor adrenalina dobutamina goteo bomba dosis", tipo: "infusion",
    campos: ["peso"], items: [],
    calc: v => { const d = INFUSIONES[v.x.droga], { dosis, masa, vol } = v.x, ml = mlHora(d, dosis, v.p.peso, masa, vol), fuera = dosis < d.min || dosis > d.max;
      return { valor: r(ml, 1), unidad: "mL/h", nivel: fuera ? "alto" : "info", titulo: fuera ? `Fuera del rango habitual (${d.min} a ${d.max} ${d.u})` : `${d.n} a ${dosis} ${d.u}`,
        filas: [["Concentración", r(masa / vol * (d.m === "mg" ? 1000 : 1), 2) + (d.m === "mg" ? " mcg/mL" : " U/mL"), `${masa} ${d.m} en ${vol} mL totales`]],
        conducta: [...(fuera ? ["Revisa la dosis y la unidad antes de programar la bomba."] : []), "Doble chequeo de mezcla, peso y bomba con otra persona."] }; },
    lim: "Escribe la mezcla exacta de tu servicio y el volumen final. Norepinefrina: confirma si la ampolla expresa base o bitartrato. Rangos habituales por contrastar con tu fuente.",
    refs: [["Rangos pendientes de tu fuente", ""]] },

  { id: "qtc", n: "QTc", sub: "Bazett, Fridericia, Framingham y Hodges", sis: ["cardio", "tox"], tags: "qt largo prolongado torsades torsade de pointes ecg electrocardiograma",
    campos: ["fc", "sexo"], items: [],
    extra: [{ id: "qt", n: "QT medido", u: "ms", min: 200, max: 900 }, { id: "basal", n: "QTc previo, opcional", u: "ms", min: 200, max: 900, opc: true }],
    calc: v => { const { fc, sexo } = v.p, { qt, basal } = v.x, rr = 60 / fc, f = { Bazett: qt / Math.sqrt(rr), Fridericia: qt / Math.cbrt(rr), Framingham: qt + 154 * (1 - rr), Hodges: qt + 1.75 * (fc - 60) };
      const usa = fc >= 60 && fc < 90 ? "Bazett" : "Fridericia", q = f[usa], sube = basal === undefined ? 0 : q - basal, lim = sexo === "M" ? 450 : 460;
      return { valor: r(q, 0), unidad: "ms por " + usa, nivel: q > 500 || sube > 60 ? "alto" : q > lim ? "medio" : "ok",
        titulo: q > 500 ? "Más de 500 ms: riesgo alto de torsades" : sube > 60 ? "Aumento mayor de 60 ms: riesgo alto de torsades" : q > lim ? `QTc prolongado (más de ${lim} ms)` : "QTc no prolongado",
        filas: [["QT y FC", `${qt} ms, ${fc} lpm`, "Medidos"], ...Object.entries(f).map(([n, x]) => [n, r(x, 0) + " ms", { Bazett: "QT / √RR. Sobrecorrige con FC alta y subcorrige con FC baja", Fridericia: "QT / ∛RR", Framingham: "QT + 154 × (1 − RR)", Hodges: "QT + 1,75 × (FC − 60)" }[n]]),
          ...(basal === undefined ? [] : [["Cambio frente al previo", `${sube > 0 ? "+" : ""}${r(sube, 0)} ms`, "Compara valores calculados con la misma fórmula"]])],
        conducta: q > 500 || sube > 60 ? ["Suspende los fármacos que alargan el QT.", "Mide y corrige potasio, magnesio y calcio.", "Monitoriza y repite el ECG."] : q > lim ? ["Revisa fármacos y electrolitos, y repite el ECG."] : ["Un QTc normal no elimina el riesgo si vas a agregar fármacos que alargan el QT."] }; },
    lim: "Mide el QT del inicio del QRS al final de la T. En FA promedia varios latidos. Con bloqueo de rama o ritmo estimulado, el QTc sobrestima la repolarización. Se usa Bazett con FC de 60 a 89 y Fridericia fuera de ese rango.",
    refs: [["Tu página: Torsades de pointes", "https://claude.ai/artifact/1QqBpSCzDubbysT6iQmRy3"], ["StatPearls: QT largo y fórmulas", "https://www.ncbi.nlm.nih.gov/books/NBK534864/"], ["ACEP: qué fórmula de QTc usar", "https://acep.org/toxicology/newsroom/feb2021/qtc-so-many-formulae-but-which-one-to-use"]] },

  { id: "magnesio", n: "Sulfato de magnesio en torsades", sub: "Bolo, infusión y magnesio sérico", sis: ["cardio", "tox"], tags: "torsade de pointes torsades qt largo mgso4 dosis goteo", tipo: "dosis",
    campos: [], items: [],
    extra: [{ id: "amp", n: "Concentración de la ampolla, opcional", u: "%", min: 1, max: 60, opc: true }, { id: "inf", n: "Infusión, opcional", u: "g/h", min: 0.1, max: 10, opc: true },
      { id: "g", n: "Gramos en la mezcla, opcional", u: "g", min: 0.5, max: 100, opc: true }, { id: "ml", n: "Volumen total de la mezcla, opcional", u: "mL", min: 10, max: 2000, opc: true },
      { id: "mg", n: "Magnesio sérico, opcional", min: 0.1, max: 20, opc: true }, { id: "um", n: "Unidad del magnesio sérico", ops: ["mg/dL", "mmol/L"], opc: true }],
    calc: v => { const { amp, inf, g, ml, mg, um } = v.x; if (mg !== undefined && !um) return { error: "Elige la unidad del magnesio sérico: mg/dL o mmol/L." };
      const m = mg === undefined ? undefined : um === "mg/dL" ? mg / 2.43 : mg, parar = m >= 3, fuera = inf < 1 || inf > 4;
      return { valor: parar ? "Suspender" : "2 g", unidad: parar ? "" : "IV", nivel: parar || fuera ? "alto" : "info",
        titulo: m >= 3.5 ? "Magnesio en rango tóxico" : parar ? "Magnesio cerca del tope: suspende la infusión" : fuera ? "Infusión fuera del rango de 1 a 4 g/h" : "Bolo aunque el magnesio sérico sea normal",
        filas: [...(parar ? [] : [["Bolo", amp ? `2 g (${r(200 / amp)} mL al ${amp} %)` : "2 g", "Estable: en unos 10 min. Si se deteriora: en 1 a 2 min"], ["Repetir", "2 g", "A los 5 a 15 min si recurre"]]),
          ...(inf && !parar ? [["Infusión", g && ml ? `${r(inf / (g / ml))} mL/h` : `${inf} g/h`, `${inf} g/h = ${r(inf * 1000 / 60, 0)} mg/min` + (g && ml ? `. Mezcla: ${g} g en ${ml} mL totales` : ". Agrega la mezcla para ver mL/h")]] : parar ? [] : [["Infusión", "1 a 4 g/h", "Si recurre"]]),
          ...(m === undefined ? [] : [["Magnesio sérico", `${r(m)} mmol/L (${r(m * 2.43)} mg/dL)`, m >= 3.5 ? "Tóxico" : m >= 3 ? "Suspende la infusión" : m > 2 ? "En meta para torsades recurrente" : m < 0.7 ? "Bajo: repón" : "Normal. En torsades recurrente la meta es más de 2 mmol/L"]])],
        conducta: parar ? ["Vigila reflejos, respiración, presión y ECG."] : ["La inyección rápida puede causar hipotensión.", "Con falla renal hay riesgo de acumulación: evita o reduce la infusión y vigila niveles.", "Lleva el potasio a 4,5 a 5 mmol/L y suspende los fármacos que alargan el QT.", "Vigila reflejos, respiración, presión y magnesio sérico."] }; },
    lim: "Solo para torsades de pointes, no para eclampsia ni asma. Inestable o sin pulso: primero descarga no sincronizada. El beneficio del magnesio no está bien establecido en ensayos. Falta contrastar las dosis con el texto de la guía AHA 2025.",
    refs: [["Tu página: Torsades de pointes", "https://claude.ai/artifact/1QqBpSCzDubbysT6iQmRy3"], ["Manejo de torsades. Trends Cardiovasc Med 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7429078/table/tbl0005"], ["StatPearls: torsades de pointes", "https://www.ncbi.nlm.nih.gov/books/NBK459388/"]] },

  { id: "algtdp", n: "Algoritmo: torsades de pointes", sub: "TV polimórfica con QT largo, paso a paso", sis: ["cardio", "tox"], tags: "torsade qt largo magnesio taquicardia ventricular polimorfica isoproterenol marcapasos", tipo: "algoritmo", campos: [], items: [],
    nodos: {
      ini: ["¿Cómo está el paciente?", "Monitor, parches de desfibrilación puestos y acceso IV. Pide ECG, potasio, magnesio y calcio.", [["Sin pulso", "paro"], ["Con pulso, inestable", "inest"], ["Estable, con tandas", "est"], ["El QT de base es normal", "duda"]]],
      paro: ["RCP y desfibrilación", "Descarga no sincronizada y soporte vital avanzado. Considera magnesio 2 g IV si había QT largo.", [["Seguir: causas", "causas"]], "alto"],
      inest: ["Descarga no sincronizada", "Si es sostenida, desfibrila de inmediato. Luego magnesio 2 g IV en 1 a 2 min.", [["Recurre o persiste", "rec"], ["Se resolvió", "causas"]], "alto"],
      est: ["Sulfato de magnesio 2 g IV en unos 10 min", "En 1 a 2 min si se deteriora. Potasio entre 4,5 y 5 mmol/L y suspende los fármacos culpables.", [["Recurre o persiste", "rec"], ["Se resolvió", "causas"]], "medio"],
      rec: ["Sube la frecuencia cardíaca", "Marcapasos de sobreestimulación a 90 a 110/min. Como puente, isoproterenol 1 a 4 mcg/min hasta FC cercana a 100; no lo uses con QT largo congénito ni isquemia. Repite magnesio 2 g a los 5 a 15 min o inicia 1 a 4 g/h.", [["Seguir: causas", "causas"]], "alto"],
      causas: ["Quita la causa y vigila", "Suspende fármacos que alargan el QT y corrige potasio, magnesio, calcio, bradicardia e hipoxia. Evita amiodarona, procainamida y sotalol. Telemetría; con 3 o más episodios en 24 h, UCI y electrofisiología.", [], "ok"],
      duda: ["Con QT normal no es torsades", "Piensa en isquemia, Brugada o TV catecolaminérgica y trata esa causa. Si está inestable o sin pulso, desfibrila igual.", [], "medio"] },
    lim: "Tomado de tu página de torsades. No pude contrastarlo con el texto completo de la guía AHA 2025.",
    refs: [["Tu página: Torsades de pointes", "https://claude.ai/artifact/1QqBpSCzDubbysT6iQmRy3"], ["Manejo de torsades. Trends Cardiovasc Med 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7429078/table/tbl0005"], ["AHA/ACCF 2010: prevención de torsades en el hospital", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3057430/"]] },

  { id: "algtep", n: "Algoritmo: sospecha de TEP", sub: "Paso a paso hasta decidir imagen", sis: ["cardio", "resp"], tags: "tromboembolismo embolia decision dimero", tipo: "algoritmo", campos: [], items: [],
    nodos: {
      ini: ["¿Está inestable?", "Hipotensión persistente, choque o paro.", [["Sí", "inest"], ["No", "prob"]]],
      prob: ["¿Qué probabilidad clínica de TEP le das?", "Usa tu juicio o Wells.", [["Baja, menos de 15 %", "perc"], ["Intermedia, 15 a 50 %", "dd"], ["Alta, más de 50 %", "img"]]],
      perc: ["¿Cumple algún criterio PERC?", "Los 8 deben ser negativos para descartar.", [["Ninguno", "fin0"], ["Uno o más", "dd"]]],
      dd: ["¿Cómo está el dímero D?", "Límite 500 µg/L (FEU). Desde los 50 años: edad × 10.", [["Por debajo del límite", "fin1"], ["En el límite o por encima", "img"]]],
      img: ["Pide angioTC pulmonar", "Si está contraindicada, considera gammagrafía V/Q. Con probabilidad alta y bajo riesgo de sangrado, valora anticoagular mientras llega la imagen.", [], "medio"],
      inest: ["Reanima y busca TEP de alto riesgo", "Ecografía a la cabecera y angioTC si puede trasladarse. Activa el equipo de TEP y valora reperfusión.", [], "alto"],
      fin0: ["TEP descartada sin más pruebas", "Busca otra causa de los síntomas.", [], "ok"],
      fin1: ["TEP descartada sin imagen", "Busca otra causa de los síntomas.", [], "ok"] },
    lim: "No aplica en embarazo. El dímero D ajustado por edad y el corte del 50 % vienen de los resúmenes de la guía AHA/ACC 2026. El paso PERC viene del estudio original: falta confirmarlo en el texto completo de la guía.",
    refs: [PE26, ["Kline JA. J Thromb Haemost 2008;6:772", "https://pubmed.ncbi.nlm.nih.gov/18318689/"]] },
];

const PLANTILLAS = [{ id: "sutura", sis: "trauma", lib: "", t: "Sutura en sala de reanimación", c: `.::: NOTA SUTURA SALA DE REANIMACIÓN :::.

En sala de reanimación, con previa asepsia y antisepsia se infiltran bordes de la herida con lidocaína SIN epinefrina al 2%, luego con Prolene 3-0 se realizan puntos simples separados # 4, se verifica hemostasia, se culmina procedimiento sin complicaciones. Se indican cuidados básicos de herida, se dan recomendaciones y signos de alarma. Paciente refiere entender y aceptar.` }];

/* Lee un número con coma o punto; undefined si está vacío, null si está fuera de rango. */
const leer = (txt, min, max) => {
  const t = String(txt ?? "").trim().replace(",", ".");
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};
/* Une respuestas y datos. sel = {item: índice}. Nunca calcula con datos faltantes. */
const evaluar = (c, sel, crudo, x) => {
  const p = { sexo: crudo.sexo || undefined }, falta = [], error = [];
  for (const k in CAMPOS) { const [n, u, a, b] = CAMPOS[k], v = leer(crudo[k], a, b);
    if (v === null) { if (c.campos.includes(k)) error.push(`${n}: escribe un valor entre ${a} y ${b}${u ? " " + u : ""}.`); } else p[k] = v; }
  for (const k in LISTAS) p[k] = crudo[k] || LISTAS[k][2] || undefined;
  const s = {}, idx = {}, auto = {};
  for (const i of c.items) { let k = sel[i.id]; if (k === undefined && i.auto) { k = i.auto(p); if (Number.isNaN(k)) k = undefined; auto[i.id] = k !== undefined; }
    if (k === undefined) falta.push(i.txt); else { idx[i.id] = k; s[i.id] = i.ops[k][0]; } }
  for (const k of c.items.length ? c.req ?? [] : c.campos.filter(k => !c.opc?.includes(k))) if (p[k] === undefined) {
    if (c.id === "infusion" && INFUSIONES[x.droga ?? 0].u !== "mcg/kg/min") continue;
    falta.push(k === "sexo" ? "Sexo" : (CAMPOS[k] ?? LISTAS[k])[0]); }
  if (c.id === "infusion") for (const [k, n] of [["dosis", "Dosis"], ["masa", "Cantidad de fármaco"], ["vol", "Volumen total"]]) if (!(x[k] > 0)) falta.push(n);
  if (c.extra) { const y = {};
    for (const e of c.extra) { const v = e.ops ? x[e.id] || undefined : leer(x[e.id], e.min, e.max);
      if (v === null) error.push(`${e.n.replace(", opcional", "")}: escribe un valor entre ${e.min} y ${e.max}${e.u ? " " + e.u : ""}.`); else if (v === undefined && !e.opc) falta.push(e.n); else y[e.id] = v; }
    x = y; }
  const res = error.length || falta.length ? null : c.calc({ p, s, x });
  if (res?.error) return { idx, auto, falta, error: [res.error], res: null };
  return { idx, auto, falta, error, res };
};
if (typeof module !== "undefined") module.exports = { CALCS, SISTEMAS, CAMPOS, LISTAS, INFUSIONES, evaluar, mlHora, pesoIdeal, RSI };
