/* Patologías con sigla: [sigla, nombre completo, otras formas de buscarla].
   Los títulos de las notas quedan como "Nombre completo (SIGLA)" y el buscador acepta cualquiera de las formas.
   Las siglas con varios significados van en SOLO_BUSCAR: sirven para buscar, pero no completan títulos. */
const PATOLOGIAS = [
  ["TEP", "Tromboembolismo pulmonar", "tromboembolia pulmonar", "embolia pulmonar"], ["TVP", "Trombosis venosa profunda"], ["ETV", "Enfermedad tromboembólica venosa"],
  ["SCA", "Síndrome coronario agudo"], ["IAMCEST", "Infarto agudo de miocardio con elevación del ST", "stemi"], ["IAMSEST", "Infarto agudo de miocardio sin elevación del ST", "nstemi"], ["IAM", "Infarto agudo de miocardio", "infarto agudo del miocardio"],
  ["HTA", "Hipertensión arterial"], ["EAP", "Edema agudo de pulmón", "edema pulmonar agudo"], ["TSV", "Taquicardia supraventricular"], ["TPSV", "Taquicardia paroxística supraventricular"],
  ["ACV", "Ataque cerebrovascular", "accidente cerebrovascular", "ictus"], ["AIT", "Ataque isquémico transitorio"], ["HSA", "Hemorragia subaracnoidea"], ["TCE", "Trauma craneoencefálico", "traumatismo craneoencefálico"],
  ["EPOC", "Enfermedad pulmonar obstructiva crónica"], ["NAC", "Neumonía adquirida en la comunidad"], ["SDRA", "Síndrome de dificultad respiratoria aguda"],
  ["CAD", "Cetoacidosis diabética"], ["EHH", "Estado hiperosmolar hiperglucémico"], ["LRA", "Lesión renal aguda"], ["ERC", "Enfermedad renal crónica"], ["IVU", "Infección de vías urinarias", "infección urinaria", "infección del tracto urinario", "itu"],
  ["HVDA", "Hemorragia de vías digestivas altas", "hemorragia digestiva alta"], ["HVDB", "Hemorragia de vías digestivas bajas", "hemorragia digestiva baja"], ["EDA", "Enfermedad diarreica aguda", "diarrea aguda"],
  ["CID", "Coagulación intravascular diseminada"], ["PTT", "Púrpura trombocitopénica trombótica"], ["ITS", "Infección de transmisión sexual"], ["HPP", "Hemorragia posparto"],
];
const SOLO_BUSCAR = [["FA", "Fibrilación auricular"], ["IC", "Insuficiencia cardíaca", "falla cardíaca", "icc"], ["DM", "Diabetes mellitus"], ["HIC", "Hemorragia intracerebral"], ["HIC", "Hipertensión intracraneal"], ["EPI", "Enfermedad pélvica inflamatoria"]];
const llano = t => Array.from(t, c => { const x = c.normalize("NFD")[0].toLowerCase(); return x.length === c.length ? x : c; }).join(""); // sin tildes y con la misma longitud
const FORMAS_PAT = [...PATOLOGIAS, ...SOLO_BUSCAR].map(f => f.map(llano));
const limite = (t, f, i) => !/[a-z0-9ñ]/.test(t[i - 1] ?? "") && !/[a-z0-9ñ]/.test(t[i + f.length] ?? "");
const contiene = (t, f) => { for (let i = t.indexOf(f); i >= 0; i = t.indexOf(f, i + 1)) if (limite(t, f, i)) return true; return false; };

/* "Manejo de TEP" → "Manejo de tromboembolismo pulmonar (TEP)". Aplicarla dos veces no cambia nada. */
const ORDEN = PATOLOGIAS.map(([s, n]) => ({ s, n, ls: llano(s), ln: llano(n) }));
const POR_NOMBRE = [...ORDEN].sort((a, b) => b.n.length - a.n.length);
function tituloCompleto(t) {
  t = t.replace("Estado hiperosmolar (estado hiperosmolar hiperglucémico (EHH))", "Estado hiperosmolar (EHH)"); // título que guardó una versión anterior
  const p = llano(t), sola = t.replace(/[^\p{L}]/gu, "").length, hechas = new Set(); let out = "", i = 0;
  const larga = /\p{L}/u.test(t) && t === t.toUpperCase() && sola > 8;
  while (i < t.length) {
    const nom = POR_NOMBRE.find(x => p.startsWith(x.ln, i) && limite(p, x.ln, i));
    if (nom) { out += t.slice(i, i + nom.n.length); i += nom.n.length;
      if (!hechas.has(nom.s) && !contiene(p, nom.ls)) out += ` (${nom.s})`; hechas.add(nom.s); continue; }
    const sig = ORDEN.find(x => p.startsWith(x.ls, i) && limite(p, x.ls, i) && (t.startsWith(x.s, i) || sola === x.s.length));
    if (sig) { const inicio = !/[\p{L}\d]/u.test(t.slice(0, i));
      const explicada = i > 1 && t[i - 1] === "(" && t[i + sig.s.length] === ")"; // "Estado hiperosmolar (EHH)" ya está completo
      if (explicada || hechas.has(sig.s) || contiene(p, sig.ln)) out += t.slice(i, i + sig.s.length);
      else out += `${larga ? sig.n.toUpperCase() : inicio ? sig.n : sig.n[0].toLowerCase() + sig.n.slice(1)} (${sig.s})`;
      hechas.add(sig.s); i += sig.s.length; continue; }
    out += t[i++];
  }
  return out;
}
/* Busca todas las palabras; una sigla conocida equivale a su nombre y al revés. */
const ampliar = t => { const p = llano(t); return p + FORMAS_PAT.filter(f => f.some(x => contiene(p, x))).map(f => " | " + f.join(" | ")).join(""); };
const coincide = (texto, q) => { const p = ampliar(texto); return llano(q).split(/[^a-z0-9ñ]+/).filter(Boolean).every(w => FORMAS_PAT.some(f => f.includes(w)) ? contiene(p, w) : p.includes(w)); };
if (typeof module !== "undefined") module.exports = { PATOLOGIAS, tituloCompleto, coincide };
