/* Vademécum: dosis por peso, ajuste renal y antibióticos por foco. Solo contenido y cuentas; las páginas están en paginas.js.
   POR_PESO: { g, xs: [{ n, tags, d: p => [dosis, detalle] }] }. p = { kg, talla, sexo, edad, creat } y lo que falte queda sin definir.
   RENAL: { id, n, g, t: [[desde qué depuración, dosis]…] de mayor a menor, hd: hemodiálisis, nota, real: usa siempre el peso real }.
   FOCOS: { id, n, casos: [[clave, nombre]], esquema: (caso, o) => ({ q: [[título, medicamentos, nota]], notas }) }. o = { alergia, samr, pseudo, edad }. */
const Dosis = (D => {
const pm = n => `https://pubmed.ncbi.nlm.nih.gov/${n}/`, FDA = n => [`Etiqueta FDA: ${n}`, "https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=" + encodeURIComponent(n)];
const r = (x, d = 0) => Number(x.toFixed(d)), miles = x => (x >= 10000 ? String(x).replace(/\B(?=(\d{3})+$)/g, " ") : String(x));
const F = {
  ssc: ["Campaña Sobreviviendo a la Sepsis 2026. Crit Care Med 2026;54:725", pm(41869847)], nac: ["ATS/IDSA, neumonía adquirida en comunidad. Am J Respir Crit Care Med 2019;200:e45", pm(31573350)], nac25: ["ATS, actualización de neumonía. Am J Respir Crit Care Med 2026;212:24", pm(40679934)],
  uro: ["IDSA, infección urinaria complicada, 2025", "https://www.idsociety.org/practice-guideline/complicated-urinary-tract-infections/"], sis: ["Surgical Infection Society, infección intraabdominal. Surg Infect 2017;18:1", pm(28085573)], abd: ["SIS/IDSA, infección intraabdominal. Clin Infect Dis 2010;50:133", pm(20034345)],
  piel: ["IDSA, piel y tejidos blandos. Clin Infect Dis 2014;59:e10", pm(24973422)], mening: ["IDSA, meningitis bacteriana. Clin Infect Dis 2004;39:1267", pm(15494903)], encef: ["IDSA, encefalitis. Clin Infect Dis 2008;47:303", pm(18582201)],
  alergia: ["Alergia a medicamentos, parámetros AAAAI/ACAAI. J Allergy Clin Immunol 2022;150:1333", pm(36122788)], vanco: ["Vancomicina, consenso ASHP/IDSA. Am J Health Syst Pharm 2020;77:835", pm(32191793)], amino: ["Aminoglucósido una vez al día (Hartford). Antimicrob Agents Chemother 1995;39:650", pm(7793867)],
  aes: ["Estado epiléptico, American Epilepsy Society. Epilepsy Curr 2016;16:48", pm(26900382)], esett: ["ESETT. N Engl J Med 2019;381:2103", pm(31774955)], keta: ["Ketamina en dolor agudo, ASRA/AAPM/ASA. Reg Anesth Pain Med 2018;43:456", pm(29870457)], sca: ["ACC/AHA, síndromes coronarios agudos. Circulation 2025;151:e771", pm(40014670)],
  tep: ["AHA/ACC, TEP aguda en adultos. Circulation 2026;153:e977", "https://doi.org/10.1161/CIR.0000000000001415"], acv: ["AHA/ASA, ACV isquémico agudo. Stroke 2026;57:e316", "https://doi.org/10.1161/STR.0000000000000513"],
};
/* Depuración por Cockcroft-Gault. Con IMC de 30 o más y talla, usa el peso ajustado; los anticoagulantes orales, siempre el real. */
const ideal = p => (p.talla && p.sexo ? D.pesoIdeal({ ...p, peso: p.kg }) : undefined), imc = p => (p.talla && p.kg ? p.kg / (p.talla / 100) ** 2 : undefined);
const ajustado = p => { const i = ideal(p); return i && p.kg > i ? i + 0.4 * (p.kg - i) : p.kg; };
const obeso = p => imc(p) >= 30 && !!ideal(p);
const cg = (p, kg) => (140 - p.edad) * kg / (72 * p.creat) * (p.sexo === "F" ? 0.85 : 1);
const depurar = p => { if (!p.edad || !p.sexo || !p.kg || !p.creat) return null; const real = cg(p, p.kg); return obeso(p) ? { cl: cg(p, ajustado(p)), real, ajustado: true } : { cl: real, real, ajustado: false }; };

/* Dosis por kilo con tope; con concentración da también los mililitros. */
const masa = (kg, a, b, tope, u, dec) => { const f = x => { const v = Math.min(kg * x, tope ?? Infinity); return miles(r(v, dec ?? (v < 10 ? 1 : 0))); }; const x = f(a), y = f(b ?? a); return `${x === y ? x : x + " a " + y} ${u}`; };
const ml = (kg, a, b, tope, conc) => { const f = x => { const v = Math.min(kg * x, tope ?? Infinity) / conc; return r(v, v < 1 ? 2 : v < 10 ? 1 : 0); }; const x = f(a), y = f(b ?? a); return `${x === y ? x : x + " a " + y} mL`; };
const K = (a, b, u, tope, conc, det, dec) => p => { const porKilo = `${a}${b ? " a " + b : ""} ${u}/kg${tope ? `, máximo ${miles(tope)} ${u}` : ""}`; return p.kg ? [masa(p.kg, a, b, tope, u, dec), `${conc ? `<b>${ml(p.kg, a, b, tope, conc)}</b> de ${conc} ${u}/mL. ` : ""}${porKilo}. ${det}`] : [`${a}${b ? " a " + b : ""} ${u}/kg`, `${tope ? `Máximo ${miles(tope)} ${u}. ` : ""}${det}`]; };
const banda = (kg, xs) => xs.find(x => kg < x[0]);
const AMINO = p => (obeso(p) ? { ...p, kg: ajustado(p) } : p), conPeso = p => (obeso(p) ? ` Usa el peso ajustado: ${r(ajustado(p))} kg.` : "");
const POR_PESO = [
  { g: "Analgesia", xs: [
    { n: "Acetaminofén IV", tags: "paracetamol fiebre dolor", d: p => (!p.kg ? ["1000 mg", "Con menos de 50 kg: 15 mg/kg. En 15 minutos, cada 6 horas."] : p.kg >= 50 ? ["1000 mg", "<b>100 mL</b> de 10 mg/mL. En 15 minutos, cada 6 horas; máximo 4 g al día por todas las vías."] : [masa(p.kg, 15, 15, null, "mg"), `<b>${ml(p.kg, 15, 15, null, 10)}</b> de 10 mg/mL. En 15 minutos, cada 6 horas; máximo ${r(p.kg * 75)} mg al día.`]) },
    { n: "Morfina IV", tags: "opioide dolor", d: K(0.05, 0.1, "mg", 10, 1, "Diluye una ampolla de 10 mg hasta 10 mL (1 mg/mL). Titula cada 10 a 15 minutos; la dosis baja en mayores. Evítala con falla renal grave.") },
    { n: "Fentanilo IV", tags: "opioide dolor fentanyl", d: K(0.5, 1, "mcg", 100, 50, "Lento, y titula cada 5 minutos. Preferible con falla renal o hipotensión.") },
    { n: "Hidromorfona IV", tags: "opioide dolor", d: () => ["0.2 a 1 mg", "<b>0.1 a 0.5 mL</b> de 2 mg/mL. Dosis fija, en 2 a 3 minutos, cada 2 a 3 horas. En mayores empieza con 0.2 mg."] },
    { n: "Ketamina, dosis analgésica", tags: "dolor subdisociativa", d: K(0.1, 0.3, "mg", null, 50, "Diluida en 50 a 100 mL, en 10 a 15 minutos: en bolo rápido causa más disociación.") },
    { n: "Ketorolaco IV", tags: "aine dolor colico renal", d: p => { const baja = p.edad >= 65 || p.kg < 50, c = depurar(p); return c && c.cl < 30 ? ["No usar", "Contraindicado con falla renal avanzada."] : [baja ? "15 mg" : "15 a 30 mg", `<b>${baja ? "0.5 mL" : "0.5 a 1 mL"}</b> de 30 mg/mL, cada 6 horas, hasta 5 días por todas las vías. 15 mg desde los 65 años, con menos de 50 kg o con daño renal. No con sangrado, úlcera o embarazo avanzado.`]; } },
  ] },
  { g: "Anestésicos locales: dosis máxima", xs: [
    { n: "Lidocaína sin epinefrina", tags: "sutura infiltracion anestesia local", d: p => (p.kg ? [masa(p.kg, 4.5, 4.5, 300, "mg"), `Hasta <b>${ml(p.kg, 4.5, 4.5, 300, 10)}</b> al 1 % o <b>${ml(p.kg, 4.5, 4.5, 300, 20)}</b> al 2 %. 4.5 mg/kg, máximo 300 mg.`] : ["4.5 mg/kg", "Máximo 300 mg."]) },
    { n: "Lidocaína con epinefrina", tags: "sutura infiltracion anestesia local", d: p => (p.kg ? [masa(p.kg, 7, 7, 500, "mg"), `Hasta <b>${ml(p.kg, 7, 7, 500, 10)}</b> al 1 % o <b>${ml(p.kg, 7, 7, 500, 20)}</b> al 2 %. 7 mg/kg, máximo 500 mg.`] : ["7 mg/kg", "Máximo 500 mg."]) },
    { n: "Bupivacaína sin epinefrina", tags: "bloqueo anestesia local", d: p => (p.kg ? [masa(p.kg, 2.5, 2.5, 175, "mg"), `Hasta <b>${ml(p.kg, 2.5, 2.5, 175, 5)}</b> al 0.5 %. 2.5 mg/kg, máximo 175 mg. Es la más cardiotóxica: aspira antes de inyectar.`] : ["2.5 mg/kg", "Máximo 175 mg."]) },
  ] },
  { g: "Antieméticos", xs: [
    { n: "Ondansetrón IV", tags: "nausea vomito", d: () => ["4 mg", "<b>2 mL</b> de 2 mg/mL, en 2 a 5 minutos. Dosis fija. Alarga el QT."] },
    { n: "Metoclopramida IV", tags: "nausea vomito migrana", d: p => { const c = depurar(p); return ["10 mg", `<b>2 mL</b> de 5 mg/mL, en 2 minutos o más: rápido causa acatisia. ${c && c.cl <= 60 ? "<b>Con su depuración, desde la segunda dosis da 5 mg.</b> " : ""}No con obstrucción intestinal, Parkinson o epilepsia.`]; } },
  ] },
  { g: "Convulsión: primera línea", xs: [
    { n: "Midazolam IM", tags: "estado epileptico benzodiacepina crisis", d: p => [p.kg <= 40 ? "5 mg" : "10 mg", `<b>${p.kg <= 40 ? "1 mL" : "2 mL"}</b> de 5 mg/mL. Una sola dosis; de elección sin acceso venoso. 10 mg con más de 40 kg y 5 mg entre 13 y 40.`] },
    { n: "Lorazepam IV", tags: "estado epileptico benzodiacepina crisis", d: K(0.1, null, "mg", 4, 2, "A 2 mg/min. Puede repetirse una vez.") },
    { n: "Diazepam IV", tags: "estado epileptico benzodiacepina crisis", d: K(0.15, 0.2, "mg", 10, 5, "Lento, 5 mg por minuto. Puede repetirse una vez.") },
  ] },
  { g: "Convulsión: segunda línea", xs: [
    { n: "Levetiracetam IV", tags: "keppra estado epileptico anticonvulsivante", d: K(60, null, "mg", 4500, 100, "En 100 mL, en 10 a 15 minutos.") },
    { n: "Ácido valproico IV", tags: "valproato estado epileptico anticonvulsivante", d: K(40, null, "mg", 3000, 100, "En 10 minutos. No en embarazo, enfermedad hepática o mitocondrial.") },
    { n: "Fenitoína IV", tags: "estado epileptico anticonvulsivante epamin", d: p => { const [a, b] = K(20, null, "mg", 1500, 50, "Solo en salina, con monitor de ritmo y presión. No con bloqueo AV.")(p); return [a, b + (p.kg ? ` Pásala en ${Math.ceil(Math.min(p.kg * 20, 1500) / 50)} minutos o más (hasta 50 mg/min).` : " Hasta 50 mg/min.") + " La etiqueta usa 10 a 15 mg/kg."]; } },
    { n: "Fenobarbital IV", tags: "estado epileptico anticonvulsivante", d: K(15, null, "mg", null, null, "Alternativa si no hay las anteriores, a 50 a 100 mg/min. Prepara la vía aérea.") },
  ] },
  { g: "Antibióticos: primera dosis", xs: [
    { n: "Vancomicina, carga", tags: "samr mrsa antibiotico", d: p => { const [a, b] = K(20, 35, "mg", 3000, null, obeso(p) ? "Con obesidad usa 20 a 25 mg/kg." : "Peso real.")(p); if (!p.kg) return [a, b]; const m = Math.min(p.kg * 25, 3000); return [a, `${b} Por ejemplo, 25 mg/kg son <b>${miles(r(m / 250) * 250)} mg</b> en ${Math.ceil(m / 5 / 50) * 50} mL o más, en ${Math.max(60, Math.ceil(m / 10 / 15) * 15)} minutos o más.`]; } },
    { n: "Gentamicina", tags: "aminoglucosido antibiotico", d: p => { const [a, b] = K(5, 7, "mg", null, 40, "En 100 mL, en 30 a 60 minutos.")(AMINO(p)); return [a, b + conPeso(p)]; } },
    { n: "Amikacina", tags: "aminoglucosido antibiotico", d: p => { const [a, b] = K(15, 20, "mg", null, 250, "En 100 mL, en 30 a 60 minutos.")(AMINO(p)); return [a, b + conPeso(p)]; } },
    { n: "Aciclovir", tags: "herpes encefalitis antiviral", d: p => { const q = obeso(p) ? { ...p, kg: ideal(p) } : p, [a, b] = K(10, null, "mg", null, null, "En 1 hora o más, con hidratación, cada 8 horas. Ajusta con la función renal.")(q); return [a, b + (obeso(p) ? ` Usa el peso ideal: ${r(ideal(p))} kg.` : "")]; } },
    { n: "Cefazolina", tags: "profilaxis fractura abierta antibiotico", d: p => [p.kg >= 120 ? "3 g" : "2 g", "Fractura abierta o profilaxis quirúrgica. 3 g desde los 120 kg."] },
    { n: "Dosis fijas", tags: "ceftriaxona cefepime piperacilina meropenem ampicilina sulbactam clindamicina metronidazol antibiotico", d: () => ["Sin peso", "Ceftriaxona 2 g, cefepime 2 g, piperacilina tazobactam 4.5 g, meropenem 1 g, ampicilina sulbactam 3 g, clindamicina 900 mg, metronidazol 500 mg."] },
  ] },
  { g: "Anticoagulación", xs: [
    { n: "Enoxaparina SC", tags: "heparina clexane tep tvp sca", d: p => { const c = depurar(p), [a, b] = K(1, null, "mg", null, 100, "")(p); return [a, `${b}${c && c.cl < 30 ? "<b>Con su depuración: cada 24 horas.</b>" : "Cada 12 horas; con depuración menor de 30, cada 24."}`]; } },
    { n: "Enoxaparina con trombólisis en infarto", tags: "sca iamcest stemi", d: p => (p.edad >= 75 ? [p.kg ? masa(p.kg, 0.75, null, 75, "mg") : "0.75 mg/kg", "Desde los 75 años: sin bolo IV, 0.75 mg/kg SC cada 12 horas, máximo 75 mg en las dos primeras."] : [p.kg ? `30 mg IV + ${masa(p.kg, 1, null, 100, "mg")} SC` : "30 mg IV + 1 mg/kg SC", "Luego 1 mg/kg cada 12 horas, máximo 100 mg en las dos primeras. Desde los 75 años: 0.75 mg/kg sin bolo."]) },
    { n: "Heparina en TEP o TVP", tags: "hnf tromboembolismo", d: p => (p.kg ? [`${miles(r(p.kg * 80))} U`, `Bolo de 80 U/kg: <b>${ml(p.kg, 80, 80, null, 5000)}</b> de 5000 U/mL. Luego 18 U/kg/h: <b>${miles(r(p.kg * 18))} U/h</b>.`] : ["80 U/kg", "Luego 18 U/kg/h."]) },
    { n: "Heparina en síndrome coronario", tags: "hnf sca infarto", d: p => (p.kg ? [`${miles(r(Math.min(p.kg * 60, 4000)))} U`, `Bolo de 60 U/kg, máximo 4000: <b>${ml(p.kg, 60, 60, 4000, 5000)}</b> de 5000 U/mL. Luego 12 U/kg/h, máximo 1000: <b>${miles(r(Math.min(p.kg * 12, 1000)))} U/h</b>.`] : ["60 U/kg", "Máximo 4000 U. Luego 12 U/kg/h, máximo 1000 U/h."]) },
  ] },
  { g: "Trombólisis", xs: [
    { n: "Tenecteplasa en ACV", tags: "tnk ictus trombolisis", d: p => { const x = p.kg && banda(p.kg, [[60, 15], [70, 17.5], [80, 20], [90, 22.5], [1e3, 25]]); return x ? [`${x[1]} mg`, `<b>${x[1] / 5} mL</b> de 5 mg/mL, en un solo bolo de 5 segundos. Máximo 25 mg.`] : ["15 a 25 mg", "Un solo bolo, según el peso."]; } },
    { n: "Alteplasa en ACV", tags: "rtpa ictus trombolisis", d: p => { if (!p.kg) return ["0.9 mg/kg", "Máximo 90 mg: 10 % en bolo de 1 minuto y el resto en 60 minutos."]; const t = Math.min(p.kg * 0.9, 90); return [`${r(t, 1)} mg`, `Bolo de <b>${r(t * 0.1, 1)} mg</b> en 1 minuto y <b>${r(t * 0.9, 1)} mg</b> en 60 minutos. Reconstituida a 1 mg/mL, los mg son mL.`]; } },
    { n: "Tenecteplasa en infarto con ST elevado", tags: "tnk iamcest stemi trombolisis", d: p => { const x = p.kg && banda(p.kg, [[60, 30], [70, 35], [80, 40], [90, 45], [1e3, 50]]); if (!x) return ["30 a 50 mg", "Un solo bolo, según el peso."]; const m = p.edad >= 75 ? 0.5 : 1; return [`${x[1] * m} mg`, `<b>${x[1] * m / 5} mL</b> de 5 mg/mL, en un bolo de 5 segundos. ${m < 1 ? "Es la mitad de la dosis, por tener 75 años o más: así lo sugiere la guía, no la etiqueta." : "Desde los 75 años se sugiere la mitad."}`]; } },
    { n: "Alteplasa en TEP masivo", tags: "rtpa embolia pulmonar trombolisis", d: () => ["100 mg", "En 2 horas. Dosis fija."] },
  ] },
  { g: "Otras urgencias", xs: [
    { n: "Epinefrina IM en anafilaxia", tags: "adrenalina alergia", d: K(0.01, null, "mg", 0.5, 1, "En la cara lateral del muslo. Repite cada 5 a 15 minutos si no mejora.", 2) },
    { n: "Cristaloides en sepsis", tags: "liquidos lactato ringer bolo", d: p => [p.kg ? `${miles(r(p.kg * 30 / 50) * 50)} mL` : "30 mL/kg", "Al menos 30 mL/kg de peso real en las primeras 3 horas si hay hipoperfusión o choque. Reevalúa con frecuencia para no pasarte."] },
  ] },
];
const FUENTES_PESO = [F.aes, F.esett, F.keta, F.vanco, F.amino, F.sca, F.tep, F.acv, F.ssc, ...["acetaminophen injection", "morphine sulfate injection", "fentanyl citrate injection", "hydromorphone hydrochloride injection", "ketorolac tromethamine injection", "lidocaine hydrochloride injection", "bupivacaine hydrochloride injection", "ondansetron injection", "metoclopramide injection", "phenytoin sodium injection", "acyclovir sodium injection", "enoxaparin sodium", "tenecteplase", "alteplase"].map(FDA)];

const ATB = "Antibióticos y antivirales", ACO = "Anticoagulantes", OTR = "Otros de uso común", N = 0.01; // N: apenas por encima del corte
const RENAL = [
  { id: "aciclovir", n: "Aciclovir IV", g: ATB, t: [[50 + N, "10 mg/kg cada 8 h"], [25, "10 mg/kg cada 12 h"], [10, "10 mg/kg cada 24 h"], [0, "5 mg/kg cada 24 h"]], hd: "5 mg/kg cada 24 h, después de la diálisis", nota: "Dosis para encefalitis. Hidrata.", f: "acyclovir sodium injection" },
  { id: "amikacina", n: "Amikacina", g: ATB, t: [[60, "15 mg/kg cada 24 h"], [40, "15 mg/kg cada 36 h"], [20, "15 mg/kg cada 48 h"], [0, "15 mg/kg una vez; repite según niveles"]], hd: "Una dosis y según niveles", nota: "Intervalos del esquema de Hartford. Mide niveles." },
  { id: "amoxicilina", n: "Amoxicilina", g: ATB, t: [[30, "1 g cada 8 h"], [10, "500 mg cada 12 h"], [0, "500 mg cada 24 h"]], hd: "500 mg cada 24 h, después de la diálisis", f: "amoxicillin" },
  { id: "amoxiclav", n: "Amoxicilina clavulanato", g: ATB, t: [[30, "875/125 mg cada 12 h"], [10, "500/125 mg cada 12 h"], [0, "500/125 mg cada 24 h"]], hd: "500/125 mg cada 24 h, después de la diálisis", nota: "Menos de 30: no uses la tableta de 875.", f: "amoxicillin and clavulanate potassium" },
  { id: "ampisul", n: "Ampicilina sulbactam", g: ATB, t: [[30, "3 g cada 6 h"], [15, "3 g cada 12 h"], [0, "3 g cada 24 h"]], hd: "3 g cada 24 h, después de la diálisis", f: "ampicillin and sulbactam injection" },
  { id: "aztreonam", n: "Aztreonam", g: ATB, t: [[30 + N, "2 g cada 8 h"], [10, "2 g y luego 1 g cada 8 h"], [0, "2 g y luego 500 mg cada 8 h"]], hd: "2 g y luego 500 mg cada 8 h, más 250 mg tras cada diálisis", f: "aztreonam injection" },
  { id: "cefalexina", n: "Cefalexina", g: ATB, t: [[60, "500 mg cada 6 h"], [30, "500 mg cada 12 h"], [15, "250 mg cada 8 a 12 h"], [5, "250 mg cada 24 h"], [0, "250 mg cada 48 a 60 h"]], hd: "La etiqueta no da dosis: consulta con farmacia", nota: "Entre 30 y 59, máximo 1 g al día.", f: "cephalexin" },
  { id: "cefazolina", n: "Cefazolina", g: ATB, t: [[35, "2 g cada 8 h"], [11, "2 g y luego 1 g cada 12 h"], [0, "2 g y luego 1 g cada 24 h"]], hd: "1 g cada 24 h, después de la diálisis", f: "cefazolin injection" },
  { id: "cefepime", n: "Cefepime", g: ATB, t: [[60 + N, "2 g cada 8 h"], [30, "2 g y luego 2 g cada 12 h"], [11, "2 g y luego 2 g cada 24 h"], [0, "2 g y luego 1 g cada 24 h"]], hd: "1 g el primer día y luego 500 mg cada 24 h, después de la diálisis (1 g en neutropenia febril)", nota: "Con falla renal causa encefalopatía y convulsiones: ajústalo.", f: "cefepime injection" },
  { id: "ceftazidima", n: "Ceftazidima", g: ATB, t: [[50 + N, "2 g cada 8 h"], [31, "2 g y luego 1 g cada 12 h"], [16, "2 g y luego 1 g cada 24 h"], [6, "1 g y luego 500 mg cada 24 h"], [0, "1 g y luego 500 mg cada 48 h"]], hd: "1 g de carga y 1 g después de cada diálisis", f: "ceftazidime injection" },
  { id: "ceftriaxona", n: "Ceftriaxona", g: ATB, t: [[0, "2 g cada 24 h"]], hd: "2 g cada 24 h", nota: "Máximo 2 g al día si además hay falla hepática.", f: "ceftriaxone injection" },
  { id: "ciproiv", n: "Ciprofloxacina IV", g: ATB, t: [[30, "400 mg cada 12 h"], [0, "200 a 400 mg cada 18 a 24 h"]], hd: "200 a 400 mg cada 24 h, después de la diálisis", f: "ciprofloxacin injection" },
  { id: "cipro", n: "Ciprofloxacina oral", g: ATB, t: [[50 + N, "500 mg cada 12 h"], [30, "250 a 500 mg cada 12 h"], [0, "250 a 500 mg cada 18 h"]], hd: "250 a 500 mg cada 24 h, después de la diálisis", f: "ciprofloxacin tablet" },
  { id: "ertapenem", n: "Ertapenem", g: ATB, t: [[30 + N, "1 g cada 24 h"], [0, "500 mg cada 24 h"]], hd: "500 mg cada 24 h; más 150 mg si se dio menos de 6 h antes de la diálisis", f: "ertapenem injection" },
  { id: "fluconazol", n: "Fluconazol", g: ATB, t: [[50 + N, "Dosis completa"], [0, "Carga completa y luego la mitad"]], hd: "Dosis completa después de cada diálisis", f: "fluconazole injection" },
  { id: "gentamicina", n: "Gentamicina", g: ATB, t: [[60, "7 mg/kg cada 24 h"], [40, "7 mg/kg cada 36 h"], [20, "7 mg/kg cada 48 h"], [0, "7 mg/kg una vez; repite según niveles"]], hd: "Una dosis y según niveles", nota: "Intervalos del esquema de Hartford. Mide niveles." },
  { id: "levofloxacina", n: "Levofloxacina", g: ATB, t: [[50, "750 mg cada 24 h"], [20, "750 mg cada 48 h"], [0, "750 mg y luego 500 mg cada 48 h"]], hd: "750 mg y luego 500 mg cada 48 h", f: "levofloxacin" },
  { id: "meropenem", n: "Meropenem", g: ATB, t: [[50 + N, "1 g cada 8 h"], [26, "1 g cada 12 h"], [10, "1 g y luego 500 mg cada 12 h"], [0, "1 g y luego 500 mg cada 24 h"]], hd: "500 mg cada 24 h, después de la diálisis", f: "meropenem injection" },
  { id: "nitrofurantoina", n: "Nitrofurantoína", g: ATB, t: [[60, "100 mg cada 12 h"], [30, "100 mg cada 12 h, máximo 7 días"], [0, "No usar"]], hd: "No usar", nota: "La etiqueta la contraindica con menos de 60; los criterios de Beers aceptan un curso corto desde 30.", f: "nitrofurantoin" },
  { id: "oseltamivir", n: "Oseltamivir", g: ATB, t: [[60 + N, "75 mg cada 12 h"], [30 + N, "30 mg cada 12 h"], [10 + N, "30 mg cada 24 h"], [0, "Sin dosis establecida sin diálisis"]], hd: "30 mg ya y 30 mg después de cada diálisis, hasta 5 días", nota: "Tratamiento por 5 días.", f: "oseltamivir phosphate" },
  { id: "piptazo", n: "Piperacilina tazobactam", g: ATB, t: [[40 + N, "4.5 g cada 6 h"], [20, "4.5 g y luego 3,375 g cada 6 h"], [0, "4.5 g y luego 2.25 g cada 6 h"]], hd: "2.25 g cada 8 h, más 0.75 g después de la diálisis", nota: "Dosis de neumonía nosocomial y sepsis. Con frascos de 4.5 g, 3,375 son tres cuartos.", f: "piperacillin and tazobactam injection" },
  { id: "tmpsmx", n: "Trimetoprim sulfametoxazol", g: ATB, t: [[30 + N, "160/800 mg cada 12 h"], [15, "80/400 mg cada 12 h"], [0, "No recomendado"]], hd: "No recomendado", nota: "Sube el potasio y la creatinina.", f: "sulfamethoxazole and trimethoprim" },
  { id: "valaciclovir", n: "Valaciclovir", g: ATB, t: [[50, "1 g cada 8 h"], [30, "1 g cada 12 h"], [10, "1 g cada 24 h"], [0, "500 mg cada 24 h"]], hd: "500 mg cada 24 h, después de la diálisis", nota: "Dosis para herpes zóster.", f: "valacyclovir" },
  { id: "vancomicina", n: "Vancomicina", g: ATB, t: [[90, "Carga y luego 15 a 20 mg/kg cada 8 a 12 h"], [50, "Carga y luego 15 a 20 mg/kg cada 12 h"], [0, "Carga y luego según niveles"]], hd: "Carga de 25 mg/kg y luego según niveles antes de cada diálisis", nota: "La carga de 20 a 35 mg/kg no se reduce. Meta: AUC de 400 a 600.", f: "vancomycin injection", mas: cl => (cl < 50 ? ` La etiqueta estima cerca de ${r(cl * 15 / 50) * 50} mg al día.` : "") },
  { id: "sinajuste", n: "Azitromicina, clindamicina, doxiciclina, linezolid, metronidazol", g: ATB, t: [[0, "Dosis habitual"]], hd: "Dosis habitual" },
  { id: "apixaban", n: "Apixabán", g: ACO, real: true, t: [[0, "TEP o TVP: sin ajuste"]], hd: "TEP o TVP: sin ajuste", nota: "", f: "apixaban", mas: (cl, p) => { const k = [p.edad >= 80, p.kg <= 60, p.creat >= 1.5].filter(Boolean).length; return `Fibrilación auricular: <b>${k >= 2 ? "2.5" : "5"} mg cada 12 h</b>. Cumple ${k} de 3 criterios (80 años o más, 60 kg o menos, creatinina de 1.5 o más); con 2 se reduce.`; } },
  { id: "dabigatran", n: "Dabigatrán", g: ACO, real: true, t: [[30 + N, "150 mg cada 12 h"], [15, "75 mg cada 12 h, solo en fibrilación auricular"], [0, "No usar"]], hd: "No usar", nota: "En TEP o TVP va después de 5 a 10 días de heparina; no con 30 o menos.", f: "dabigatran etexilate" },
  { id: "enoxaparina", n: "Enoxaparina, tratamiento", g: ACO, t: [[30, "1 mg/kg cada 12 h"], [0, "1 mg/kg cada 24 h"]], hd: "No aprobada: prefiere heparina no fraccionada", f: "enoxaparin sodium" },
  { id: "enoxaprof", n: "Enoxaparina, profilaxis", g: ACO, t: [[30, "40 mg cada 24 h"], [0, "30 mg cada 24 h"]], hd: "No aprobada: prefiere heparina no fraccionada", f: "enoxaparin sodium" },
  { id: "rivaroxaban", n: "Rivaroxabán", g: ACO, real: true, t: [[50 + N, "Fibrilación auricular: 20 mg al día"], [15, "Fibrilación auricular: 15 mg al día"], [0, "Fibrilación auricular: 15 mg al día, con pocos datos"]], hd: "Fibrilación auricular: 15 mg al día, con pocos datos", nota: "TEP o TVP: 15 mg cada 12 h por 21 días y luego 20 mg al día; no con menos de 15 mL/min.", f: "rivaroxaban" },
  { id: "alopurinol", n: "Alopurinol, inicio", g: OTR, t: [[60 + N, "100 mg cada 24 h"], [30 + N, "50 mg cada 24 h"], [15 + N, "50 mg cada 48 h"], [5, "50 mg dos veces por semana"], [0, "50 mg una vez por semana"]], hd: "Consulta con nefrología", f: "allopurinol" },
  { id: "colchicina", n: "Colchicina, ataque de gota", g: OTR, t: [[30, "1.2 mg y 0.6 mg una hora después"], [0, "Igual dosis, sin repetir antes de 2 semanas"]], hd: "0.6 mg, una sola dosis", nota: "Revisa interacciones: claritromicina, ciclosporina, verapamilo.", f: "colchicine" },
  { id: "enalapril", n: "Enalapril, inicio", g: OTR, t: [[30 + N, "5 mg cada 24 h"], [0, "2.5 mg cada 24 h"]], hd: "2.5 mg los días de diálisis", nota: "No en lesión renal aguda ni con potasio alto.", f: "enalapril maleate" },
  { id: "gabapentina", n: "Gabapentina", g: OTR, t: [[60, "300 a 1200 mg cada 8 h"], [30, "200 a 700 mg cada 12 h"], [15, "200 a 700 mg cada 24 h"], [0, "100 a 300 mg cada 24 h"]], hd: "100 a 300 mg y una dosis después de la diálisis", f: "gabapentin" },
  { id: "ketorolaco", n: "Ketorolaco y otros AINE", g: OTR, t: [[60, "15 a 30 mg cada 6 h"], [30, "15 mg cada 6 h, máximo 60 mg al día; mejor evitar"], [0, "No usar"]], hd: "No usar", f: "ketorolac tromethamine injection" },
  { id: "levetiracetam", n: "Levetiracetam, mantenimiento", g: OTR, t: [[80 + N, "500 a 1500 mg cada 12 h"], [50, "500 a 1000 mg cada 12 h"], [30, "250 a 750 mg cada 12 h"], [0, "250 a 500 mg cada 12 h"]], hd: "500 a 1000 mg cada 24 h, más 250 a 500 mg tras la diálisis", nota: "La carga en estado epiléptico no se reduce.", f: "levetiracetam injection" },
  { id: "metformina", n: "Metformina", g: OTR, t: [[45, "Dosis habitual"], [30, "No iniciar; si ya la toma, máximo 1 g al día"], [0, "Contraindicada"]], hd: "Contraindicada", nota: "La etiqueta usa la TFG. Suspéndela con choque, hipoxia o contraste si la TFG está entre 30 y 60.", f: "metformin hydrochloride" },
  { id: "metoclopramida", n: "Metoclopramida", g: OTR, t: [[60 + N, "10 mg cada 6 a 8 h"], [0, "10 mg una vez y luego 5 mg por dosis"]], hd: "10 mg una vez y luego la mitad o menos", f: "metoclopramide injection" },
  { id: "morfina", n: "Morfina", g: OTR, t: [[60, "Dosis habitual"], [30, "Menos dosis o más espaciada"], [0, "Evítala: prefiere fentanilo"]], hd: "Evítala: prefiere fentanilo", nota: "Se acumula su metabolito activo. La etiqueta pide empezar bajo, sin dar una cifra.", f: "morphine sulfate injection" },
  { id: "pregabalina", n: "Pregabalina", g: OTR, t: [[60, "150 a 600 mg al día"], [30, "75 a 300 mg al día"], [15, "25 a 150 mg al día"], [0, "25 a 75 mg al día"]], hd: "25 a 75 mg al día y una dosis extra tras la diálisis", f: "pregabalin" },
  { id: "tramadol", n: "Tramadol", g: OTR, t: [[30, "50 a 100 mg cada 6 h, máximo 400 mg al día"], [0, "50 a 100 mg cada 12 h, máximo 200 mg al día"]], hd: "50 a 100 mg cada 12 h, máximo 200 mg al día", nota: "Baja el umbral convulsivo.", f: "tramadol hydrochloride" },
];
const GRUPOS_RENAL = [ATB, ACO, OTR];
const tramo = (m, cl) => m.t.findIndex(x => cl >= x[0]);
/* Dosis de un medicamento para una depuración: { dosis, cambia, nota }. */
const renal = (m, cl, hd, p = {}) => { const k = hd ? -1 : tramo(m, Math.max(cl, 0)); return { dosis: hd ? m.hd : m.t[k][1], cambia: hd ? m.hd !== m.t[0][1] : k > 0, nota: [!hd && m.mas ? m.mas(cl, p).trim() : "", m.nota].filter(Boolean).join(" ") }; };
const FUENTES_RENAL = [["Reducir el antibiótico muy pronto en lesión renal aguda. Clin Infect Dis 2019;68:1596", pm(30219824)], ["Cockcroft DW. Nephron 1976;16:31", pm(1244564)], F.vanco, F.amino, ["Criterios de Beers, AGS 2023", "https://doi.org/10.1111/jgs.18372"], ...[...new Set(RENAL.map(m => m.f).filter(Boolean))].map(FDA)];

/* Medicamento de un esquema: [id de RENAL o "", nombre, primera dosis, mantenimiento si no es el de RENAL]. */
const M = (id, ini, man) => { const m = RENAL.find(x => x.id === id); return { id, n: m.n, ini, man }; }, S = (n, ini, man) => ({ n, ini, man });
const CTX = M("ceftriaxona", "2 g IV"), PTZ = M("piptazo", "4.5 g IV"), FEP = M("cefepime", "2 g IV"), MERO = M("meropenem", "1 g IV"), VANCO = M("vancomicina", "20 a 35 mg/kg IV"), METRO = S("Metronidazol", "500 mg IV", "500 mg cada 8 h"), AZT = M("aztreonam", "2 g IV"), LEVO = M("levofloxacina", "750 mg IV u oral"), AZI = S("Azitromicina", "500 mg IV u oral", "500 mg cada 24 h, 3 días o más"), CLI = S("Clindamicina", "900 mg IV", "900 mg cada 8 h"), DOXI = S("Doxiciclina", "100 mg oral", "100 mg cada 12 h"), TMS = M("tmpsmx", "160/800 mg oral"), ASB = M("ampisul", "3 g IV"), LZD = S("Linezolid", "600 mg IV u oral", "600 mg cada 12 h");
const NOLE = "Si no hay aztreonam, decide con infectología.";
const mas = (o, xs) => (o.samr ? [...xs, VANCO] : xs);
const FOCOS = [
  { id: "neumonia", n: "Neumonía", ic: "resp", casos: [["amb", "Ambulatoria"], ["hosp", "Hospitalizada"], ["grave", "Grave"]], refs: [F.nac, F.nac25], esquema: (c, o) => {
    const q = [], notas = [];
    if (c === "amb") {
      if (o.alergia === "no") q.push(["Sin enfermedades crónicas", [M("amoxicilina", "1 g oral")], "O doxiciclina 100 mg cada 12 h."], ["Con enfermedades crónicas", [M("amoxiclav", "875/125 mg oral"), S("Azitromicina", "500 mg oral", "250 mg cada 24 h, días 2 a 5")], "O levofloxacina 750 mg al día, sola."]);
      else q.push(["Sin enfermedades crónicas", [DOXI]], ["Con enfermedades crónicas", [LEVO]]);
      notas.push("Crónicas: corazón, pulmón, hígado, riñón, diabetes, alcohol, cáncer o sin bazo.", "Duración: 3 a 5 días si ya está estable (ATS 2025).");
    } else {
      const g = c === "grave";
      if (o.alergia === "grave") q.push([g ? "Sin betalactámicos comunes" : "Sin betalactámicos", mas(o, g || o.pseudo ? [LEVO, AZT] : [LEVO]), g || o.pseudo ? NOLE : ""]);
      else if (o.pseudo) q.push(["Con riesgo de Pseudomonas", mas(o, [o.alergia === "no" ? PTZ : FEP, AZI]), o.alergia === "no" ? "O cefepime 2 g cada 8 h." : ""]);
      else q.push(["Betalactámico más macrólido", mas(o, [CTX, AZI]), `${o.alergia === "no" ? "O ampicilina sulbactam 3 g cada 6 h en vez de ceftriaxona. " : ""}${g ? "O cambia azitromicina por levofloxacina." : "O levofloxacina 750 mg al día, sola."}`]);
      if (g) notas.push("Corticoide: la ATS 2025 lo sugiere en neumonía grave, no si es por influenza (hidrocortisona 200 mg al día en los ensayos).");
      else notas.push("Corticoide: la ATS 2025 recomienda no darlo si no es grave.");
      notas.push("Influenza circulando: prueba y agrega oseltamivir 75 mg cada 12 h.", "Duración: 5 días si no es grave y está estable, incluso menos (mínimo 3); más si es grave, SAMR o Pseudomonas.");
    }
    return { q, notas }; } },
  { id: "orina", n: "Orina", ic: "renal", casos: [["cistitis", "Cistitis"], ["pielo", "Pielonefritis"], ["sepsis", "Con sepsis"]], refs: [F.uro, F.alergia], esquema: (c, o) => {
    if (c === "cistitis") return { q: [["Primera opción", [M("nitrofurantoina", "100 mg oral")], "Por 5 días."], ["Alternativas", [S("Fosfomicina", "3 g oral", "Una sola dosis"), TMS], "Trimetoprim sulfametoxazol por 3 días en mujer, solo si la resistencia local es menor de 20 % y no tiene alergia a sulfas."]], notas: ["Con fiebre, dolor en el flanco o sonda ya no es cistitis: elige pielonefritis.", "En hombre dura 7 días. Embarazo: evita trimetoprim sulfametoxazol y quinolonas."] };
    const s = c === "sepsis", q = [];
    if (o.alergia === "grave") q.push(["Sin betalactámicos comunes", s ? [AZT, M("amikacina", "15 a 20 mg/kg IV")] : [LEVO], s ? NOLE + " Levofloxacina si no la ha recibido hace poco." : "Si no ha recibido quinolona hace poco."]);
    else if (o.pseudo) q.push(["Con riesgo de resistencia", mas(o, [s ? MERO : o.alergia === "no" ? PTZ : FEP]), s ? "Sin antecedente de BLEE sirve cefepime 2 g o piperacilina tazobactam 4.5 g." : "Reserva el carbapenémico para sepsis."]);
    else q.push([s ? "Con sepsis, sin riesgo de resistencia" : "Sin sepsis", [CTX], s ? "O cefepime 2 g cada 8 h." : "O una quinolona si no la ha recibido hace poco. En casa: primera dosis de ceftriaxona y sigue oral según cultivo."]);
    return { q, notas: ["Resistencia: cultivo previo, antibiótico reciente (sobre todo quinolona) u hospitalización.", "Urocultivo antes. Imagen si hay sepsis, cálculo, obstrucción o no mejora: una vía urinaria infectada y obstruida se drena ya.", "Duración: 7 días en total, o 5 a 7 con quinolona, si mejora; también con bacteriemia por gramnegativos."] }; } },
  { id: "abdomen", n: "Abdomen", ic: "qx", casos: [["leve", "Leve o moderada"], ["grave", "Grave o de alto riesgo"]], refs: [F.sis, F.abd, F.ssc, F.alergia], esquema: (c, o) => {
    const g = c === "grave" || o.pseudo, q = [];
    if (o.alergia === "grave") q.push(["Sin betalactámicos comunes", g ? [AZT, METRO, VANCO] : [M("ciproiv", "400 mg IV"), METRO], g ? NOLE : "Según la resistencia local a quinolonas."]);
    else if (!g) q.push(["Primera opción", [CTX, METRO], "O ertapenem 1 g cada 24 h, solo. Cefazolina 2 g más metronidazol también es válida."]);
    else q.push(["Primera opción", mas(o, o.alergia === "no" ? [PTZ] : [FEP, METRO]), "Con BLEE previa o choque con riesgo de resistencia: meropenem 1 g cada 8 h, solo."]);
    return { q, notas: ["Controla el foco: cirugía o drenaje, idealmente en 24 horas y antes si está grave.", "Apendicitis, colecistitis, diverticulitis y peritonitis van aquí. Peritonitis espontánea del cirrótico: ceftriaxona 2 g al día más albúmina.", "Duración: 4 días después de controlar el foco."] }; } },
  { id: "piel", n: "Piel y tejidos blandos", ic: "dermatologia", casos: [["celulitis", "Celulitis sin pus"], ["pus", "Con pus o absceso"], ["grave", "Grave"], ["necro", "Necrosante"]], refs: [F.piel, F.alergia, F.ssc], esquema: (c, o) => {
    const q = [], a = o.alergia, notas = [];
    if (c === "celulitis") {
      if (a === "no") q.push(["Oral", mas(o, [M("cefalexina", "500 mg oral")])]); else q.push(["Oral", [S("Clindamicina", "300 a 450 mg oral", "300 a 450 mg cada 6 h")], a === "pen" ? "La cefalexina comparte cadena lateral con ampicilina: evítala si la alergia fue a ampicilina o amoxicilina." : ""]);
      q.push(["Intravenoso", a === "grave" ? [VANCO] : mas(o, [M("cefazolina", "2 g IV")]), a === "pen" ? "La cefazolina no comparte cadena lateral con las penicilinas." : ""]);
      notas.push("Duración: 5 días, y más si no ha mejorado.", "SAMR: trauma penetrante, infección previa, drogas inyectadas o respuesta inflamatoria.", "Eleva la pierna y trata la puerta de entrada, como la tiña.");
    } else if (c === "pus") {
      q.push(["Si necesita antibiótico", [TMS], "O doxiciclina 100 mg cada 12 h. Cubren SAMR."]); notas.push("Lo principal es drenar y tomar cultivo.", "Antibiótico si hay respuesta inflamatoria, celulitis extensa, inmunosupresión o si no mejora con el drenaje.");
    } else if (c === "grave") {
      q.push(["Amplio espectro", a === "grave" ? [VANCO, AZT, METRO] : a === "pen" ? [VANCO, FEP, METRO] : [VANCO, PTZ], a === "grave" ? NOLE : ""]); notas.push("Para inmunosuprimidos, signos sistémicos o falla del tratamiento oral.", "Dolor desproporcionado, bulas, crépito o hipotensión: piensa en infección necrosante.");
    } else {
      q.push(["Con cirugía urgente", a === "grave" ? [VANCO, AZT, METRO, CLI] : a === "pen" ? [VANCO, FEP, METRO, CLI] : [o.pseudo ? MERO : PTZ, VANCO, CLI], a === "grave" ? NOLE : "Linezolid 600 mg cada 12 h puede reemplazar a vancomicina y clindamicina."]); notas.push("El tratamiento es quirúrgico: no esperes imágenes ni el LRINEC para operar.", "La clindamicina frena las toxinas de estreptococo y clostridios.", "Estreptococo del grupo A confirmado: penicilina más clindamicina.");
    }
    return { q, notas }; } },
  { id: "meningitis", n: "Meningitis y encefalitis", ic: "neuro", casos: [["men", "Meningitis"], ["neuroqx", "Tras neurocirugía o trauma"], ["enc", "Encefalitis"]], refs: [F.mening, F.encef, F.alergia], esquema: (c, o) => {
    const ACI = M("aciclovir", "10 mg/kg IV"), CTX2 = { ...CTX, man: "2 g cada 12 h" }, DEXA = S("Dexametasona", "0.15 mg/kg IV", "cada 6 h por 4 días si es neumococo"), LIST = o.edad >= 50 || o.pseudo;
    const AMP = S("Ampicilina", "2 g IV", "2 g cada 4 h; con falla renal espáciala con farmacia"), TMI = { ...TMS, ini: "5 mg/kg de trimetoprim IV", man: "5 mg/kg cada 6 a 8 h; con depuración de 15 a 30, la mitad" }, MOXI = S("Moxifloxacina", "400 mg IV", "400 mg cada 24 h");
    if (c === "enc") return { q: [["Encefalitis", [ACI], "Suma el esquema de meningitis hasta descartarla."]], notas: ["PCR para herpes en el líquido; si es negativa y la sospecha sigue, repítela en 3 a 7 días.", "Hidrata: el aciclovir se cristaliza en el riñón."] };
    const q = c === "neuroqx" ? [["Con Pseudomonas y estafilococo", o.alergia === "grave" ? [VANCO, AZT] : [VANCO, FEP], o.alergia === "grave" ? NOLE : "O meropenem 2 g cada 8 h, o ceftazidima 2 g cada 8 h, en vez de cefepime."]]
      : [["Primero o a la vez", [DEXA], "10 a 20 minutos antes o con el antibiótico, no después."], ["Antibióticos", [VANCO, o.alergia === "grave" ? MOXI : CTX2, ...(LIST ? [o.alergia === "no" ? AMP : TMI] : [])], LIST ? `${o.alergia === "no" ? "Ampicilina" : "Trimetoprim sulfametoxazol"} por Listeria.` : "Desde los 50 años, o con inmunosupresión o alcoholismo, agrega ampicilina 2 g cada 4 h por Listeria."]];
    return { q, notas: ["No atrases el antibiótico por la tomografía ni la punción: hemocultivos y empieza.", "Tomografía antes de la punción si hay focalización, papiledema, convulsión nueva, Glasgow bajo o inmunosupresión.", "Meningococo: aislamiento por gotas 24 horas y profilaxis a los contactos."] }; } },
  { id: "sepsis", n: "Sepsis sin foco claro", ic: "sepsis", casos: [["sep", "Sepsis"], ["choque", "Choque séptico"]], refs: [F.ssc, F.vanco, F.alergia], esquema: (c, o) => {
    const q = [], ch = c === "choque";
    if (o.alergia === "grave") q.push(["Sin betalactámicos comunes", [AZT, VANCO, ...(o.pseudo ? [M("amikacina", "15 a 20 mg/kg IV")] : [])], NOLE]);
    else if (o.pseudo) q.push(["Con riesgo de resistencia", mas(o, [ch ? MERO : FEP]), ch ? "Sin BLEE previa sirve cefepime 2 g cada 8 h." : "Meropenem 1 g cada 8 h si tuvo BLEE."]);
    else q.push(["Con bajo riesgo de resistencia", mas(o, [ch ? FEP : CTX]), "La guía no nombra un antibiótico: esta es una propuesta según sus reglas."]);
    if (o.alergia === "no") q.push([`O en vez de ${(o.pseudo ? (ch ? MERO : FEP) : ch ? FEP : CTX).n.toLowerCase()}`, [PTZ], `Útil si el foco puede ser abdominal o necrosante: ya cubre anaerobios, no agregues metronidazol.${o.pseudo ? " No la uses si tuvo BLEE." : ""}${o.samr ? " Sigue con vancomicina." : ""}`]);
    q.push(["Si puede ser abdominal, ginecológico, necrosante o de cabeza y cuello", [METRO], "Agrégalo para anaerobios, salvo que ya lleve piperacilina tazobactam o meropenem."]);
    return { q, notas: [ch ? "Choque: antibiótico en la primera hora." : "Sepsis probable: en la primera hora. Solo posible y sin choque: investiga rápido y decide antes de 3 horas.", "La guía de 2026 sugiere no cubrir anaerobios, multirresistentes ni hongos si no hay factores de riesgo.", "Da la primera dosis en bolo y sigue el betalactámico en infusión prolongada.", "Hemocultivos antes, sin atrasar. Busca y controla el foco."] }; } },
];
const ALERGIAS = [["no", "Sin alergia"], ["pen", "Alergia a penicilina"], ["grave", "No puede recibir betalactámicos"]];
const NOTA_ALERGIA = { no: "", pen: "Con alergia a penicilina, incluso anafilaxia, la guía de 2022 acepta cefalosporinas de cadena lateral distinta (cefazolina, ceftriaxona, cefepime) y carbapenémicos.", grave: "Para Stevens-Johnson, necrólisis, DRESS, anemia hemolítica o anafilaxia a cefalosporina. El aztreonam no cruza, salvo con ceftazidima." };
/* Mantenimiento de un medicamento del esquema según la función renal; sin datos, el habitual. */
const seguir = (x, c, hd, p) => { const m = RENAL.find(y => y.id === x.id); if (!m) return { dosis: x.man, cambia: false }; if (x.man) return { dosis: x.man, cambia: false }; return c || hd ? renal(m, c?.cl ?? 0, hd, p) : { dosis: m.t[0][1], cambia: false }; };
return { POR_PESO, FUENTES_PESO, RENAL, GRUPOS_RENAL, FUENTES_RENAL, FOCOS, ALERGIAS, NOTA_ALERGIA, depurar, renal, seguir, obeso, ajustado, ideal };
})(typeof module === "undefined" ? { pesoIdeal } : require("./datos.js"));
if (typeof module !== "undefined") module.exports = Dosis;
