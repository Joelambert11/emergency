/* Pestaña Vademécum.
   GOTEOS: infusiones con bomba. u = unidad de la dosis, m = unidad de la mezcla, masa/vol = mezcla de partida (concentración estándar ASHP), pasos = dosis de la tabla rápida.
   Cada goteo entra a CALCS (tipo "goteo") para tener buscador, favoritos y anotaciones.
   ANTIDOTOS: { id, g: grupo, n, a: antídoto, tags, d: (kg, inr) => [[nombre, valor, detalle]], notas, refs }. */
const Farmacos = (D => {
const pm = n => `https://pubmed.ncbi.nlm.nih.gov/${n}/`, r = (x, d = 1) => Number(x.toFixed(d));
const sig = x => Number(x.toPrecision(3)); // tres cifras: sirve igual para 0,0214 y para 312
const ASHP = ["ASHP Standardize 4 Safety: infusiones continuas en adultos, diciembre de 2026", "https://www.ashp.org/-/media/assets/pharmacy-practice/s4s/docs/Adult-Infusion-Standards.pdf"];
const FDA = n => [`Etiqueta FDA: ${n}`, "https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=" + encodeURIComponent(n)];
const PADIS = ["Guía SCCM de analgesia y sedación. Crit Care Med 2018;46:e825", pm(30113379)], AHAT = ["Guía AHA de intoxicaciones. Circulation 2023;148:e149", pm(37721023)];

/* Masa por hora, en la unidad de la mezcla, para una dosis de 1. */
const FACTOR = { mcg: { mcg: 1, mg: 1e-3 }, mg: { mg: 1, mcg: 1e3 }, U: { U: 1 } };
const factor = (d, kg) => { const [q, a, b] = d.u.split("/"), t = b ?? a; return FACTOR[q][d.m] * (b ? kg : 1) * (t === "min" ? 60 : 1); };
const porKg = d => d.u.includes("/kg/");
const aMl = (d, dosis, kg, masa, vol) => dosis * factor(d, kg) / (masa / vol);
const aDosis = (d, ml, kg, masa, vol) => ml * (masa / vol) / factor(d, kg);

const VASO = "Vasoactivos", PRES = "Presión y ritmo", SEDA = "Sedación y analgesia", OTRO = "Metabólicos y otros";
const GOTEOS = [
  { id: "norepinefrina", g: VASO, n: "Norepinefrina", t: "noradrenalina vasopresor choque sepsis", u: "mcg/kg/min", m: "mg", min: 0.02, max: 1, masa: 4, vol: 250, pasos: [0.05, 0.1, 0.2, 0.3, 0.5], sis: ["sepsis", "cardio"],
    c: ["Vasopresor de primera línea en choque séptico."], l: "La etiqueta dosifica sin peso (8 a 12 mcg/min al inicio y 2 a 4 de mantenimiento); ASHP recomienda usar el peso. El tope de 1 es práctica habitual. Confirma si la ampolla expresa base o bitartrato.", f: "norepinephrine bitartrate injection" },
  { id: "vasopresina", g: VASO, n: "Vasopresina", t: "vasopresor choque sepsis", u: "U/min", m: "U", min: 0.01, max: 0.04, masa: 20, vol: 100, pasos: [0.01, 0.02, 0.03, 0.04], sis: ["sepsis", "cardio"],
    c: ["En choque séptico suele ir fija a 0.03 U/min, sumada a la norepinefrina."], l: "La etiqueta acepta hasta 0.07 U/min en choque séptico y 0.1 después de cirugía cardíaca; aquí se avisa desde 0.04.", f: "vasopressin injection" },
  { id: "epinefrina", g: VASO, n: "Epinefrina", t: "adrenalina vasopresor inotropico choque anafilaxia", u: "mcg/kg/min", m: "mg", min: 0.01, max: 2, masa: 5, vol: 250, pasos: [0.05, 0.1, 0.2, 0.5, 1], sis: ["sepsis", "cardio"],
    c: ["Puede subir el lactato y la glucosa sin que haya empeorado la perfusión."], l: "La etiqueta indica 0.05 a 2 mcg/kg/min en choque séptico. Las dosis menores, como inotrópico, son práctica habitual.", f: "epinephrine injection septic shock" },
  { id: "fenilefrina", g: VASO, n: "Fenilefrina", t: "vasopresor", u: "mcg/kg/min", m: "mg", min: 0.5, max: 6, masa: 20, vol: 250, pasos: [0.5, 1, 2, 4], sis: ["sepsis", "cardio"],
    c: ["Puede causar bradicardia refleja y bajar el gasto cardíaco."], l: "Rango de la etiqueta para choque vasodilatador. En anestesia usa 0.5 a 1.4.", f: "phenylephrine hydrochloride injection" },
  { id: "dobutamina", g: VASO, n: "Dobutamina", t: "inotropico choque cardiogenico", u: "mcg/kg/min", m: "mg", min: 0.5, max: 20, masa: 500, vol: 250, pasos: [2.5, 5, 7.5, 10, 15, 20], sis: ["cardio", "sepsis"],
    c: ["Puede bajar la presión y causar arritmias: empieza bajo y titula."], l: "Inicio de 0.5 a 1 y rango usual de 2 a 20 mcg/kg/min según la etiqueta.", f: "dobutamine injection" },
  { id: "dopamina", g: VASO, n: "Dopamina", t: "vasopresor inotropico bradicardia", u: "mcg/kg/min", m: "mg", min: 2, max: 20, masa: 400, vol: 250, pasos: [2.5, 5, 10, 15, 20], sis: ["cardio", "sepsis"],
    c: ["Causa más arritmias que la norepinefrina."], l: "La etiqueta permite hasta 50 mcg/kg/min, pero la mayoría responde con menos de 20.", f: "dopamine hydrochloride injection" },
  { id: "milrinona", g: VASO, n: "Milrinona", t: "inotropico choque cardiogenico falla cardiaca", u: "mcg/kg/min", m: "mg", min: 0.375, max: 0.75, masa: 20, vol: 100, pasos: [0.375, 0.5, 0.75], sis: ["cardio"],
    c: ["Con falla renal reduce la dosis: 0.43 con depuración de 50, 0.33 con 30 y 0.23 con 10 mL/min.", "La carga de 50 mcg/kg en 10 minutos puede causar hipotensión."], l: "Rango y ajuste renal de la etiqueta.", f: "milrinone lactate injection" },
  { id: "azulmetileno", g: VASO, n: "Azul de metileno", t: "vasoplejia choque septico refractario metahemoglobinemia methylene blue", u: "mg/kg/h", m: "mg", min: 0.2, max: 0.3, masa: 100, vol: 500, pasos: [0.2, 0.25, 0.3], sis: ["sepsis", "cardio"], propia: true,
    c: ["Choque séptico: 100 mg en 6 horas, una vez al día por hasta 3 días. Otro esquema en estudio: carga de 2 mg/kg y luego 0.25 mg/kg/h por hasta 48 horas.", "Metahemoglobinemia: no es infusión. Da 1 mg/kg IV en 5 a 30 minutos y repite a la hora si sigue por encima de 30 % o con síntomas. Con falla renal moderada o grave, una sola dosis.", "Contraindicado con deficiencia de G6PD. Evítalo con ISRS, IRSN, IMAO y opioides: riesgo de síndrome serotoninérgico.", "Falsea la oximetría de pulso: usa gases con cooximetría. Tiñe la orina y la piel de azul.", "Dilúyelo en dextrosa al 5 %: el cloruro reduce su solubilidad."], l: "En choque es uso fuera de etiqueta, como apoyo a la norepinefrina: en ensayos pequeños acortó el tiempo de vasopresor, y falta un ensayo grande sobre mortalidad. La mezcla de partida reproduce los 100 mg en 6 horas del ensayo; ASHP no publica una estándar.", f: "methylene blue injection", x: ["Ibarra-Estrada. Crit Care 2023;27:110", pm(36915146)], y: ["Protocolo EMPRESS. Scand J Trauma Resusc Emerg Med 2026;34:44", pm(41580807)] },
  { id: "nitroglicerina", g: PRES, n: "Nitroglicerina", t: "vasodilatador edema pulmonar angina hipertension", u: "mcg/min", m: "mg", min: 5, max: 200, masa: 50, vol: 250, pasos: [5, 10, 20, 50, 100, 200], sis: ["cardio"],
    c: ["Evítala si tomó sildenafil o similares, o con infarto del ventrículo derecho.", "Sube 5 mcg/min cada 3 a 5 minutos; desde 20 puedes subir de 10 en 10."], l: "El inicio de 5 mcg/min es para equipo que no absorbe el fármaco; con PVC llega menos dosis. El tope de 200 es práctica habitual: la etiqueta no fija uno.", f: "nitroglycerin in dextrose injection" },
  { id: "nitroprusiato", g: PRES, n: "Nitroprusiato", t: "vasodilatador hipertension emergencia", u: "mcg/kg/min", m: "mg", min: 0.3, max: 10, masa: 50, vol: 250, pasos: [0.3, 0.5, 1, 2, 3], sis: ["cardio"],
    c: ["Riesgo de intoxicación por cianuro: no pases de 10 minutos con la dosis máxima.", "Protege la mezcla de la luz."], l: "Rango de la etiqueta. La dosis promedio efectiva es de unos 3 mcg/kg/min.", f: "sodium nitroprusside injection" },
  { id: "labetalol", g: PRES, n: "Labetalol", t: "hipertension emergencia acv diseccion preeclampsia", u: "mg/min", m: "mg", min: 0.5, max: 8, masa: 200, vol: 200, pasos: [0.5, 1, 2, 4, 6, 8], sis: ["cardio", "neuro"],
    c: ["Evítalo con asma, bloqueo AV, bradicardia o falla cardíaca descompensada.", "Vigila el total acumulado: la etiqueta describe hasta 300 mg."], l: "La etiqueta infunde a 2 mg/min; los protocolos de ACV de la AHA/ASA usan 2 a 8 mg/min. Las fuentes no coinciden en el tope.", f: "labetalol hydrochloride injection" },
  { id: "nicardipino", g: PRES, n: "Nicardipino", t: "hipertension emergencia acv calcioantagonista", u: "mg/h", m: "mg", min: 5, max: 15, masa: 25, vol: 250, pasos: [5, 7.5, 10, 12.5, 15], sis: ["cardio", "neuro"],
    c: ["Inicia en 5 mg/h y sube 2.5 mg/h cada 5 a 15 minutos, hasta 15.", "Al lograr la meta, baja a 3 mg/h y ajusta."], l: "Rango de la etiqueta. Contraindicado con estenosis aórtica avanzada.", f: "nicardipine hydrochloride injection" },
  { id: "esmolol", g: PRES, n: "Esmolol", t: "betabloqueador taquicardia diseccion hipertension", u: "mcg/kg/min", m: "mg", min: 50, max: 300, masa: 2500, vol: 250, pasos: [50, 100, 150, 200, 300], sis: ["cardio"],
    c: ["Carga opcional: 500 mcg/kg en 1 minuto."], l: "La etiqueta fija el máximo en 200 para taquicardia y 300 para hipertensión.", f: "esmolol hydrochloride injection" },
  { id: "diltiazem", g: PRES, n: "Diltiazem", t: "fibrilacion auricular control frecuencia calcioantagonista", u: "mg/h", m: "mg", min: 5, max: 15, masa: 125, vol: 125, pasos: [5, 10, 15], sis: ["cardio"],
    c: ["Evítalo con fracción de eyección reducida, hipotensión o preexcitación."], l: "Rango de la etiqueta. No se estudió por más de 24 horas ni por encima de 15 mg/h.", f: "diltiazem hydrochloride injection" },
  { id: "amiodarona", g: PRES, n: "Amiodarona", t: "arritmia fibrilacion taquicardia ventricular", u: "mg/min", m: "mg", min: 0.5, max: 1, masa: 450, vol: 250, pasos: [0.5, 1], sis: ["cardio"],
    c: ["Carga con pulso: 150 mg en 10 minutos. Luego 1 mg/min por 6 horas y 0.5 mg/min por 18 horas.", "Alarga el QT y puede causar hipotensión y flebitis: usa vena central si dura."], l: "Esquema de la etiqueta. En paro la dosis es otra.", f: "amiodarone hydrochloride injection" },
  { id: "propofol", g: SEDA, n: "Propofol", t: "sedacion ventilacion intubado", u: "mcg/kg/min", m: "mg", min: 5, max: 50, masa: 1000, vol: 100, pasos: [5, 10, 20, 30, 50], sis: ["via", "anest"],
    c: ["Baja la presión: vigila con choque.", "No superes 4 mg/kg/h (67 mcg/kg/min): riesgo de síndrome de infusión.", "Mide triglicéridos si dura; aporta 1.1 kcal/mL."], l: "Rango de la etiqueta para sedación en UCI; permite más si el beneficio supera el riesgo.", f: "propofol injectable emulsion" },
  { id: "dexmedetomidina", g: SEDA, n: "Dexmedetomidina", t: "sedacion precedex", u: "mcg/kg/h", m: "mcg", min: 0.2, max: 1.5, masa: 400, vol: 100, pasos: [0.2, 0.4, 0.7, 1, 1.5], sis: ["via", "anest"],
    c: ["Causa bradicardia e hipotensión. No sirve sola para sedación profunda ni con relajante."], l: "La etiqueta llega a 0.7 mcg/kg/h en UCI; hasta 1.5 se usó en estudios y es práctica habitual, no dosis de etiqueta.", f: "dexmedetomidine injection", p: true },
  { id: "midazolam", g: SEDA, n: "Midazolam", t: "sedacion benzodiacepina", u: "mg/kg/h", m: "mg", min: 0.02, max: 0.1, masa: 100, vol: 100, pasos: [0.02, 0.05, 0.1], sis: ["via", "anest"],
    c: ["La guía SCCM prefiere propofol o dexmedetomidina.", "Se acumula en mayores, obesidad y falla renal o hepática."], l: "Rango de la etiqueta. En estado epiléptico refractario se usan dosis mayores.", f: "midazolam injection", p: true },
  { id: "fentanilo", g: SEDA, n: "Fentanilo", t: "analgesia opioide sedacion fentanyl", u: "mcg/h", m: "mcg", min: 25, max: 200, masa: 1000, vol: 100, pasos: [25, 50, 100, 150, 200], sis: ["via", "anest"],
    c: ["Analgesia primero: luego agrega el sedante si hace falta."], l: "El rango es práctica habitual en paciente ventilado: la etiqueta no trae dosis de infusión para UCI.", f: "fentanyl citrate injection", p: true },
  { id: "ketamina", g: SEDA, n: "Ketamina", t: "analgesia sedacion broncoespasmo", u: "mg/kg/h", m: "mg", min: 0.05, max: 2, masa: 500, vol: 250, pasos: [0.1, 0.2, 0.5, 1, 2], sis: ["via", "anest"],
    c: ["Analgesia: dosis bajas, cerca de 0.1 mg/kg/h. Sedación: dosis mayores."], l: "La guía SCCM sugiere 1 a 2 mcg/kg/min (0.06 a 0.12 mg/kg/h) como coadyuvante analgésico. Por encima, el rango es práctica habitual.", f: "ketamine hydrochloride injection", p: true },
  { id: "insulina", g: OTRO, n: "Insulina regular", t: "cetoacidosis cad hiperglucemia hiperosmolar diabetes", u: "U/kg/h", m: "U", min: 0.02, max: 0.14, masa: 100, vol: 100, pasos: [0.05, 0.1, 0.14], sis: ["renal"],
    c: ["Cetoacidosis: 0.1 U/kg/h. No empieces con potasio menor de 3.5 mEq/L.", "Con glucosa menor de 250 mg/dL agrega dextrosa y baja la dosis."], l: "Dosis del consenso ADA de crisis hiperglucémicas. Para control glucémico en UCI sigue el protocolo de tu servicio.", f: "insulin regular human injection", x: ["Consenso ADA de crisis hiperglucémicas. Diabetes Care 2024;47:1257", "https://doi.org/10.2337/dci24-0032"] },
  { id: "insulinaalta", g: OTRO, n: "Insulina a dosis altas", t: "intoxicacion betabloqueador calcioantagonista euglucemia hiperinsulinemia", u: "U/kg/h", m: "U", min: 1, max: 10, masa: 1600, vol: 100, pasos: [1, 2, 5, 10], sis: ["tox"],
    c: ["Solo para intoxicación por betabloqueador o calcioantagonista. Bolo previo: 1 U/kg.", "Da dextrosa y mide glucosa y potasio con frecuencia."], l: "Dosis de la guía AHA 2023. La mezcla es 16 veces más concentrada que la habitual (16 U/mL): rotúlala.", f: "insulin regular human injection", x: AHAT },
  { id: "heparina", g: OTRO, n: "Heparina", t: "anticoagulacion tep tvp infarto sca", u: "U/kg/h", m: "U", min: 12, max: 18, masa: 25000, vol: 250, pasos: [12, 15, 18], sis: ["cardio", "resp"],
    c: ["TEP o TVP: 80 U/kg en bolo y 18 U/kg/h.", "Síndrome coronario: 60 U/kg en bolo (máximo 4000 U) y 12 U/kg/h (máximo 1000 U/h).", "Ajusta con anti-Xa o TTP y vigila plaquetas."], l: "Dosis de inicio habituales de las guías americanas. Los ajustes siguen el nomograma de tu servicio.", f: "heparin sodium in dextrose injection" },
  { id: "octreotido", g: OTRO, n: "Octreótido", t: "varices sangrado digestivo cirrosis sulfonilurea", u: "mcg/h", m: "mcg", min: 25, max: 50, masa: 500, vol: 100, pasos: [25, 50], sis: ["qx"],
    c: ["Sangrado variceal: 50 mcg en bolo y 50 mcg/h."], l: "Uso fuera de etiqueta, con dosis habitual en sangrado variceal.", f: "octreotide acetate injection" },
];
const conc = (d, masa, vol) => { const k = masa / vol; return d.m === "mg" && k < 1 ? `${sig(k * 1000)} mcg/mL` : `${sig(k)} ${d.m}/mL`; };
const calcGoteo = d => v => {
  const { dosis: a, ml: b, masa, vol } = v.x, kg = v.p.peso, deDosis = a !== undefined, dosis = deDosis ? a : aDosis(d, b, kg, masa, vol), ml = deDosis ? aMl(d, a, kg, masa, vol) : b;
  const alto = dosis > d.max * 1.0001, bajo = dosis < d.min * 0.9999, m1 = r(aMl(d, d.min, kg, masa, vol)), m2 = r(aMl(d, d.max, kg, masa, vol));
  return { valor: deDosis ? r(ml) : sig(dosis), unidad: deDosis ? "mL/h" : d.u, nivel: alto ? "alto" : bajo ? "medio" : "info",
    titulo: alto ? `Por encima del rango habitual (${d.min} a ${d.max} ${d.u})` : bajo ? `Por debajo del rango habitual (${d.min} a ${d.max} ${d.u})` : deDosis ? `${d.n} a ${sig(a)} ${d.u}` : `${d.n} a ${r(b)} mL/h`,
    filas: [["Mezcla", conc(d, masa, vol), `${masa} ${d.m} en ${vol} mL totales`], ["Rango habitual", `${m1} a ${m2} mL/h`, `${d.min} a ${d.max} ${d.u}`],
      ["Tabla rápida"], ...d.pasos.map(p => [`${p} ${d.u}`, `${r(aMl(d, p, kg, masa, vol))} mL/h`, ""])],
    conducta: [...(alto ? ["Revisa la dosis, la unidad y la mezcla antes de programar la bomba."] : []), ...d.c, "Doble chequeo de mezcla, peso y bomba con otra persona."] };
};
const NUEVAS = GOTEOS.map(d => ({ id: "g-" + d.id, n: d.n, sub: `Goteo en ${d.u}`, sis: d.sis, tags: `${d.t} goteo bomba infusion dosis mezcla dilucion farmacologia`, tipo: "goteo", goteo: d, items: [],
  campos: porKg(d) ? ["peso"] : [], grupos: [...(porKg(d) ? [["Paciente", ["peso"]]] : []), ["Escribe la dosis o la velocidad", ["dosis", "ml"]], ["Mezcla", ["masa", "vol"]]],
  extra: [{ id: "dosis", n: "Dosis", u: d.u, min: 1e-4, max: 1e5, opc: true }, { id: "ml", n: "Velocidad", u: "mL/h", min: 0.01, max: 2000, opc: true }, { id: "masa", n: d.n, u: d.m, min: 0.01, max: 1e6 }, { id: "vol", n: "Volumen total", u: "mL", min: 1, max: 5000 }],
  calc: calcGoteo(d), lim: d.l + (d.propia ? "" : " La mezcla de partida es una concentración estándar de ASHP: cámbiala si tu servicio usa otra."), refs: [...(d.propia ? [] : [ASHP]), FDA(d.f), ...(d.p ? [PADIS] : []), ...(d.x ? [d.x] : []), ...(d.y ? [d.y] : [])] }));
D.CALCS.push(...NUEVAS);

/* Furosemida: dosis, prueba de estrés e índice de respuesta (FRI). "med" la deja solo en el Vademécum, en ese grupo. */
const DIU = "Diuréticos", SI_NO = ["No", "Sí"], op = (id, n, u, min, max) => ({ id, n, u, min, max, opc: true });
const furosemida = ({ p, x }) => {
  const kg = p.peso, { lra, previa, dada, diur } = x, F = [], mg = f => (kg ? `${r(kg * f, 0)} mg` : `${f} mg/kg`), ml = f => (kg ? `${r(kg * f / 10)} mL de 10 mg/mL. ` : ""), fri = dada && diur !== undefined ? diur / dada : undefined, c = [];
  if (fri !== undefined) F.push(["Respuesta en 2 horas"], ["FRI", `${r(fri)} mL/mg`, `${diur} mL / ${dada} mg. Buena respuesta: más de 4`, fri <= 4], ["Diuresis en 2 horas", `${diur} mL`, "Buena respuesta: más de 200", diur <= 200]);
  F.push(["Dosis habitual, IV"], ["Edema", "20 a 40 mg", "2 a 4 mL de 10 mg/mL, en 1 a 2 minutos. Repite o sube 20 mg, no antes de 2 horas"], ["Edema agudo de pulmón", "40 mg", "4 mL en 1 a 2 minutos. Si no responde en 1 hora, 80 mg"], ["Si ya la toma en casa", "Igual o más", "Dosis IV igual o mayor que la oral de todo el día, en falla cardíaca"], ["Dosis altas o infusión", "Hasta 4 mg/min", "Más rápido aumenta el riesgo de sordera"]);
  F.push(["Prueba de estrés: una dosis IV"]); const fila = (a, b) => F.push([`${a ? "Con" : "Sin"} lesión renal aguda, ${b ? "con" : "sin"} furosemida en 7 días`, mg(a ? (b ? 1.5 : 1) : b ? 0.5 : 0.25), `${ml(a ? (b ? 1.5 : 1) : b ? 0.5 : 0.25)}${kg ? `${a ? (b ? 1.5 : 1) : b ? 0.5 : 0.25} mg/kg. ` : ""}${a ? "" : "Dosis baja propuesta en 2026, sin validar"}`]);
  for (const a of [true, false]) if (!lra || (lra === "Sí") === a) for (const b of [false, true]) if (!previa || (previa === "Sí") === b) fila(a, b);
  if (fri !== undefined) {
    const v = diur > 200, i = fri > 4; if (v !== i) c.push(`Los dos criterios no coinciden: cumple ${v ? "la diuresis de más de 200 mL, pero no el FRI" : "el FRI, pero no los 200 mL"}. El artículo acepta cualquiera de los dos.`);
    c.push(v || i ? "Responde al diurético. Eso no dice que tolere perder líquido: antes de seguir revisa perfusión, vasopresor estable, elevación pasiva de piernas negativa y signos de congestión." : "Una respuesta baja no prohíbe retirar líquido ni indica dar más. Revisa la causa, la perfusión y la función renal; valora sumar otro diurético, o ultrafiltración si la sobrecarga persiste.");
    if (lra === "Sí" && diur < 200) c.push("Con lesión renal aguda temprana y 1 a 1.5 mg/kg, menos de 200 mL en 2 horas predijo progresión a estadio 3 (sensibilidad 87 %, especificidad 84 %).");
    return { valor: r(fri), unidad: "mL/mg en 2 h", nivel: v || i ? "ok" : "medio", titulo: v || i ? "Buena respuesta diurética" : "Respuesta diurética insuficiente", filas: F, conducta: [...c, "Mide potasio, magnesio, sodio, bicarbonato y creatinina."] };
  }
  return { valor: "20 a 40", unidad: "mg IV", nivel: "info", titulo: "Dosis inicial habitual en edema", filas: F, conducta: ["Contraindicada con anuria. No la des con hipovolemia o hipoperfusión sin corregir.", "Para calcular el FRI escribe la dosis que diste y la diuresis de las 2 horas siguientes.", "Mide potasio, magnesio, sodio, bicarbonato y creatinina."] };
};
D.CALCS.push({ id: "furosemida", med: DIU, libre: true, n: "Furosemida", sub: "Dosis, prueba de estrés e índice de respuesta (FRI)", sis: ["renal", "cardio"], tags: "furosemide lasix diuretico asa edema pulmon falla cardiaca fri fst prueba de estres indice de respuesta desresucitacion drt diuresis", tipo: "dosis",
  campos: ["peso"], opc: ["peso"], items: [], grupos: [["Paciente", ["peso", "lra", "previa"]], ["Índice de respuesta (FRI)", ["dada", "diur"]]],
  extra: [{ id: "lra", n: "Lesión renal aguda", ops: SI_NO, opc: true }, { id: "previa", n: "Furosemida en los últimos 7 días", ops: SI_NO, opc: true }, op("dada", "Dosis dada", "mg", 1, 1000), op("diur", "Diuresis acumulada en 2 horas", "mL", 0, 6000)],
  calc: furosemida, como: "FRI = diuresis acumulada en 2 horas (mL) / dosis de furosemida (mg). Mide la diuresis cada hora, con sonda si hace falta.",
  lim: "El FRI mide la respuesta al diurético, no la tolerancia a la desresucitación. El corte de más de 4 mL/mg y las dosis de 0.25 y 0.5 mg/kg son una propuesta de una revisión de 2026: sus autores piden validarla antes de usarla en la práctica. El corte de 200 mL se estudió para predecir progresión de lesión renal aguda.",
  refs: [["Nasa. Prueba de estrés con furosemida y desresucitación. Ann Intensive Care 2026;16:100202", "https://doi.org/10.1016/j.aicoj.2026.100202"], ["Chawla. Prueba de estrés con furosemida. Crit Care 2013;17:R207", "https://doi.org/10.1186/cc13015"], ["Guía AHA/ACC/HFSA de falla cardíaca. Circulation 2022;145:e895", pm(35363499)], FDA("furosemide injection")] });

/* Reversión y antídotos */
const ACC = ["Consenso ACC de sangrado con anticoagulantes orales. J Am Coll Cardiol 2020;76:594", pm(32680646)], ICH = ["Guía AHA/ASA de hemorragia intracerebral. Stroke 2022;53:e282", pm(35579034)], NCS = ["Guía NCS/SCCM de reversión de antitrombóticos. Neurocrit Care 2016;24:6", pm(26714677)];
const QC = (n, u) => [`Centro de antídotos de Quebec: ${n}`, "https://www.ciusss-capitalenationale.gouv.qc.ca/en/antidotes/" + u], UM = (n, i) => [`Universidad de Maryland: ${n}`, "https://www.medschool.umaryland.edu/em/cme/umem-educational-pearls/?id=" + i];
const ANDEX = ["FDA: retiro de andexanet alfa, diciembre de 2025", "https://www.fda.gov/vaccines-blood-biologics/safety-availability-biologics/update-safety-andexxa"];
/* Dosis por peso con tope; sin peso muestra la dosis por kilo. */
const kilo = (kg, a, b, u, tope = Infinity) => { const f = x => { const y = Math.min(x * kg, tope); return r(y, y < 100 ? 1 : 0); }; return !kg ? `${a === b ? a : `${a} a ${b}`} ${u}/kg` : f(a) === f(b) ? `${f(a)} ${u}` : `${f(a)} a ${f(b)} ${u}`; };
const REV = "Anticoagulantes y trombolíticos", TOX = "Intoxicaciones y otras urgencias";
const ANTIDOTOS = [
  { id: "warfarina", g: REV, n: "Warfarina", a: "Vitamina K y complejo protrombínico", tags: "coumadin acenocumarol inr ccp pcc octaplex beriplex kcentra plasma", inr: true,
    d: (kg, inr) => [["Vitamina K", "5 a 10 mg IV", "Diluida y lenta, a no más de 1 mg/min"], ...(inr === undefined ? [["Complejo protrombínico de 4 factores", "Escribe el INR", "INR 2 a <4: 25 U/kg. INR 4 a 6: 35 U/kg. INR mayor de 6: 50 U/kg"]]
      : inr < 1.3 ? [["Complejo protrombínico de 4 factores", "Sin indicación por INR", "INR menor de 1.3"]] : inr < 2 ? [["Complejo protrombínico de 4 factores", kilo(kg, 10, 20, "U", 2000), "Solo hemorragia intracerebral con INR 1.3 a 1.9: 10 a 20 U/kg, recomendación débil"]]
      : [["Complejo protrombínico de 4 factores", inr < 4 ? kilo(kg, 25, 25, "U", 2500) : inr <= 6 ? kilo(kg, 35, 35, "U", 3500) : kilo(kg, 50, 50, "U", 5000), `${inr < 4 ? "25 U/kg, máximo 2500 U" : inr <= 6 ? "35 U/kg, máximo 3500 U" : "50 U/kg, máximo 5000 U"}`]]),
      ["Alternativa a dosis fija", "1000 o 1500 U", "1000 U en sangrado mayor no intracraneal y 1500 U en intracraneal"], ["Si no hay complejo", kilo(kg, 10, 15, "mL"), "Plasma, 10 a 15 mL/kg"]],
    notas: ["Con sangrado mayor da las dos cosas: el complejo actúa en minutos y la vitamina K sostiene el efecto.", "Repite el INR al terminar. El complejo aumenta el riesgo de trombosis."], refs: [ACC, ICH] },
  { id: "xa", g: REV, n: "Apixabán, rivaroxabán y edoxabán", a: "Complejo protrombínico", tags: "doac anti xa eliquis xarelto lixiana andexanet ccp pcc",
    d: kg => [["Complejo protrombínico de 4 factores", "2000 U", "Dosis fija del consenso ACC para sangrado grave"], ["Alternativa por peso", kilo(kg, 25, 50, "U", 5000), "25 a 50 U/kg"], ["Carbón activado", "50 g", "Si la última toma fue hace 2 a 4 horas y la vía aérea está segura"]],
    notas: ["El andexanet dejó de venderse en Estados Unidos en diciembre de 2025: la FDA vio más trombosis que beneficio. Por eso no aparece como primera opción, aunque el consenso ACC 2020 aún lo prefiera.", "Uso fuera de etiqueta, con evidencia limitada."], refs: [ACC, ICH, ANDEX] },
  { id: "dabigatran", g: REV, n: "Dabigatrán", a: "Idarucizumab", tags: "doac pradaxa praxbind dialisis",
    d: kg => [["Idarucizumab", "5 g IV", "Dos frascos de 2.5 g seguidos"], ["Si no hay", kilo(kg, 50, 50, "U", 4000), "Complejo protrombínico, activado o no: 50 U/kg, máximo 4000 U"], ["Carbón activado", "50 g", "Si la última toma fue hace 2 a 4 horas y la vía aérea está segura"]],
    notas: ["Sin idarucizumab, la hemodiálisis reduce el nivel, sobre todo con falla renal.", "Una segunda dosis de 5 g es posible si persiste el sangrado con efecto demostrado."], refs: [ACC, ICH, FDA("idarucizumab")] },
  { id: "hnf", g: REV, n: "Heparina no fraccionada", a: "Protamina", tags: "heparina sodica",
    d: () => [["Protamina", "1 mg por cada 100 U", "De la heparina recibida en las últimas 2 a 3 horas"], ["Máximo por dosis", "50 mg", "IV lenta, en 10 minutos"], ["Si pasaron 30 a 60 minutos", "La mitad", "0.5 mg por cada 100 U"]],
    notas: ["Puede causar hipotensión, bradicardia y anafilaxia. Tenla lista antes de pasarla.", "Controla el TTP."], refs: [ICH, NCS, FDA("protamine sulfate")] },
  { id: "hbpm", g: REV, n: "Enoxaparina", a: "Protamina", tags: "heparina bajo peso molecular hbpm clexane dalteparina",
    d: () => [["Hace 8 horas o menos", "1 mg por cada 1 mg", "De enoxaparina. Máximo 50 mg"], ["Hace 8 a 12 horas", "0.5 mg por cada 1 mg", "De enoxaparina. Máximo 50 mg"], ["Después de 12 horas", "Probablemente no", "Valórala si hay falla renal"]],
    notas: ["La reversión es parcial.", "Las fuentes difieren: un protocolo publicado por la AHA extiende la media dosis hasta 24 horas, y la dosis completa si hay falla renal. Aquí queda la guía NCS/SCCM."], refs: [NCS, ICH] },
  { id: "lisis", g: REV, n: "Alteplasa o tenecteplasa", a: "Crioprecipitado", tags: "trombolisis rtpa tnk fibrinolitico hemorragia acv tranexamico aminocaproico",
    d: () => [["Suspende", "La infusión", "Y pide TAC, hemograma, TP, TTP, fibrinógeno y hemoclasificación"], ["Crioprecipitado", "10 U", "En 10 a 30 minutos. Meta: fibrinógeno de 150 mg/dL o más"], ["Ácido tranexámico", "1000 mg IV", "En 10 minutos"], ["O ácido aminocaproico", "4 a 5 g IV", "En 1 hora, luego 1 g hasta controlar"]],
    notas: ["El antifibrinolítico ayuda sobre todo si el crioprecipitado demora o no se puede usar.", "La evidencia es en su mayoría opinión de expertos."], refs: [["Guía AHA/ASA de ACV isquémico agudo. Stroke 2026", pm(41582814)], ["Tabla de la guía, reproducida", "https://eguideline.guidelinecentral.com/i/1542862/24"]] },

  { id: "opioides", g: TOX, n: "Opioides", a: "Naloxona", tags: "morfina fentanilo heroina metadona tramadol narcan",
    d: () => [["Naloxona", "0.2 a 2 mg IV, IM o IO", "Repite cada 2 a 3 minutos. Empieza bajo si hay dependencia"], ["Intranasal", "2 a 4 mg", "Repite cada 2 a 3 minutos"], ["Infusión", "2/3 por hora", "Dos tercios de la dosis que lo despertó, cada hora"]],
    notas: ["La meta es que respire, no que despierte del todo. Ventila mientras hace efecto.", "Si no responde con 10 mg, busca otra causa. Vigila recaída con opioides de acción larga."], refs: [AHAT, FDA("naloxone hydrochloride injection")] },
  { id: "benzos", g: TOX, n: "Benzodiacepinas", a: "Flumazenil", tags: "midazolam diazepam clonazepam alprazolam",
    d: () => [["Flumazenil", "0.2 mg IV", "En 30 segundos. Titula hasta 1 mg"]],
    notas: ["No lo uses en sobredosis desconocida, con dependencia, epilepsia o tricíclicos: puede causar convulsiones y arritmias.", "Con sospecha de mezcla con opioides, primero naloxona.", "La etiqueta permite hasta 3 mg; aquí queda el tope de 1 mg de la AHA."], refs: [AHAT, FDA("flumazenil injection")] },
  { id: "paracetamol", g: TOX, n: "Paracetamol", a: "N-acetilcisteína", tags: "acetaminofen nac rumack hepatotoxicidad",
    d: kg => [["Primera bolsa", kilo(kg, 150, 150, "mg", 15000), "150 mg/kg en 1 hora"], ["Segunda bolsa", kilo(kg, 50, 50, "mg", 5000), "50 mg/kg en 4 horas"], ["Tercera bolsa", kilo(kg, 100, 100, "mg", 10000), "100 mg/kg en 16 horas"]],
    notas: ["Peso máximo de cálculo: 100 kg.", "Decide con el nomograma si fue una sola toma y pasaron 4 a 24 horas. Si no tendrás el nivel antes de 8 horas, empieza sin él.", "Una reacción anafilactoide suele ceder al parar y reiniciar más lento."], refs: [["Consenso de Estados Unidos y Canadá. JAMA Netw Open 2023;6:e2327739", pm(37552484)], FDA("acetylcysteine injection")], calc: "rumack" },
  { id: "organofosforados", g: TOX, n: "Organofosforados y carbamatos", a: "Atropina y pralidoxima", tags: "plaguicida insecticida colinergico colinesterasa",
    d: () => [["Atropina", "1 a 2 mg IV", "Duplica la dosis cada 5 minutos hasta secar secreciones y quitar el broncoespasmo"], ["Infusión de atropina", "10 a 20 % por hora", "De la dosis total que lo controló, hasta 2 mg/h"], ["Pralidoxima", "1 a 2 g IV", "En 15 a 30 minutos, luego 400 a 600 mg/h"], ["Convulsiones", "Benzodiacepina", "También con agitación grave"]],
    notas: ["La meta son pulmones limpios, no las pupilas ni la frecuencia cardíaca.", "Descontamina al paciente y protégete. No uses succinilcolina."], refs: [AHAT, FDA("pralidoxime chloride")] },
  { id: "bb", g: TOX, n: "Betabloqueadores", a: "Glucagón e insulina a dosis altas", tags: "propranolol metoprolol bradicardia choque",
    d: kg => [["Glucagón", "2 a 10 mg IV", "Luego 1 a 15 mg/h. Anticipa el vómito"], ["Insulina regular, bolo", kilo(kg, 1, 1, "U"), "1 U/kg, con dextrosa"], ["Insulina regular, infusión", kilo(kg, 1, 10, "U") + (kg ? "/h" : "/h"), "1 a 10 U/kg/h"], ["Atropina", "0.5 a 1 mg IV", "Cada 3 a 5 minutos, hasta 3 mg"]],
    notas: ["Empieza temprano la insulina a dosis altas y el vasopresor. Vigila glucosa y potasio.", "Choque refractario: ECMO venoarterial."], refs: [AHAT], calc: "g-insulinaalta" },
  { id: "cca", g: TOX, n: "Calcioantagonistas", a: "Insulina a dosis altas y calcio", tags: "verapamilo diltiazem amlodipino nifedipino choque",
    d: kg => [["Insulina regular, bolo", kilo(kg, 1, 1, "U"), "1 U/kg, con dextrosa"], ["Insulina regular, infusión", kilo(kg, 1, 10, "U") + "/h", "1 a 10 U/kg/h"], ["Cloruro de calcio al 10 %", "2 g (20 mL)", "Por vena central. Luego 20 a 40 mg/kg/h"], ["O gluconato de calcio al 10 %", "6 g (60 mL)", "Luego 60 a 120 mg/kg/h"], ["Atropina", "0.5 a 1 mg IV", "Cada 3 a 5 minutos, hasta 3 mg"]],
    notas: ["Mantén el calcio iónico por debajo de 1.5 a 2 veces el límite superior.", "Vasopresor desde el inicio. Choque refractario: ECMO venoarterial."], refs: [AHAT], calc: "g-insulinaalta" },
  { id: "digoxina", g: TOX, n: "Digoxina", a: "Anticuerpos antidigoxina (Fab)", tags: "digital digitalico digifab adelfa oleandro sapo",
    d: kg => [["Crónica", kg ? `${r(kg / 100, 2)} frascos` : "ng/mL × kg ÷ 100", kg ? "Por cada 1 ng/mL de digoxina en sangre. Redondea hacia arriba" : "Número de frascos: digoxina en ng/mL × peso ÷ 100"], ["Aguda, dosis conocida", "1 frasco por 0.5 mg", "De digoxina ingerida"], ["Aguda grave, dosis desconocida", "10 a 20 frascos", "De 40 mg cada uno"], ["Adelfa amarilla o veneno de sapo", "30 frascos", "1200 mg"]],
    notas: ["Indicado con arritmia que amenaza la vida, y valorarlo con potasio alto en intoxicación aguda.", "Después del Fab, el nivel de digoxina total ya no sirve para decidir."], refs: [AHAT] },
  { id: "cianuro", g: TOX, n: "Cianuro", a: "Hidroxocobalamina", tags: "humo incendio inhalacion nitrito tiosulfato lactato",
    d: () => [["Hidroxocobalamina", "5 g IV", "En 15 minutos. Se puede repetir una vez"], ["Tiosulfato de sodio", "12.5 g IV", "Después de la hidroxocobalamina, por otra vía"], ["Si no hay: nitrito de sodio", "300 mg IV", "Lento, y luego el tiosulfato. Evítalo con humo de incendio: reduce el transporte de oxígeno"]],
    notas: ["Sospéchalo con humo de incendio, choque o coma y lactato de 8 a 10 mmol/L o más.", "La hidroxocobalamina tiñe piel y orina de rojo, y altera la cooximetría y algunos laboratorios: toma muestras antes."], refs: [AHAT, FDA("hydroxocobalamin cyanokit")] },
  { id: "metahemoglobina", g: TOX, n: "Metahemoglobinemia", a: "Azul de metileno", tags: "benzocaina dapsona nitritos cianosis",
    d: kg => [["Azul de metileno", kilo(kg, 1, 2, "mg"), "1 a 2 mg/kg IV en 5 a 30 minutos. Repite en 1 hora si hace falta"], ["Total máximo", kilo(kg, 5, 7, "mg"), "5 a 7 mg/kg"]],
    notas: ["Contraindicado con deficiencia de G6PD (hemólisis). Evítalo con serotoninérgicos y opioides (síndrome serotoninérgico).", "Dilúyelo en dextrosa al 5 %, no en solución salina. Falsea la oximetría de pulso.", "La etiqueta usa 1 mg/kg por dosis; la AHA, 1 a 2."], refs: [AHAT, FDA("methylene blue injection")] },
  { id: "anestesicos", g: TOX, n: "Anestésicos locales", a: "Emulsión lipídica al 20 %", tags: "last lidocaina bupivacaina intralipid lipidos",
    d: kg => [["Bolo", kilo(kg, 1.5, 1.5, "mL", 100), "1.5 mL/kg, máximo 100 mL"], ["Infusión", kilo(kg, 0.25, 0.25, "mL") + "/min", "0.25 mL/kg/min, hasta 30 minutos"]],
    notas: ["Suspende el anestésico, oxigena y trata las convulsiones con benzodiacepina.", "En paro usa dosis pequeñas de adrenalina y evita vasopresina, calcioantagonistas, betabloqueadores y lidocaína. RCP prolongada o ECMO."], refs: [AHAT] },
  { id: "triciclicos", g: TOX, n: "Tricíclicos y bloqueadores de sodio", a: "Bicarbonato de sodio", tags: "amitriptilina imipramina cocaina qrs ancho difenhidramina",
    d: kg => [["Bicarbonato de sodio", "50 a 150 mEq IV", "Bolo; repite mientras el QRS siga ancho"], ["Infusión", kilo(kg, 1, 3, "mL") + "/h", "1 a 3 mL/kg/h de una mezcla de 150 mEq/L"]],
    notas: ["Úsalo con QRS mayor de 100 ms, arritmia ventricular o hipotensión.", "Vigila sodio, potasio y pH: evita pasar de 7.55."], refs: [AHAT] },
  { id: "alcoholes", g: TOX, n: "Metanol y etilenglicol", a: "Fomepizol o etanol", tags: "alcohol adulterado anticongelante osmolal gap",
    d: kg => [["Fomepizol, carga", kilo(kg, 15, 15, "mg"), "15 mg/kg IV en 30 minutos"], ["Fomepizol, sigue", kilo(kg, 10, 10, "mg"), "10 mg/kg cada 12 horas por 4 dosis; luego 15 mg/kg cada 12 horas"], ["Si no hay: etanol al 10 %, carga", kilo(kg, 8, 10, "mL"), "8 a 10 mL/kg IV en 30 minutos"], ["Etanol al 10 %, sigue", kilo(kg, 1, 2, "mL") + "/h", "1 a 2 mL/kg/h. Más durante la diálisis"]],
    notas: ["El fomepizol es el preferido. En diálisis se da cada 4 horas.", "Llama a nefrología: acidosis grave, daño visual o falla renal son motivo de hemodiálisis.", "Agrega ácido fólico o folínico en metanol; tiamina y piridoxina en etilenglicol."], refs: [["Guía AACT de metanol. J Toxicol Clin Toxicol 2002;40:415", pm(12216995)], FDA("fomepizole injection"), QC("etanol", "ethanol")], calc: "osm" },
  { id: "hierro", g: TOX, n: "Hierro", a: "Deferoxamina", tags: "sulfato ferroso",
    d: kg => [["Deferoxamina", kilo(kg, 5, 15, "mg") + "/h", "Infusión IV: empieza en 5 y sube hasta 15 mg/kg/h según la presión"], ["Máximo", "6 g al día", "Según la etiqueta"]],
    notas: ["Úsala con choque, acidosis, alteración mental o hierro mayor de 500 mcg/dL.", "Rápido causa hipotensión; por más de 24 horas, riesgo de SDRA."], refs: [FDA("deferoxamine mesylate")] },
  { id: "sulfonilureas", g: TOX, n: "Sulfonilureas", a: "Dextrosa y octreótido", tags: "glibenclamida glimepirida hipoglucemia",
    d: () => [["Dextrosa", "25 g IV", "50 mL al 50 % o 250 mL al 10 %"], ["Octreótido", "50 mcg SC o IV", "Cada 6 horas"]],
    notas: ["La hipoglucemia recurre: observa al menos 24 horas.", "Las fuentes difieren: también se describe 100 mcg SC cada 6 a 12 horas."], refs: [QC("octreótido", "octreotide"), UM("octreótido", 3474)] },
  { id: "hipertermia", g: TOX, n: "Hipertermia maligna", a: "Dantroleno", tags: "succinilcolina halogenados sevoflurano rigidez",
    d: kg => [["Dantroleno", kilo(kg, 2.5, 2.5, "mg"), "2.5 mg/kg IV rápido, con el peso real. Repite hasta controlar"], ["Total de referencia", kilo(kg, 10, 10, "mg"), "10 mg/kg; algunos casos requieren más"], ["Después", kilo(kg, 1, 1, "mg"), "1 mg/kg cada 4 a 6 horas, al menos 24 horas"]],
    notas: ["Suspende el desencadenante, hiperventila con oxígeno al 100 %, enfría y trata la hiperkalemia.", "No lo combines con calcioantagonistas."], refs: [["MHAUS: dantroleno", "https://www.mhaus.org/faqs/category/frequently-asked-questions-about/dantrolene/"], FDA("dantrolene sodium injection")] },
  { id: "serotoninergico", g: TOX, n: "Síndrome serotoninérgico", a: "Ciproheptadina", tags: "isrs linezolid tramadol clonus hunter",
    d: () => [["Ciproheptadina", "8 a 12 mg oral", "O por sonda. Luego 2 mg cada 2 horas hasta mejorar"], ["Primero", "Benzodiacepina", "Para agitación, rigidez y temperatura"]],
    notas: ["Suspende los serotoninérgicos. Con temperatura mayor de 41 °C: seda, relaja e intuba.", "La evidencia de la ciproheptadina es débil."], refs: [UM("ciproheptadina", 1163)], calc: "hunter" },
];
return { GOTEOS, ANTIDOTOS, GRUPOS: [VASO, PRES, DIU, SEDA, OTRO], GRUPOS_ANT: [REV, TOX], aMl, aDosis };
})(typeof module !== "undefined" ? require("./datos.js") : { CALCS });
if (typeof module !== "undefined") module.exports = Farmacos;
