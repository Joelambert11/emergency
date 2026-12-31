{
const $ = s => document.querySelector(s), V = $("#vista");
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const coma = t => String(t).replace(/\b0\.(\d+)/g, "0,$1").replace(/(\d)\.(\d{1,2})(?!\d)/g, "$1,$2");
/* Íconos de línea: por sistema, y sueltos. "libreta" es el de las libretas propias. */
const ICONOS = {
  peso: "M5 8h14l2 12H3L5 8ZM12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", frasco: "M9 3h6M10 3v4L7 11v9h10v-9l-3-4V3M7 15h10",
  alerta: "M12 4 3 20h18L12 4ZM12 10v5M12 17v1",
  hospital: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M3 21h18M6 11H4.500a1.500 1.500 0 0 0-1.500 1.500V21M18 11h1.500a1.500 1.500 0 0 1 1.500 1.500V21M12 6v5M9.500 8.500h5M10 21v-4.500h4V21",
  candado: "M6 11h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 11V7a4 4 0 0 1 8 0v4M12 15.500v2",
  calculo: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8.5 6h7v3h-7ZM8.5 13h.01M12 13h.01M15.5 13h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01",
  camara: "M4 7h3.500l1.500-2.500h6L16.500 7H20a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM12 9.500a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600",
  generales: "M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15a6 6 0 0 0 12 0v-3M20 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
  imagenes: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M12 6.5v11M7.5 10.5c1-1.6 2.7-2 4.5-1.5 1.8-.5 3.5-.1 4.5 1.5M7.5 15c1-1.6 2.7-2 4.5-1.5 1.8-.5 3.5-.1 4.5 1.5",
  psiquiatria: "M12 3v18M5 4v4a7 7 0 0 0 14 0V4M9 21h6",
  dermatologia: "M3 11h18v9H3ZM3 15.5c3-2 6 2 9 0s6 2 9 0M8 11c0-3 .5-5 2.5-7M15 11c0-2 .5-3.5 2-5",
  endocrinologia: "M10 12.5C9 8 8 5 6.5 5 4 5 3.5 10 4.5 14c.7 3 2.5 5 4 4.5 1.3-.4 1.5-2 1.5-3h4c0 1 .2 2.6 1.5 3 1.5.5 3.3-1.5 4-4.5 1-4 .5-9-2-9-1.5 0-2.5 3-3.5 7.5Z",
  infectologia: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 7V3M12 21v-4M7 12H3M21 12h-4M8.5 8.5 5.6 5.6M18.4 18.4l-2.9-2.9M8.5 15.5l-2.9 2.9M18.4 5.6l-2.9 2.9M11 3h2M11 21h2M3 11v2M21 11v2M10.5 11h.01M13.5 13.2h.01",
  oncologia: "M6.5 21 15 9.5a4 4 0 0 0 .5-4C15 3.8 13.5 3 12 3s-3 .8-3.5 2.5a4 4 0 0 0 .5 4L17.5 21",
  hematologia: "M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3ZM9 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM17.5 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17.5 16.9h.01",
  ortopedia: "M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z",
  otorrino: "M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4",
  urologia: "M4 2.5c0 4 1 5.5 3.5 6.5M20 2.5c0 4-1 5.5-3.5 6.5M10.5 22v-2.5C7 19 5 16.5 5 13.5 5 10 8 8 12 8s7 2 7 5.5c0 3-2 5.5-5.5 6V22M5.3 13c2-1.3 4.3 1.2 6.7 0s4.7 1.2 6.7 0",
  anest: "m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6",
  cardio: "M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7ZM3.2 12h6.3l.5-1 2 4.5 2-7 1.5 3.5h5.3",
  resp: "M9.5 8.5C9.5 6.5 8 6 6.8 7.2 4 10 2.5 14 2.5 17.5c0 3 2 3.5 4 2.5l2-1c.7-.4 1-1 1-1.8ZM14.5 8.5c0-2 1.5-2.5 2.7-1.3 2.8 2.8 4.3 6.8 4.3 10.3 0 3-2 3.5-4 2.5l-2-1c-.7-.4-1-1-1-1.8ZM12 3v8l-2.5 2M12 11l2.5 2",
  trauma: "M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM7 6v12M17 6v12M10.5 10.5h.01M13.5 10.5h.01M10.5 13.5h.01M13.5 13.5h.01",
  neuro: "M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-5 .4 2.5 2.5 0 0 1-2.9-3 3 3 0 0 1-.4-5.6A2.5 2.5 0 0 1 5 7a2.5 2.5 0 0 1 2-3 2.5 2.5 0 0 1 2.5-2ZM14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 5 .4 2.5 2.5 0 0 0 2.9-3 3 3 0 0 0 .4-5.6A2.5 2.5 0 0 0 19 7a2.5 2.5 0 0 0-2-3 2.5 2.5 0 0 0-2.5-2Z",
  qx: "M8.5 3v4.5C8.5 10 4 10.5 4 15.5 4 19 7 21 11 21c5.5 0 9-4 9-9 0-4-2-6.5-4.5-6.5S12 7.5 12 9.5M4 15.5c3-1.5 5 0 5.5 2",
  sepsis: "M12 2.7 17.7 8.3a8 8 0 1 1-11.4 0ZM8 14a4 4 0 0 0 4 4",
  renal: "M15 3c4 0 6 4 6 9s-2 9-6 9c-3 0-4-2-4-4 0-1.5 1-2.5 1-4s-1-3-1-5c0-3 1.5-5 4-5ZM12 13H7a3 3 0 0 0-3 3v5",
  via: "M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2",
  tox: "M10 2v7.5L4.7 19a2 2 0 0 0 1.8 3h11a2 2 0 0 0 1.8-3L14 9.5V2M8.5 2h7M7 16h10",
  gine: "M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1",
  palia: "M12 11.5 8.5 8A2.3 2.3 0 0 1 12 5a2.3 2.3 0 0 1 3.5 3ZM3 15l3-1.7c2-1 3.5 0 5 .7h2.5a1.5 1.5 0 0 1 0 3H10M14.7 16l4.3-2.5c1.5-.8 3 1 1.5 2.2L14 21H7l-4-1.5",
  vent: "M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM5.5 13c2 0 1.5-6 3.5-6s1.5 6 3.5 6 1.5-6 3.5-6 1 6 2.5 6M8 21h8M12 17v4",
  libreta: "M20 17H6a2 2 0 0 0 0 4h14V3H6a2 2 0 0 0-2 2v14M9 7.5h7",
  /* Íconos sueltos, de Lucide (licencia ISC). */
  esteto: "M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15a6 6 0 0 0 12 0v-3M18 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  estrella: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
  microscopio: "M6 18h8M3 22h18M14 22a7 7 0 1 0 0-14h-1M9 14h2M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2ZM12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3",
  corazon: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
  flor: "M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12 9.5a3.7 3.7 0 1 1 2.5 2.5a3.7 3.7 0 1 1-2.5 2.5a3.7 3.7 0 1 1-2.5-2.5a3.7 3.7 0 1 1 2.5-2.5",
  atardecer: "M12 9V3M15 6l-3 3-3-3M16 17a4 4 0 0 0-8 0M19.07 9.93l-1.41 1.41M2 17h2M20 17h2M22 21H2M4.93 9.93l1.41 1.41",
  cafe: "M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2",
  libretaMas: "M12 7v6M9 10h6M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",
  proc: "M9 3h6v4H9ZM15 5h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h3M9 14l2 2 4-4",
  ojo: "M2.1 12.3a1 1 0 0 1 0-.7 10.8 10.8 0 0 1 19.8 0 1 1 0 0 1 0 .7 10.8 10.8 0 0 1-19.8 0ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  farma: "m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7ZM8.5 8.5l7 7",
  escudo: "M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.500 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.500-1.200 6.200-2.700a1.200 1.200 0 0 1 1.600 0C14.500 3.800 17 5 19 5a1 1 0 0 1 1 1ZM9 12l2 2 4-4",
  cuadros: "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  renglones: "M4 6h.01M9 6h11M4 12h.01M9 12h11M4 18h.01M9 18h11",
  papelera: "M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 11v6M14 11v6",
  paro: "M19 14c1.500-1.500 3-3.200 3-5.500A5.500 5.500 0 0 0 16.500 3c-1.800 0-3 .5-4.500 2-1.500-1.500-2.700-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7ZM13 7.500 9.500 12.500h5L11 17.500",
  sonido: "M11 5 6 9H2v6h4l5 4ZM15.500 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13", mudo: "M11 5 6 9H2v6h4l5 4ZM16 9.500l5 5M21 9.500l-5 5",
  compas: "M8 3h8l4 18H4ZM12 14l5-8M6 14h12", deshacer: "M9 14 4 9l5-5M4 9h10.500a5.500 5.500 0 0 1 0 11H11",
  pegar: "M9 3h6v4H9ZM15 5h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h3M12 11v6M9.5 14.5 12 17l2.500-2.500",
  lapiz: "M21.2 6.8a2.8 2.8 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6L7 20.7a2 2 0 0 0 .8-.5ZM15 5l4 4",
  copia: "M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2",
  comparte: "M12 2v13M16 6l-4-4-4 4M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8",
  clip: "M13.2 7.8 6.6 14.4a2 2 0 0 0 2.8 2.8l8.4-8.4a4 4 0 1 0-5.6-5.7l-8.4 8.5a6 6 0 1 0 8.5 8.5l8.4-8.5",
  onda: "M2 12h4l3-8 6 16 3-8h4",
  tubo: "M14.5 2v17.5a2.5 2.5 0 0 1-5 0V2M8 2h8M9.5 14h5",
  controles: "M3 6h9M18 6h3M12 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 17h3M12 17h9M6 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  gota: "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7",
};
/* Ícono dentro de un texto, del tamaño de la letra. Sin nombre es decorativo. */
const linea = (id, nombre = "") => `<svg class="lin" viewBox="0 0 24 24" ${nombre ? `role="img" aria-label="${nombre}"` : `aria-hidden="true"`}><path d="${ICONOS[id]}"/></svg>`;
const guardar = (k, v) => { try { localStorage.setItem("urg-" + k, JSON.stringify(v)); return true; } catch { return false; } };
const cargar = (k, d) => { try { return JSON.parse(localStorage.getItem("urg-" + k)) ?? d; } catch { return d; } };
/* Se conserva en el dispositivo: favoritos, notas y anotaciones. Los datos del paciente viven solo en memoria. */
let fav = cargar("fav", []), notas = cargar("notas", [...PLANTILLAS, ...NOTAS_PROC]), anot = cargar("anot", {}), papelera = cargar("papelera", []);
let libretas = cargar("libretas", []), cuentas = null;
let ideas = cargar("ideas", []), idea = { id: "", t: "" }, docs = null; // apartado Ideas y documentos
let dilu = cargar("diluciones", {}); // mezclas propias de los goteos: { id de la herramienta: [cantidad, volumen] }
let lleno = {}, anti = { inr: "", q: "", ab: [] }; // espacios de las notas y pantalla de antídotos: solo en memoria
let gas = "", rep = "", repMay = cargar("rep-mayus", false);
let pac = {}, sel = {}, ext = {}, ruta = {}, borrar = null, reloj;
/* Mismos temas que la app Rutinas; "auto" es noche de 19:00 a 6:00. */
const COLORES = [["clasico", "Clásico", "gota"], ["lila", "Lila", "corazon"], ["rosa", "Rosa", "flor"], ["atardecer", "Atardecer", "atardecer"]], TEMAS = [["auto", "Automática"], ["dia", "Día"], ["noche", "Noche"]];
let apar = { color: "clasico", tema: "auto", vista: "a", ...cargar("aspecto", {}) };
const esNoche = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
const vestir = () => { const e = document.documentElement; e.dataset.color = apar.color; e.dataset.tema = apar.tema === "noche" || (apar.tema === "auto" && esNoche()) ? "noche" : "dia";
  $("[name=theme-color]").content = getComputedStyle(e).getPropertyValue("--bg").trim();
  const l = $("#luz"); l.title = e.dataset.tema === "noche" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"; l.setAttribute("aria-label", l.title); };
vestir(); setInterval(vestir, 60000); document.addEventListener("visibilitychange", vestir);
const aviso = t => { $("#aviso").textContent = t; clearTimeout(reloj); reloj = setTimeout(() => $("#aviso").textContent = "", 2600); };
const persistir = (k, v) => { const bien = guardar(k, v); if (!bien) aviso("No se pudo guardar en este dispositivo"); else if (["fav", "notas", "libretas", "anot", "papelera"].includes(k)) cuentas?.hubo(); };
/* El botón que copió queda destacado hasta que se use el otro o cambie el contenido. */
const copiar = async (t, b, nota = "") => { try { await navigator.clipboard.writeText(t); aviso("Copiado" + nota); if (b) { b.parentElement.querySelectorAll(".copia").forEach(x => x.setAttribute("aria-pressed", x === b)); } } catch { aviso("No se pudo copiar"); } };
/* Botón de copiar del encabezado: se copia tal cual. */
const HISTORIA = `SEXO: 
EDAD: 
MOTIVO CONSULTA: 
TIEMPO: 
SÍNTOMAS PRINCIPALES: 
SÍNTOMAS ASOCIADOS: 
MANEJO EN CASA: 
ACOMPAÑANTE: 
ANTECEDENTES: 
SIGNOS VITALES: 
PARACLÍNICOS DE INGRESO: 
EXAMEN FÍSICO DESTACADO: 
DIAGNÓSTICO: 
PLAN: `;
const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const estrella = id => `<button class="estrella" data-fav="${id}" aria-pressed="${fav.includes(id)}" aria-label="Favorito">${linea("estrella")}</button>`;
const lista = (cs, ico) => `<div class="lista">${cs.map(c => `<div class="fila${c.destaca ? " destacada" : ""}">${c.destaca || ico ? icono(c.destaca || c[ico]) : ""}<a href="#calc-${c.id}"><b>${c.n}</b><span class="mut">${c.sub}</span></a>${estrella(c.id)}</div>`).join("")}</div>`;
/* "gasesav" se unió con "gases": conserva su estrella y sus anotaciones. */
const unirGases = () => { fav = [...new Set(fav.map(id => id === "gasesav" ? "gases" : id))]; if (anot.gasesav) { const { gasesav, ...o } = anot; anot = { ...o, gases: o.gases && o.gases !== gasesav ? `${o.gases}\n\n${gasesav}` : gasesav }; } };
if (fav.includes("gasesav") || anot.gasesav) { unirGases(); guardar("fav", fav); guardar("anot", anot); }
/* La calculadora única de infusiones pasó a un goteo por fármaco. */
if (fav.includes("infusion") || anot.infusion) { fav = [...new Set(fav.map(id => id === "infusion" ? "g-norepinefrina" : id))]; if (anot.infusion) { const { infusion, ...o } = anot; anot = { ...o, "g-norepinefrina": [o["g-norepinefrina"], infusion].filter(Boolean).join("\n\n") }; } guardar("fav", fav); guardar("anot", anot); }
/* Vista de las pestañas: A, tarjetas compactas; B, lista. La elige cada persona con el botón junto a Ideas. xs = [{ h: enlace, ic: ícono, n: nombre, k: número de herramientas, d: destacada, ancha }] */
const cortes = n => n.replace("Dexmedetomidina", "Dexmede&shy;tomidina").replace("ecocardiografía", "ecocardio&shy;grafía").replace("craneoencefálico", "craneo&shy;encefálico").replace("Tromboembolismo", "Trombo&shy;embolismo");
/* Cada pestaña recuerda su propia vista; "vista" es la general de antes y sirve de punto de partida. */
const filaVm = (h, ic, n, sub) => `<div class="lista para"><div class="fila destacada">${icono(ic)}<a href="#${h}"><b>${n}</b><span class="mut">${sub}</span></a></div></div>`;
const pesta = () => location.hash.slice(1) || "inicio", enLista = () => (apar.vistas?.[pesta()] ?? apar.vista) === "b";
const rejilla = (xs, cl = "") => { const b = enLista(); return `<div class="sis${b ? " enlista" : cl && " " + cl}">${xs.map(x => `<a href="#${x.h}" class="${x.d ? "destacada " : ""}${x.d && !x.media || x.ancha ? "ancha" : ""}"${x.g >= 0 ? ` data-g="${x.g}"` : ""}>${icono(x.ic)}<b>${cortes(x.n)}</b>${x.k && (b || x.ancha) ? `<span>${x.k}${b ? "" : " herramientas"}</span>` : ""}</a>`).join("")}</div>`; };
/* Los medicamentos (goteos) viven solo en el Vademécum: ni sistemas, ni buscador, ni favoritos de Scores. */
const esMed = c => !!(c.goteo || c.med), DE_SCORES = CALCS.filter(c => !esMed(c));
const favs = (med = false) => fav.map(id => CALCS.find(c => c.id === id)).filter(c => c && esMed(c) === med);
/* Títulos: las palabras de enlace van finas para que resalten las importantes. */
const fino = t => esc(t).replace(/(?<= )(y|e|de|del|la|los|las|en|con|and) /g, "<i>$1</i>&nbsp;");
const titulo = (t, volver = true, ic = "") => { $("#titulo").innerHTML = (ic && linea(ic) + "&nbsp;") + fino(t); $("#volver").hidden = !volver; };

/* Pie de página: vive fuera de la vista, por eso sale en todas las páginas. */
$("#pie").innerHTML = `<p class="mut credito">Hecho con ${linea("corazon", "amor")} y ${linea("cafe", "café")} por Joe A. Lambert<br>Residente de Medicina de Urgencias, PUJ - HUSI ${linea("hospital", "hospital")}</p>`;
const icono = id => `<i class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONOS[id] ?? ICONOS.libreta}"/></svg></i>`;
const EN_PARA = "vent"; // sistema que vive en la pestaña Paraclínica y no en el inicio
const SCORES_VM = ["rass", "camicu", "vmrsbi", "rox", "berlin"]; // se usan en ventilación mecánica, pero no son del ventilador: van juntos en #scores-vm
/* Cálculos sueltos del ventilador, en el orden en que se usan desde la intubación: ver #calculos-vm. */
const PASOS_VM = [["1. Recién intubado: programa", ["vmvt", "vminicio", "vmpeep"]], ["2. Ya ventilado: mide y protege", ["vmdp", "vmpoder", "vmtiempo"]], ["3. Con los primeros gases: ajusta", ["vmajuste", "vmvr", "vmio", "vmri"]], ["4. Para trasladarlo", ["vmcil"]], ["5. Cuando empieza a respirar", ["vmesfuerzo"]], ["6. Para retirar el ventilador", ["vmfuga"]]];
const MARCA = `<span class="marca">${linea("esteto")} Emergencias<b class="n123">123</b></span>`;
const borrarPaciente = () => { hecho = {}; pac = {}; sel = {}; ext = {}; Paginas.nuevo(); ruta = {}; rep = ""; Ia.limpiar(); gas = ""; lleno = {}; anti = { inr: "", q: "", ab: [] }; pagina(); aviso("Datos del paciente borrados"); };
const suave = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
/* Peso en uso, siempre a la vista en el Vademécum. Desde los 30 minutos dice hace cuánto se puso y a las 2 horas se pone ámbar: puede ser de otro paciente. */
let kgDe = { v: "", t: 0 };
function pintarKg() {
  if ((pac.peso ?? "") !== kgDe.v) kgDe = { v: pac.peso ?? "", t: Date.now() };
  const b = $("#kg"), kg = leer(pac.peso, CAMPOS.peso[2], CAMPOS.peso[3]), m = Math.floor((Date.now() - kgDe.t) / 60000), h = Math.floor(m / 60);
  b.hidden = $("nav [aria-current]")?.hash !== "#farmacologia" || location.hash === "#oftalmologia"; b.classList.toggle("viejo", !!kg && m >= 120);
  if (!b.hidden) b.innerHTML = `${linea("peso")}${kg ? `<b>${String(kg).replace(".", ",")} kg</b>` : "Sin peso"}${!kg || m < 30 ? "" : ` puesto hace ${h ? `${h} h` : `${m} min`}`}`;
}
function cambiarPeso() {
  const d = document.createElement("dialog"), [, , a, z] = CAMPOS.peso; d.setAttribute("aria-labelledby", "conf-t");
  d.innerHTML = `${icono("peso")}<h2 id="conf-t">Peso en uso</h2><form><label>Peso real (kg)<input id="kg-n" inputmode="decimal" autocomplete="off" value="${esc(pac.peso ?? "")}"></label><p class="error" role="alert"></p><div class="acc">${pac.peso ? `<button type="button" value="borrar">Borrar peso</button>` : `<button type="button" value="no">Cancelar</button>`}<button class="pri">Guardar</button></div><div class="acc"><button type="button" value="todo">Es otro paciente: borrar todo</button></div></form>`;
  const pon = v => { if (v) pac.peso = v; else delete pac.peso; const y = scrollY; d.close(); pagina(); scrollTo(0, y); };
  d.addEventListener("click", ev => { const b = ev.target.closest("button"); if (ev.target === d || b?.value === "no") d.close(); else if (b?.value === "borrar") pon(""); else if (b?.value === "todo") { d.close(); borrarPaciente(); } });
  d.querySelector("form").addEventListener("submit", ev => { ev.preventDefault(); ev.stopPropagation(); const v = $("#kg-n").value.trim(); if (!leer(v, a, z)) { d.querySelector(".error").textContent = `Escribe un valor entre ${a} y ${z} kg.`; return; } kgDe.v = null; pon(v); });
  d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal(); $("#kg-n").select();
}
setInterval(pintarKg, 60000); document.addEventListener("visibilitychange", pintarKg);
/* Últimas herramientas abiertas, solo su nombre: los medicamentos no salen aquí porque viven en el Vademécum. */
const RECIENTES = 4, deRuta = h => h.startsWith("calc-") ? DE_SCORES.find(c => "calc-" + c.id === h) : h.startsWith("proc-") ? PROCS.find(c => "proc-" + c.id === h) : undefined;
const visto = h => { if (deRuta(h)) guardar("recientes", [h, ...cargar("recientes", []).filter(x => x !== h)].slice(0, RECIENTES)); };
const recientes = () => { const xs = cargar("recientes", []).map(h => [h, deRuta(h)]).filter(x => x[1]); return xs.length ? `<div class="recientes"><b>Recientes</b>${xs.map(([h, c]) => `<a href="#${h}">${c.n}</a>`).join("")}</div>` : ""; };
function inicio() {
  titulo("", false); $("#titulo").innerHTML = MARCA;
  V.innerHTML = `<div class="busca"><input id="buscar" type="search" placeholder="Buscar: dolor torácico, TEP, sepsis…" aria-label="Buscar calculadora"><button class="limpiar" data-limpiar>Limpiar</button></div><div id="hallado"></div>
  <div id="portada"><a class="favs" href="#favoritos"><b>${linea("estrella")} Favoritos</b><span>${favs().length || "Ninguno"}</span></a>${recientes()}<h2>Sistemas</h2>${rejilla(SISTEMAS.filter(s => s[0] !== EN_PARA).map(([id, n]) => ({ h: "sis-" + id, ic: id, n, k: DE_SCORES.filter(c => c.sis.includes(id)).length })))}</div>`;
}
function buscar(q) {
  const t = norm(q).split(/\s+/).filter(Boolean); $("#portada").hidden = !!t.length;
  const h = DE_SCORES.filter(c => { const s = norm([c.n, c.sub, c.tags, ...c.sis.map(i => SISTEMAS.find(x => x[0] === i)[1])].join(" ")); return t.every(w => s.includes(w)); });
  const ps = PROCS.filter(c => { const s = norm([c.n, c.sub, c.tags, "procedimiento"].join(" ")); return t.every(w => s.includes(w)); });
  const vd = t.length && enVade(t), px = Paginas.hallar(t, "scores"), mp = t.every(w => "modo rcp paro cardiaco reanimacion cardiopulmonar acls codigo azul fv asistolia aesp desfibrilar adrenalina".includes(w));
  $("#hallado").innerHTML = !t.length ? "" : `<h2>Resultados</h2>` + (h.length || ps.length || vd || mp || px ? px + (mp ? `<div class="lista para"><div class="fila">${icono("paro")}<a href="#paro"><b>Modo RCP</b><span class="mut">Cronómetro y registro de reanimación</span></a></div></div>` : "") + (ps.length ? listaProc(ps) : "") + (h.length ? lista(h) : "") + (vd ? `<div class="lista para"><div class="fila">${icono("farma")}<a href="#farmacologia" data-vade><b>Ver en Vademécum</b><span class="mut">Hay medicamentos con esta búsqueda</span></a></div></div>` : "") : `<p class="mut">Sin resultados.</p>`);
}
/* Desde el buscador de Scores solo se ofrece ir al Vademécum, con la misma búsqueda. */
let vadeQ = "";
const enVade = t => { const va = (...x) => { const s = norm(x.join(" ")); return t.every(w => s.includes(w)); }; return !!Paginas.hallar(t, "vade") || CALCS.some(c => esMed(c) && va(c.n, c.sub, c.tags, c.med ?? c.goteo.g, c.med ? "" : "goteo infusion")) || Farmacos.ANTIDOTOS.some(c => va(c.n, c.a, c.tags, "antidoto reversion")) || Oftalmo.LISTA.some(x => va(...x.slice(0, 4), "ojo oftalmico oftalmologia gotas")); };
const campo = (k, opc) => LISTAS[k] ? `<label>${LISTAS[k][0]}${opc ? ", opcional" : ""}<select id="p-${k}">${LISTAS[k][2] ? "" : `<option value="">Elegir</option>`}${LISTAS[k][1].map(o => `<option>${o}</option>`).join("")}</select></label>` : k === "sexo" ? `<label>Sexo<select id="p-sexo"><option value="">Elegir</option><option value="F">Femenino</option><option value="M">Masculino</option></select></label>`
  : `<label>${CAMPOS[k][0]}${opc ? ", opcional" : ""}${CAMPOS[k][1] ? ` (${CAMPOS[k][1]})` : ""}<input id="p-${k}" inputmode="decimal" autocomplete="off"></label>`;

/* Procedimientos: ver procedimientos.js. "hecho" guarda en memoria los renglones marcados. */
let hecho = {};
const listaProc = ps => `<div class="lista para">${[...ps].sort((a, b) => !!b.destaca - !!a.destaca || porNombre(a.n, b.n)).map(c => `<div class="fila${c.destaca ? " destacada" : ""}">${icono(c.ico)}<a href="#proc-${c.id}"><b>${c.n}</b><span class="mut">${c.sub}</span></a></div>`).join("")}</div>`;
/* Fuentes: un botón que despliega los enlaces. */
const fuentes = refs => `<details class="fuentes"><summary>Fuentes (${refs.length})</summary><ul>${refs.map(([t, u]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t}</li>`).join("")}</ul></details>`;
function procedimiento(c) {
  titulo(c.n); const m = hecho[c.id] ??= {};
  V.innerHTML = `<p class="mut">${c.sub}</p><div class="campos">${c.campos.map(k => campo(k)).join("")}</div><div id="proc-res" aria-live="polite"></div>` + coma(c.sec.map(([t, tipo, xs, niv], i) => `<section class="proc ${niv ?? ""}"><h2>${t}</h2>${tipo === "texto" ? `<ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul>`
    : xs.map((x, k) => `<label class="marca-paso"><input type="checkbox" data-hecho="${i}-${k}"${m[`${i}-${k}`] ? " checked" : ""}>${tipo === "pasos" ? `<b>${k + 1}</b>` : ""}<span>${x}</span></label>`).join("")}</section>`).join("")) +
    `<div class="acc centro"><button class="pri" data-hacer="${c.id}">${linea("lapiz")} Hacer la nota</button></div><div class="acc centro"><button data-desmarcar="${c.id}">Desmarcar todo</button><button data-nuevo="1">Limpiar datos</button></div>${c.sig.length ? `<h2>Herramientas relacionadas</h2>${lista(c.sig.map(id => CALCS.find(x => x.id === id)))}` : ""}
  <h2>Limitaciones</h2><p>${c.lim}</p>${fuentes(c.refs)}`;
  for (const k of c.campos) $("#p-" + k).value = pac[k] || ""; pintarProc(c);
}
function pintarProc(c) {
  const p = {}, mal = []; for (const k of c.campos) if (k === "sexo") p.sexo = pac.sexo || undefined; else { const [n, u, a, b] = CAMPOS[k], v = leer(pac[k], a, b); if (v === null) mal.push(`${n}: escribe un valor entre ${a} y ${b} ${u}.`); else p[k] = v; }
  const f = mal.length ? [] : c.calc(p);
  $("#proc-res").innerHTML = mal.length ? `<div class="res error"><p>${coma(mal.join(" "))}</p></div>` : f.length ? coma(`<div class="res info">${f.map(x => `<div class="dato"><b>${x[0]}</b><b>${x[1]}</b><span class="mut">${x[2]}</span></div>`).join("")}</div>`) : `<p class="mut">${c.pide}</p>`;
}

const mezclaDe = c => (dilu[c.id] ?? [c.goteo.masa, c.goteo.vol]).map(x => String(x).replace(".", ","));
/* Cálculo rápido (paneles.js): se recalcula con cada tecla y cada resultado tiene su nota editable. */
let tira = [], completo = {}; // herramientas abiertas en la vista completa
const enRapido = c => !!PANELES[c.id] && !completo[c.id];
const pestañas = c => PANELES[c.id] ? `<div class="ops vistas" role="group" aria-label="Vista"><button data-vista="r" aria-pressed="${enRapido(c)}">Cálculo rápido</button><button data-vista="c" aria-pressed="${!enRapido(c)}">${PANELES[c.id].tab}</button></div>` : "";
const llaveNota = (c, q) => `q-${c.id}-${q.id}`, notaDe = (c, q) => anot[llaveNota(c, q)] ?? q.nota;
const altoDe = e => { e.style.height = "auto"; e.style.height = e.scrollHeight + "px"; };
function rapido(c) {
  const p = PANELES[c.id], elegir = k => campo(k).replace(/<label>[^<]+/, m => m.replace("Modo ventilatorio", "Modo"));
  V.innerHTML = `${pestañas(c)}<div class="rapido">${c.lector ? `<details class="plegable pegar"><summary><b>Pegar resultado</b></summary><textarea id="g-txt" aria-label="Pega aquí el resultado"></textarea><p class="mut" id="g-leido" aria-live="polite"></p></details>` : ""}
  <div class="entradas"><div id="tira" aria-hidden="true"></div><div class="datos eligen n${p.lugar.length}">${p.lugar.map(elegir).join("")}</div>
  ${p.grupos.map(([t, cs]) => `<h3 class="grupo">${t}</h3><div class="datos">${cs.map(x => `<label>${x.n}<input id="${x.id}" inputmode="decimal" autocomplete="off" placeholder="${x.u}" aria-label="${x.n}${x.u ? `, ${x.u}` : ""}"></label>`).join("")}</div>`).join("")}
  </div><div class="acc centro"><button data-nuevo="1">Limpiar datos</button></div>
  <div id="res" aria-live="polite"></div>
  ${p.sec.map(([t, qs]) => `<h2>${t}</h2>${qs.map(q => `<section class="cuenta" id="q-${q.id}"><h3>${q.n}</h3><div class="oper"></div><p class="lee"></p><label class="nota"><textarea data-nq="${q.id}" rows="1" aria-label="Nota de ${q.n}" placeholder="Escribe tu nota"></textarea></label><button class="restaura" data-nqr="${q.id}" hidden>Volver a la nota original</button></section>`).join("")}`).join("")}
  </div>${c.sig ? `<h2>Continuar con los mismos datos</h2>${seguir(c)}` : ""}
  <h2>Mis anotaciones</h2><textarea id="anot" aria-label="Mis anotaciones" placeholder="Perlas, protocolo de tu servicio, dosis que usas…"></textarea><p class="mut">Tus notas se guardan en este dispositivo y van en la copia de seguridad. No escribas datos de pacientes.</p>
  <div class="ficha"><p><b>Limitaciones:</b> ${p.lim}</p></div>${fuentes([...p.refs, ...c.refs])}<div class="acc centro"><button data-fav="${c.id}" data-txt="1"></button></div>`;
  $("#anot").value = anot[c.id] ?? ""; if (c.lector) $("#g-txt").value = gas;
  for (const k of p.lugar) $("#p-" + k).value = pac[k] || LISTAS[k]?.[2] || "";
  for (const [, cs] of p.grupos) for (const x of cs) $("#" + x.id).value = (x.x ? ext[c.id] : pac)[x.k] ?? "";
  for (const [, qs] of p.sec) for (const q of qs) ponNota(c, q); tira = []; pintar(c);
}
function ponNota(c, q) { const e = V.querySelector(`[data-nq="${q.id}"]`); e.value = notaDe(c, q); altoDe(e); V.querySelector(`[data-nqr="${q.id}"]`).hidden = notaDe(c, q) === q.nota; }
const cuentaDe = (c, id) => PANELES[c.id].sec.flatMap(s => s[1]).find(q => q.id === id);
const datosPanel = c => calcularPanel(c.id, pac, { ...ext[c.id], ...c.hereda?.(ext[c.id], ext, pac) }, leer);
const conU = (q, v) => `${v}${q.u ? (q.u === "%" ? " %" : " " + q.u) : ""}`;
function pintarRapido(c) {
  const p = PANELES[c.id], z = datosPanel(c), activa = document.activeElement?.id, mal = z.mal.filter(x => x.id !== activa), e = c.id === "gases" && hayNum(z.d.ph) && hayNum(z.d.pco2) ? evaluar(c, {}, pac, datosExtra(c)) : null;
  for (const [, cs] of p.grupos) for (const x of cs) $("#" + x.id).classList.toggle("mal", mal.includes(x));
  const listos = p.sec.flatMap(s => s[1]).filter(q => z.res[q.id].v !== undefined);
  $("#res").innerHTML = coma(`${mal.length ? `<div class="res error"><p>${mal.map(x => `${x.n}: escribe un valor entre ${x.min} y ${x.max}${x.u ? " " + x.u : ""}.`).join("<br>")}</p></div>` : ""}${e?.res ? `<div class="res ${e.res.nivel} dx"><p class="t">${e.res.valor}</p><p>${e.res.titulo}</p></div>` : ""}
    ${listos.length ? p.sec.map(([t, qs]) => [t, qs.filter(q => listos.includes(q))]).filter(x => x[1].length).map(([t, qs]) => `<h3 class="grupo">${t}</h3><div class="fichas">${qs.map(q => `<button data-ir="q-${q.id}" class="${z.res[q.id].nivel}"><span>${q.n.replace(/ \(.*/, "")}</span><b>${z.res[q.id].v}</b><small>${q.u}</small></button>`).join("")}</div>`).join("") : `<p class="mut centrado">Escribe los datos que tengas: cada resultado aparece solo.</p>`}
    ${z.avisos.length ? `<ul class="avisos">${z.avisos.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}${p.reporte && listos.length ? `<h3 class="grupo">Reporte para la historia</h3><p class="parrafo">${p.reporte(z)}</p>` : ""}${listos.length ? `<div class="acc centro"><button class="copia" data-copia="n">Copiar normal</button><button class="copia" data-copia="m">Copiar en MAYÚSCULAS</button></div>` : ""}`);
  /* Tira fija sobre las casillas: lo que acaba de cambiar va primero, para verlo con el teclado abierto. */
  const antesT = new Map(tira.map(x => [x[0], x[1]])), ahora = listos.map(q => [q.id, z.res[q.id].v, q]), cambio = ahora.filter(x => antesT.get(x[0]) !== x[1]), resto = tira.filter(x => ahora.some(y => y[0] === x[0] && y[1] === x[1])); tira = [...cambio, ...resto];
  $("#tira").innerHTML = coma(tira.map(([id, v, q]) => `<span class="${z.res[id].nivel}">${q.n.replace(/ \(.*/, "")} <b>${conU(q, v)}</b></span>`).join("")) || "<p>Los resultados aparecen aquí a medida que escribes</p>"; if (cambio.length) $("#tira").scrollLeft = 0;
  for (const [, qs] of p.sec) for (const q of qs) { const s = $("#q-" + q.id), y = z.res[q.id]; s.className = `cuenta ${y.nivel} ${y.v === undefined ? "falta" : ""}`;
    s.querySelector(".oper").innerHTML = coma(enGrupos([...y.op, "=", null]).map(g => `<span class="g">${g.map(t => t === null ? `<span class="v sale"><small>${q.u || "Resultado"}</small><b>${y.v ?? "?"}</b></span>` : typeof t === "string" ? (/^\d/.test(t) ? `<span class="v fijo"><b>${t}</b></span>` : `<i>${t}</i>`) : `<span class="v${t[1] === undefined ? " vacio" : ""}"><small>${t[0]}</small><b>${t[1] ?? "?"}${t[2] && t[1] !== undefined ? " " + t[2] : ""}</b></span>`).join("")}</span>`).join(""));
    s.querySelector(".lee").textContent = coma(y.t); }
}
/* Cada número va con el signo que lo precede y el paréntesis que lo cierra, para que un salto de renglón no los separe. */
const enGrupos = op => { const gs = []; let g = []; for (const t of op) { if (t === ")") { gs.at(-1).push(t); continue; } g.push(t); if (!/^[^\d]$/.test(t ?? "r1")) { gs.push(g); g = []; } } return gs; };
const seguir = c => `<div class="seguir">${c.sig.map(id => CALCS.find(x => x.id === id)).map(x => `<a href="#calc-${x.id}">${x.n}</a>`).join("")}</div>`; // solo nombres, para que ocupe poco
const hayNum = v => v !== undefined && v !== null;
const textoRapido = c => { const p = PANELES[c.id], z = datosPanel(c); if (p.reporte) return p.reporte(z); return coma(p.sec.map(([t, qs]) => { const l = qs.filter(q => z.res[q.id].v !== undefined).map(q => `- ${q.n}: ${conU(q, z.res[q.id].v)}`); return l.length ? `${t}\n${l.join("\n")}` : ""; }).filter(Boolean).join("\n\n")); };
function calculadora(c) {
  titulo(c.n);
  sel[c.id] ??= {}; ext[c.id] ??= c.conc ? Object.fromEntries(c.conc.map(d => [d.id, d.conc ?? ""])) : {}; if (c.goteo && ext[c.id].masa === undefined) [ext[c.id].masa, ext[c.id].vol] = mezclaDe(c);
  if (enRapido(c)) return rapido(c);
  const md = esMed(c), limpia = c.campos.length || c.extra || c.items.length ? `<div class="acc"><button data-nuevo="1">Limpiar datos</button></div>` : ""; // en medicamentos la dosis va primero y la ficha al final
  let extra = "";
  const cajaExtra = e => `<label>${e.n}${e.u ? ` (${e.u})` : ""}${e.ops ? `<select id="x-${e.id}"><option value="">Elegir</option>${e.ops.map(o => `<option>${o}</option>`).join("")}</select>` : `<input id="x-${e.id}" inputmode="decimal" autocomplete="off">`}</label>`;
  if (c.extra && !c.grupos) extra = `<div class="campos">${c.extra.map(cajaExtra).join("")}</div>`;
  const cajas = c.grupos ? c.grupos.map(([t, ks]) => `<h3 class="grupo">${t}</h3><div class="campos">${ks.map(k => { const e = c.extra.find(x => x.id === k); return e ? cajaExtra(e) : campo(k); }).join("")}</div>`).join("") + (c.goteo ? `<div class="acc" id="g-mezcla"></div>` : "") : "";
  if (c.conc) extra = `<h2 id="conc">Concentraciones (mg/mL)</h2><div class="campos">${c.conc.map(d => `<label>${d.n}<input id="x-${d.id}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><label class="check"><input type="checkbox" id="x-ok">Las comparé con las ampollas que tengo</label>`;
  V.innerHTML = `${pestañas(c)}<p class="mut">${c.sub}</p>${md ? c.conc ? "" : dosisD(c) : ficha(c)}
  ${c.lector ? `<label>Pega aquí el resultado, o llena los datos<textarea id="g-txt"></textarea></label><p class="mut" id="g-leido" aria-live="polite"></p>` : ""}
  ${cajas || c.campos.length ? cajas || `<div class="campos">${c.campos.map(k => campo(k, !c.libre && c.opc?.includes(k))).join("")}</div>` : ""}${md ? "" : limpia + extra}
  ${c.items.map((i, n) => i.casilla ? `${c.items[n - 1]?.casilla === i.casilla ? "" : `<h3 class="grupo">${i.casilla}</h3>`}<label class="check casilla"><input type="checkbox" data-casilla="${i.id}"><span>${i.txt}</span></label>` : `<fieldset data-item="${i.id}"><legend>${i.txt}<small></small></legend>${i.nota ? `<p class="mut">${i.nota}</p>` : ""}<div class="ops">${i.ops.map((o, k) => `<button data-i="${i.id}" data-k="${k}">${o[1]}${o[0] === null ? "" : ` (${coma(o[0])})`}</button>`).join("")}</div></fieldset>`).join("")}
  <div id="res" aria-live="polite"></div>
  ${md ? `${extra}<div id="res-notas"></div>${limpia}${c.conc ? dosisD(c) : ""}${ficha(c)}` : ""}
  ${c.sig ? `<h2>Continuar con los mismos datos</h2>${seguir(c)}` : ""}
  <h2>Mis anotaciones</h2><textarea id="anot" aria-label="Mis anotaciones" placeholder="Perlas, protocolo de tu servicio, dosis que usas…"></textarea><p class="mut">Se guardan en este dispositivo. No escribas datos de pacientes.</p>
  ${fuentes([...c.refs, ...(Posologia.REFS[c.id] ?? [])])}<div class="acc centro"><button data-fav="${c.id}" data-txt="1"></button></div>`;
  $("#anot").value = anot[c.id] ?? "";
  for (const k of c.campos) $("#p-" + k).value = pac[k] || LISTAS[k]?.[2] || "";
  if (c.lector) $("#g-txt").value = gas;
  V.querySelectorAll("[id^=x-]").forEach(e => { const v = ext[c.id][e.id.slice(2)]; if (e.type === "checkbox") e.checked = !!v; else e.value = v ?? ""; });
  pintar(c);
}
/* Utilidad, población y limitaciones arriba; si la limitación es larga, queda plegada. */
/* Dosis habituales de un medicamento: un desplegable, o a la vista si es una sola. El peso escrito agrega la cantidad. */
const pintarPos = c => { const e = $("#pos"), kg = leer(pac.peso, 20, 350); if (e) e.innerHTML = coma(Posologia.filas(Posologia.MED[c.id], kg || undefined)); };
const dosisD = c => Posologia.MED[c.id] ? `<div class="ficha"><details class="dosis-d"><summary>Dosis habituales</summary><div id="pos"></div></details></div>` : "";
/* Avisos de medicamentos que evitan un error grave: van en recuadro ámbar y no en la lista. Se reconocen por cómo empiezan. */
const ALERTAS = ["Lee la concentración del frasco", "No la uses con hiperkalemia", "No uses succinilcolina", "Dura más de 30 minutos", "No esperes a que actúe", "Mira si tu bomba", "Con falla renal reduce la dosis", "Con falla renal hay riesgo", "Contraindicado con deficiencia de G6PD", "Contraindicada con anuria", "Evítala si tomó sildenafil", "Riesgo de intoxicación por cianuro", "Evítalo con asma", "Evítalo con fracción", "No superes 4 mg/kg/h", "Cetoacidosis: 0.1 U/kg/h. No empieces", "Solo para intoxicación por betabloqueador", "Solo la presentación para uso IV", "Revisa la dosis, la unidad y la mezcla",
  /* antídotos */ "El andexanet se retiró", "Puede causar hipotensión, bradicardia y anafilaxia", "La ampolla en Colombia viene en unidades", "No lo uses en sobredosis desconocida", "Descontamina al paciente y protégete", "Dilúyelo en dextrosa al 5 %, no", "En paro usa dosis pequeñas de adrenalina", "Rápido causa hipotensión", "No lo combines con calcioantagonistas",
  /* antibióticos */ "Embarazo: evita trimetoprim", "Una vía urinaria infectada y obstruida", "Dolor desproporcionado, bulas", "El tratamiento es quirúrgico", "No atrases el antibiótico", "Choque: antibiótico en la primera hora", "Hidrata: el aciclovir"];
const esAlerta = x => ALERTAS.some(a => x.startsWith(a)), alertas = xs => xs.length ? `<div class="alerta" role="note">${linea("alerta")}<div>${xs.map(x => `<p>${x}</p>`).join("")}</div></div>` : "";
const ficha = c => { const u = USOS[c.id], dato = (t, x) => `<p><b>${t}</b> ${x}</p>`; return `<div class="ficha">${u ? dato("Para qué sirve:", u[0]) + dato("En quién:", u[1]) : ""}${c.como ? dato("Cómo medirlo:", c.como) : ""}${c.lim.length > 220 ? `<details><summary>Limitaciones</summary><p>${c.lim}</p></details>` : dato("Limitaciones:", c.lim)}</div>`; };
/* Solo estos resultados son textos que vale la pena pegar en la historia. */
const LARGAS = ["gases", "ecohemo", "vmpanel", "rsi"];
const datosExtra = c => { if (c.goteo) { const { dosis, ml, de, ...x } = ext[c.id] ?? {}; return de === "ml" ? { ...x, ml } : { ...x, dosis }; } if (c.extra) return { ...ext[c.id], ...c.hereda?.(ext[c.id], ext, pac) }; const o = { ...ext[c.id] }; for (const k in o) if (k !== "ok") { const n = leer(o[k], 1e-6, 1e6); o[k] = n ?? undefined; } return o; };
const resumen = (c, e) => coma([`${c.n}: ${e.res.valor}${e.res.unidad.startsWith("/") ? "" : " "}${e.res.unidad}`.trim() + ".", e.res.titulo + ".",
  ...c.items.map(i => `- ${i.txt}: ${i.ops[e.idx[i.id]][1]}`), ...(c.goteo ? e.res.filas.slice(0, 2) : e.res.filas ?? []).map(f => f.length < 2 ? `\n${f[0]}` : `- ${f[0]}: ${f[1]}${c.tipo ? ` (${f[2]})` : ""}`)].join("\n"));

function pintar(c) {
  const bf = V.querySelector("[data-txt]"), es = fav.includes(c.id); bf.classList.toggle("es-fav", es); bf.innerHTML = linea("estrella") + (es ? " En favoritos" : " Agregar a favoritos");
  if (enRapido(c)) return pintarRapido(c);
  if (c.tipo === "algoritmo") return algoritmo(c);
  const e = evaluar(c, sel[c.id], pac, datosExtra(c));
  for (const i of c.items) if (i.casilla) V.querySelector(`[data-casilla="${i.id}"]`).checked = e.idx[i.id] === 1; else { V.querySelector(`[data-item="${i.id}"] small`).textContent = e.auto[i.id] ? "según los datos" : ""; V.querySelectorAll(`[data-i="${i.id}"]`).forEach(b => b.setAttribute("aria-pressed", e.idx[i.id] === +b.dataset.k)); }
  if (Posologia.MED[c.id]) pintarPos(c);
  if (c.goteo) pintarGoteo(c, e);
  const md = esMed(c), con = e.res?.conducta ?? [], ul = xs => xs.length ? `<ul>${xs.map(x => `<li>${x}</li>`).join("")}</ul>` : "";
  if (md) $("#res-notas").innerHTML = !e.error.length && con.some(x => !esAlerta(x)) ? coma(`<div class="ficha"><b>Ten en cuenta</b>${ul(con.filter(x => !esAlerta(x)))}</div>`) : "";
  $("#res").innerHTML = e.error.length ? `<div class="res error">${e.error.map(x => `<p>${x}</p>`).join("")}</div>`
    : !e.res ? `<div class="res"><p><b>Falta para calcular:</b> ${e.falta.join(", ")}.</p>${c.goteo ? coma(tablaRapida(c, evaluar(c, {}, pac, { ...datosExtra(c), ml: undefined, dosis: String(c.goteo.pasos[0]) }).res?.filas)) : ""}</div>`
    : coma(`<div class="res ${e.res.nivel}"><div class="n${/[a-z]{4}/i.test(e.res.valor) ? " txt" : ""}">${e.res.valor} <small>${e.res.unidad}</small></div><p class="t">${e.res.titulo}</p>${c.goteo ? alertas(con.filter(esAlerta)) : c.conc && !ext[c.id].ok ? `<button class="ir-conc" data-conc>${linea("frasco")} Confirma ${c.conc.length > 1 ? "las concentraciones" : "la concentración"} para ver mL</button>` : ""}${(c.goteo ? e.res.filas.slice(0, 2) : e.res.filas ?? []).map(f => f.length < 2 ? `<h3 class="grupo">${f[0]}</h3>` : `<div class="dato${f[3] ? " mal" : ""}"><b>${f[0]}</b><b>${f[1]}</b><span class="mut">${f[2]}</span></div>`).join("")}${c.goteo ? tablaRapida(c, e.res.filas) : ""}${md ? "" : ul(con)}${c.goteo || LARGAS.includes(c.id) ? `<div class="acc"><button class="copia" data-copia="n">Copiar normal</button><button class="copia" data-copia="m">Copiar en MAYÚSCULAS</button></div>` : ""}</div>${md && !c.goteo ? alertas(con.filter(esAlerta)) : ""}`);
}
/* Tabla rápida de los goteos: cada fila es un botón que pone esa dosis. Con el peso y la mezcla ya se puede tocar, sin escribir la dosis. */
const tablaRapida = (c, filas) => { if (!filas) return ""; const x = ext[c.id], hoy = x.de === "ml" ? undefined : leer(x.dosis, 1e-4, 1e5); return `<h3 class="grupo">Tabla rápida: toca una dosis</h3>${filas.slice(3).map((f, i) => { const p = c.goteo.pasos[i]; return `<button class="paso" data-paso="${p}" aria-pressed="${p === hoy}"><b>${f[0]}</b><b>${f[1]}</b></button>`; }).join("")}`; };
/* Goteo: la casilla que no se escribió muestra el resultado, para leer dosis y velocidad a la vez. */
function pintarGoteo(c, e) {
  const x = ext[c.id], otro = x.de === "ml" ? "dosis" : "ml"; x[otro] = e.res ? String(e.res.valor).replace(".", ",") : ""; $("#x-" + otro).value = x[otro];
  const std = [c.goteo.masa, c.goteo.vol], hoy = [leer(x.masa, 0.01, 1e6), leer(x.vol, 1, 5000)], mia = dilu[c.id], igual = (a, b) => !!b && a[0] === b[0] && a[1] === b[1];
  $("#g-mezcla").innerHTML = (hoy.every(Boolean) && !igual(hoy, mia ?? std) ? `<button data-mezcla="guardar">Guardar como mi mezcla</button>` : "") + (mia || !igual(hoy, std) ? `<button data-mezcla="estandar">Volver a la estándar</button>` : "") + `<span class="mut">${igual(hoy, mia) ? "Es tu mezcla guardada." : igual(hoy, std) ? `${c.goteo.propia ? "Mezcla de los ensayos" : "Concentración estándar de ASHP"}: compárala con la de tu servicio.` : ""}</span>`;
}
function mezclar(c, que) {
  const x = ext[c.id]; dilu = { ...dilu }; if (que === "guardar") dilu[c.id] = [leer(x.masa, 0.01, 1e6), leer(x.vol, 1, 5000)]; else { delete dilu[c.id]; [x.masa, x.vol] = mezclaDe(c); $("#x-masa").value = x.masa; $("#x-vol").value = x.vol; }
  persistir("diluciones", dilu); pintar(c); aviso(que === "guardar" ? "Mezcla guardada en este dispositivo" : "Mezcla estándar");
}
/* Pestaña Vademécum */
function farmacologia() {
  titulo("Vademécum", false, "farma");
  V.innerHTML = `<div class="busca"><input id="buscar-vade" type="search" placeholder="Buscar: norepinefrina, opioides…" aria-label="Buscar en el vademécum" autocomplete="off"><button class="limpiar" data-limpiar>Limpiar</button></div><div id="vade-res"></div>`; const q = vadeQ; vadeQ = ""; $("#buscar-vade").value = q; pintarVade(q);
}
/* Sin texto muestra todo por grupos; con texto, los goteos y antídotos que coinciden. */
function pintarVade(q) {
  const t = norm(q).split(/\s+/).filter(Boolean), va = (...x) => { const s = norm(x.join(" ")); return t.every(w => s.includes(w)); }, tarjeta = c => ({ h: "calc-" + c.id, ic: "farma", n: c.n, g: Farmacos.GRUPOS.indexOf(c.med ?? c.goteo.g) }); // g: color del grupo
  const gs = CALCS.filter(c => esMed(c) && va(c.n, c.sub, c.tags, c.med ?? c.goteo.g, c.med ? "" : "goteo infusion")).sort((a, b) => porNombre(a.n, b.n)), as = t.length ? Farmacos.ANTIDOTOS.filter(c => va(c.n, c.a, c.tags, "antidoto reversion")) : [], of = t.length ? Oftalmo.LISTA.filter(x => va(...x.slice(0, 4), "ojo oftalmico oftalmologia gotas")) : [];
  $("#vade-res").innerHTML = !t.length ? `<div class="para">${rejilla([...Paginas.VADE, { h: "antidotos", ic: "escudo", n: "Reversión y antídotos", k: Farmacos.ANTIDOTOS.length, d: true, media: true }], "cuatro")}</div>` + (favs(true).length ? `<h2>Favoritos</h2>${rejilla(favs(true).sort((a, b) => porNombre(a.n, b.n)).map(tarjeta))}` : "") + Farmacos.GRUPOS.map(g => `<h2>${fino(g)}</h2>${rejilla(gs.filter(c => (c.med ?? c.goteo.g) === g).map(tarjeta))}`).join("") + `<div class="para al-final">${rejilla([{ h: "oftalmologia", ic: "ojo", n: "Oftalmología", k: Oftalmo.LISTA.length, d: true }])}</div>`
    : Paginas.hallar(t, "vade") + (gs.length ? `<h2>Medicamentos</h2>${rejilla(gs.map(tarjeta))}` : "") + (as.length ? `<h2>Antídotos</h2><div class="lista">${as.map(c => `<div class="fila"><a href="#antidotos-${c.id}"><b>${c.n}</b><span class="mut">${c.a}</span></a></div>`).join("")}</div>` : "") + (of.length ? `<h2>Oftalmología</h2>${tarjetasOjo(of)}` : "") || `<p class="mut">Sin resultados.</p>`;
}
/* Vademécum de oftalmología: ojo, frecuencia, días y cantidad llenan todas las fórmulas; viven en memoria. */
let ojo = { q: "" };
const tarjetasOjo = l => l.map(m => { const k = Oftalmo.LISTA.indexOf(m); return `<details class="plegable antidoto"><summary><b>${m[1]}</b><span>${m[3]}${m[2] ? ". " + m[2] : ""}</span></summary><p><b>Dosis habitual:</b> ${Posologia.ojo(m)}</p>${Oftalmo.formulas(m, ojo).map(([t, f], i) => `<div class="formula">${t ? `<b>${t}</b>` : ""}<p>${esc(f)}</p><div class="acc"><button class="copia" data-formula="${k}-${i}">Copiar fórmula</button></div></div>`).join("")}${Oftalmo.AVISO[m[0]] ? `<p class="mut">${Oftalmo.AVISO[m[0]]}</p>` : ""}</details>`; }).join("");
function oftalmologia() {
  titulo("Oftalmología", true, "ojo");
  V.innerHTML = `<div class="busca"><input id="ojo-q" type="search" placeholder="Buscar: moxifloxacino, Systane…" aria-label="Buscar medicamento oftálmico" autocomplete="off"><button class="limpiar" data-limpiar>Limpiar</button></div><div class="campos"><label>Ojo<select data-ojo="ojo"><option value="">Elegir</option><option value="ojo derecho">Derecho</option><option value="ojo izquierdo">Izquierdo</option><option value="ambos ojos">Ambos</option></select></label>${[["horas", "Cada (horas)"], ["dias", "Días"], ["frascos", "Cantidad"]].map(([k, n]) => `<label>${n}<input data-ojo="${k}" inputmode="numeric" maxlength="3" autocomplete="off"></label>`).join("")}</div><div id="ojo-res"></div>`;
  $("#ojo-q").value = ojo.q; V.querySelectorAll("[data-ojo]").forEach(e => { e.value = ojo[e.dataset.ojo] ?? ""; }); pintarOjo();
}
function pintarOjo() {
  const ab = [...V.querySelectorAll("#ojo-res details[open] [data-formula]")].map(b => b.dataset.formula.split("-")[0]), t = norm(ojo.q).split(/\s+/).filter(Boolean), l = Oftalmo.LISTA.filter(x => { const s = norm(x.slice(0, 4).join(" ")); return t.every(w => s.includes(w)); });
  $("#ojo-res").innerHTML = Oftalmo.GRUPOS.map(g => { const x = l.filter(m => m[0] === g); return x.length ? `<h2>${g}</h2>${tarjetasOjo(x)}` : ""; }).join("") || `<p class="mut">Sin resultados.</p>`;
  V.querySelectorAll("#ojo-res details").forEach(e => { if (ab.includes(e.querySelector("[data-formula]").dataset.formula.split("-")[0])) e.open = true; });
}
function antidotos(id) {
  titulo("Reversión y antídotos", true, "escudo"); if (id) { anti.q = ""; anti.ab = [id]; }
  V.innerHTML = `<div class="campos">${campo("peso", true)}<label>INR, si toma warfarina<input id="ant-inr" inputmode="decimal" autocomplete="off"></label></div><label>Buscar<input id="ant-q" type="search" placeholder="Opioides, naloxona, warfarina…" autocomplete="off"></label><div id="ant-res"></div>`;
  $("#p-peso").value = pac.peso ?? ""; $("#ant-inr").value = anti.inr; $("#ant-q").value = anti.q; pintarAntidotos();
  if (id) V.querySelector(`[data-ant="${id}"]`)?.scrollIntoView({ block: "start" });
}
function pintarAntidotos() {
  const kg = leer(pac.peso, CAMPOS.peso[2], CAMPOS.peso[3]), inr = leer(anti.inr, 0.5, 20), t = norm(anti.q).split(/\s+/).filter(Boolean);
  const mal = [kg === null && `Peso: escribe un valor entre ${CAMPOS.peso[2]} y ${CAMPOS.peso[3]} kg.`, inr === null && "INR: escribe un valor entre 0,5 y 20."].filter(Boolean);
  const hay = Farmacos.ANTIDOTOS.filter(c => { const s = norm([c.n, c.a, c.tags].join(" ")); return t.every(w => s.includes(w)); });
  const ver = c => `<details class="plegable antidoto" data-ant="${c.id}"${anti.ab.includes(c.id) || hay.length === 1 ? " open" : ""}><summary><b>${c.n}</b><span>${c.a}</span></summary>${coma(c.d(kg ?? undefined, inr ?? undefined).map(x => `<div class="dato"><b>${x[0]}</b><b>${x[1]}</b><span class="mut">${x[2]}</span></div>`).join("") + alertas(c.notas.filter(esAlerta)) + (c.notas.every(esAlerta) ? "" : `<ul>${c.notas.filter(x => !esAlerta(x)).map(x => `<li>${x}</li>`).join("")}</ul>`))}${c.calc ? `<p><a href="#calc-${c.calc}">Abrir ${CALCS.find(x => x.id === c.calc).n}</a></p>` : ""}${fuentes(c.refs)}</details>`;
  $("#ant-res").innerHTML = (mal.length ? `<div class="res error">${mal.map(x => `<p>${x}</p>`).join("")}</div>` : `<p class="mut">${kg ? `Dosis para ${String(kg).replace(".", ",")} kg.` : "Sin peso verás la dosis por kilo."}</p>`) + (Farmacos.GRUPOS_ANT.map(g => { const xs = hay.filter(c => c.g === g); return xs.length ? `<h2>${g}</h2>${xs.map(ver).join("")}` : ""; }).join("") || `<p class="mut">Sin resultados.</p>`);
}
/* Un gas pegado reemplaza al anterior: lo que no traiga queda vacío para no mezclar muestras. */
function leerPegado(c, t) {
  gas = t; const { datos, so2, hb, venosa, arterial } = leerGases(t), x = ext[c.id], poner = (id, v) => { if (v === undefined) delete x[id]; else x[id] = v; const e = $("#x-" + id); if (e) e.value = v ?? ""; };
  /* Muestra solo venosa: va a los campos venosos y no toca los arteriales. */
  if (venosa && !arterial && (datos.pco2 || datos.po2 || so2)) { poner("pvco2", datos.pco2); poner("pvo2", datos.po2); poner("svo2", so2); if (hb) poner("hb", hb);
    $("#g-leido").textContent = `Muestra venosa. Leí ${[["PvCO₂", datos.pco2], ["PvO₂", datos.po2], ["saturación venosa", so2], ["hemoglobina", hb]].filter(q => q[1]).map(q => q.join(" ")).join(", ")}. Debe ser central o mixta. Compara con el original.`; pintar(c); return; }
  const ks = Object.keys(datos); if (!ks.length) { $("#g-leido").textContent = t.trim() ? "No reconocí ningún valor. Escríbelos abajo." : ""; return; }
  for (const k of ["ph", "pco2", "po2", "hco3", "na", "cl", "lact"]) delete pac[k];
  Object.assign(pac, datos); poner("sao2", so2); if (hb) poner("hb", hb); for (const k of c.campos) if (!LISTAS[k]) { const y = $("#p-" + k); if (y) y.value = pac[k] ?? ""; }
  $("#g-leido").textContent = `${venosa ? "El texto menciona sangre venosa: revisa que los datos sean arteriales. " : ""}Leí ${[...ks.map(k => `${CAMPOS[k][0]} ${datos[k]}`), ...(so2 ? [`SaO₂ ${so2}`] : []), ...(hb ? [`hemoglobina ${hb}`] : [])].join(", ")}. Compara con el original.`; pintar(c);
}
function algoritmo(c) {
  const pasos = ruta[c.id] ??= []; let id = "ini", h = "";
  for (const k of pasos) { const n = c.nodos[id]; h += `<p class="paso">${n[0]} <b>${n[2][k][0]}</b></p>`; id = n[2][k][1]; }
  const [t, d, ops, niv = "info"] = c.nodos[id];
  $("#res").innerHTML = `${h}<div class="res ${niv}"><p class="t">${t}</p><p>${d}</p><div class="ops">${ops.map((o, k) => `<button data-paso="${k}">${o[0]}</button>`).join("")}</div>${pasos.length ? `<div class="acc"><button data-atras="1">Paso anterior</button><button data-atras="99">Empezar de nuevo</button></div>` : ""}</div>`;
}
/* Toda nota va en una libreta (lib). Los sistemas son libretas fijas; las demás las crea la persona. */
const porNombre = (a, b) => a.localeCompare(b, "es", { numeric: true });
const SIN_LIBRETA = ["anest", "palia", "vent", "via"]; // sistemas de Scores que no son libreta en Notas
const FIJAS = [{ id: "procs", n: "Notas de procedimientos", fija: true, destaca: true }, ...SISTEMAS.filter(([id]) => !SIN_LIBRETA.includes(id)).map(([id, n]) => ({ id, n, fija: true }))]; // "destaca" va arriba en Notas
const letras = t => t.replace(/^[^\p{L}\d]+/u, "") || t; // un emoji o símbolo inicial no altera el orden alfabético
const todasLib = () => [...FIJAS, ...libretas].sort((a, b) => porNombre(letras(a.n), letras(b.n)));
/* Pasa datos anteriores (nota con sistema y libreta) a una sola libreta; si tenía ambas, queda la libreta propia. */
function unificar() {
  const igual = new Map(libretas.map(l => [l.id, FIJAS.find(f => norm(f.n) === norm(l.n))?.id]));
  libretas = libretas.filter(l => !igual.get(l.id));
  notas = notas.map(({ sis, ...n }) => { if (n.id === "sutura" && sis === undefined && !n.lib) sis = "procs";
    const lib = igual.get(n.lib) ?? n.lib, hay = id => todasLib().some(l => l.id === id); if (n.mas) { n.mas = [...new Set(n.mas.map(i => igual.get(i) ?? i))].filter(i => hay(i) && i !== lib); if (!n.mas.length) delete n.mas; } return { ...n, lib: hay(lib) ? lib : hay(sis) ? sis : "general", ...(n.c === mayusculas(PLANTILLAS[0].c) && { c: PLANTILLAS[0].c }) }; });
  if (notas.some(n => n.lib === "general") && !libretas.some(l => l.id === "general")) { // notas que no tenían libreta
    const g = libretas.find(l => l.id === "nn-gen" || norm(l.n) === "general"); if (g) notas = notas.map(n => n.lib === "general" ? { ...n, lib: g.id } : n); else libretas = [...libretas, { id: "general", n: "General" }]; }
  notas = notas.map(n => ({ ...n, t: tituloCompleto(n.t) }));
}
/* Una sola vez en cada dispositivo: agrega las notas de procedimientos y la idea para el futuro a lo que ya había. */
if (cargar("semilla", 0) < 1) { notas = [...notas.map(n => (n.id === "sutura" && (n.lib ?? n.sis) === "trauma" ? { ...n, lib: "procs" } : n)), ...NOTAS_PROC.filter(p => ![...notas, ...papelera].some(n => n.id === p.id))];
  if (guardar("notas", notas)) guardar("semilla", 1); }
/* El modo paro ya existe: se quita la idea que lo recordaba, solo si nadie la editó. */
if (ideas.some(x => x.id === "modo-paro" && IDEA_PARO.test(x.t))) { ideas = ideas.filter(x => x.id !== "modo-paro"); guardar("ideas", ideas); }
{ const previo = JSON.stringify([notas, libretas]); unificar(); if (JSON.stringify([notas, libretas]) !== previo) { guardar("notas", notas); guardar("libretas", libretas); } }
/* Una nota puede verse en otras libretas (mas) y llevar un recordatorio al pie (pie) que no se copia. */
const extras = n => ({ ...(n.mas?.length && { mas: n.mas }), ...(n.pie && { pie: n.pie }) });
const enLibreta = id => notas.filter(n => n.lib === id || n.mas?.includes(id)), nomLib = n => todasLib().find(l => l.id === n.lib)?.n;
/* Papelera: las notas eliminadas esperan aquí 30 días (del = cuándo se eliminaron) y luego se borran solas. */
const DIA = 864e5, DIAS_PAPELERA = 30, quedan = n => Math.max(1, Math.ceil((n.del + DIAS_PAPELERA * DIA - Date.now()) / DIA));
function depurar() { const v = papelera.filter(n => n.del + DIAS_PAPELERA * DIA > Date.now()); if (v.length !== papelera.length) { papelera = v; persistir("papelera", papelera); } }
function aPapelera(n) {
  const vacia = !n.t.trim() && !n.c.trim();
  if (!vacia) { const antesP = papelera; papelera = [{ id: n.id, t: n.t, c: n.c, lib: n.lib, ...extras(n), del: Date.now() }, ...papelera.filter(x => x.id !== n.id)]; if (!guardar("papelera", papelera)) { papelera = antesP; aviso("No hay espacio en este dispositivo: la nota no se eliminó"); return false; } }
  notas = notas.filter(x => x.id !== n.id); persistir("notas", notas); aviso(vacia ? "Nota vacía eliminada" : "Nota en la papelera"); return true;
}
function restaurar(n) {
  notas = [{ id: notas.some(x => x.id === n.id) ? "n" + Date.now().toString(36) : n.id, t: n.t, c: n.c, lib: n.lib, ...extras(n) }, ...notas]; unificar();
  if (!guardar("notas", notas)) { notas = cargar("notas", notas); aviso("No hay espacio en este dispositivo: la nota sigue en la papelera"); return; }
  persistir("libretas", libretas); papelera = papelera.filter(x => x !== n); persistir("papelera", papelera); aviso("Nota restaurada en " + (nomLib(notas.find(x => x.t === n.t && x.c === n.c) ?? notas[0]) ?? "su libreta"));
}
function verPapelera() {
  depurar(); titulo("Papelera", true, "papelera");
  V.innerHTML = `<p class="mut">Las notas eliminadas se conservan ${DIAS_PAPELERA} días y luego se borran solas.</p>` + (papelera.length ? [...papelera].sort((a, b) => b.del - a.del).map(n => { const q = quedan(n);
    return `<details class="plegable"><summary><b>${esc(n.t || "Sin título")}</b><span>${q} ${q > 1 ? "días" : "día"}</span></summary><p class="mut">${esc(nomLib(n) ?? "Libreta eliminada: volvería a General")}</p><p class="texto">${esc(n.c)}</p><div class="acc"><button class="pri" data-restaurar="${n.id}">Restaurar</button><button data-definitivo="${n.id}">Eliminar para siempre</button></div></details>`; }).join("") + `<div class="acc centro"><button id="vaciar">Vaciar papelera</button></div>` : `<p>La papelera está vacía.</p>`);
}
const pedirEliminar = (n, luego) => confirmar("¿Eliminar esta nota?", `“${n.t || "Sin título"}” irá a la papelera durante ${DIAS_PAPELERA} días.`, "Eliminar", () => { const x = notas.find(y => y.id === n.id); if (x && aPapelera(x)) luego(); });
/* Pregunta antes de una acción; hacer() corre solo si la persona acepta. */
/* "otro" es una tercera salida opcional: [texto del botón, qué hacer]. */
function confirmar(pregunta, detalle, boton, hacer, ic = "papelera", otro) {
  const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "conf-t");
  d.innerHTML = `${icono(ic)}<h2 id="conf-t">${esc(pregunta)}</h2><p>${esc(detalle)}</p><div class="acc"><button value="no" autofocus>${otro ? "Seguir editando" : "Cancelar"}</button>${otro ? `<button value="otro">${otro[0]}</button>` : ""}<button class="pri" value="si">${boton}</button></div>`;
  d.addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) d.close(b.value); else if (ev.target === d) d.close("no"); });
  d.addEventListener("close", () => { d.remove(); if (d.returnValue === "si") hacer(); else if (d.returnValue === "otro") otro[1](); }); document.body.append(d); d.showModal();
}
/* Ventana flotante para ponerle nombre a una libreta nueva. */
function crearLibreta() {
  const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "conf-t");
  d.innerHTML = `${icono("libretaMas")}<h2 id="conf-t">Nueva libreta</h2><form><input id="l-nueva" maxlength="60" placeholder="Nombre de la libreta" aria-label="Nombre de la libreta" autocomplete="off" autofocus><p class="error" role="alert"></p><div class="acc"><button type="button">Cancelar</button><button class="pri">Crear</button></div></form>`;
  d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("button[type=button]")) d.close(); });
  d.addEventListener("close", () => d.remove());
  d.addEventListener("submit", ev => { ev.preventDefault(); ev.stopPropagation(); const t = d.querySelector("input").value.trim(), mal = !t ? "Escribe el nombre de la libreta." : todasLib().some(l => norm(l.n) === norm(t)) ? "Ya existe una libreta con ese nombre." : "";
    if (mal) { d.querySelector(".error").textContent = mal; d.querySelector("input").focus(); return; }
    const id = "l" + Date.now().toString(36); libretas = [...libretas, { id, n: t }]; persistir("libretas", libretas); d.close(); pintarNotas(""); V.querySelector(`[data-grupo="${id}"]`)?.scrollIntoView({ block: "center" }); aviso("Libreta creada"); });
  document.body.append(d); d.showModal();
}
const filasNotas = (ns, conLib) => `<div class="lista">${[...ns].sort((a, b) => !a.t.trim() - !b.t.trim() || porNombre(letras(a.t), letras(b.t))).map(n => `<div class="fila"><a href="#nota-${n.id}"><b>${esc(n.t || "Sin título")}</b>${conLib ? `<span class="mut">${esc(nomLib(n) ?? "")}</span>` : ""}</a><button class="estrella" data-eliminar="${n.id}" aria-label="Eliminar ${esc(n.t || "nota sin título")}">${linea("papelera")}</button></div>`).join("")}</div>`;
const grupo = (t, ns, conLib) => ns.length ? `<h2>${t}</h2>${filasNotas(ns, conLib)}` : "";
/* Libreta desplegable; se recuerda en el dispositivo cuáles quedaron abiertas. */
let abiertos = cargar("notas-abiertas", []);
/* Contraseña de las notas: abre por una hora y se vuelve a bloquear. Aquí solo está la huella de la contraseña inicial, nunca el texto.
   Evita que alguien con el teléfono en la mano las lea; no cifra los datos. */
const HORA = 36e5, CLAVE0 = { s: "urg-notas", h: "dd7b3da812962e39ecc5e54aef396fac3c4833ac0f97827e6c58b77424e43a70", num: true }, clave = () => cargar("clave", CLAVE0);
const huella = async (t, s) => { const e = x => new TextEncoder().encode(x), k = await crypto.subtle.importKey("raw", e(t), "PBKDF2", false, ["deriveBits"]);
  return [...new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e(s), iterations: 2e5 }, k, 256))].map(x => x.toString(16).padStart(2, "0")).join(""); };
const claveBien = async t => { const c = clave(); return (await huella(t.trim(), c.s)) === c.h; };
const restan = () => { const x = cargar("notas-hasta", 0) - Date.now(); return x > 0 && x <= HORA ? x : 0; }, abiertas = () => restan() > 0;
const RUTA_NOTAS = /^#(notas$|papelera$|nota-|libreta-)/; let relojNotas = 0;
function vigilarNotas() { clearTimeout(relojNotas); const x = restan(); if (x) relojNotas = setTimeout(vigilarNotas, x + 50); else if (V.dataset.notas) { const y = scrollY; document.querySelectorAll("dialog[open]").forEach(d => d.close("no")); pagina(); if (!RUTA_NOTAS.test(location.hash)) scrollTo(0, y); aviso("Las notas se bloquearon"); } }
for (const x of ["visibilitychange", "pageshow", "focus"]) addEventListener(x, vigilarNotas, true);
const casillaClave = (id, n, ac, num) => `<label>${n}<input id="${id}" type="password" autocomplete="${ac}"${num ? ` inputmode="numeric"` : ""} required></label>`;
function pedirClave() {
  titulo("Notas bloqueadas", location.hash !== "#notas", "candado");
  V.innerHTML = `<form id="f-abrir" class="cerrojo"><p>Escribe la contraseña para ver tus notas. Quedan abiertas 1 hora.</p><input type="text" autocomplete="username" value="Notas" hidden>${casillaClave("k-abrir", "Contraseña", "current-password", clave().num)}<p class="error" role="alert"></p><button class="pri ancho">Desbloquear</button></form>`;
}
const formClave = () => `<h2>Contraseña de las notas</h2><details><summary>Cambiar contraseña</summary><form id="f-nclave"><input type="text" autocomplete="username" value="Notas" hidden>${casillaClave("k-actual", "Contraseña actual", "current-password", clave().num)}${casillaClave("k-nueva", "Nueva contraseña, mínimo 6 caracteres", "new-password")}${casillaClave("k-repite", "Repítela", "new-password")}<p class="error" role="alert"></p><div class="acc"><button>Cambiar contraseña</button></div></form><p class="mut">Vale solo para este dispositivo. Si la olvidas, no se puede recuperar: guárdala en un lugar seguro.</p></details>`;
/* Ícono de las libretas sin sistema, según su nombre; también sirve para las que cree la persona. */
const POR_LIBRETA = [["general", "generales"], ["imagen", "imagenes"], ["psiq", "psiquiatria"], ["derma", "dermatologia"], ["endocrin", "endocrinologia"], ["infec", "infectologia"], ["onco", "oncologia"], ["hemat", "hematologia"], ["ortop", "ortopedia"], ["otorrino", "otorrino"], ["oftalm", "ojo"], ["urolog", "urologia"], ["neumo", "resp"], ["cardio", "cardio"], ["neurol", "neuro"], ["trauma", "trauma"], ["toxico", "tox"]];
const icoLibreta = (id, n) => id === "procs" ? "proc" : ICONOS[id] ? id : POR_LIBRETA.find(([p]) => norm(n).split(/[^a-z]+/).some(w => w.startsWith(p)))?.[1] ?? "libreta";
const plegable = ({ id, n, fija, destaca }) => { const ns = enLibreta(id); return `<details class="plegable${destaca ? " destacada" : ""}" data-grupo="${id}"${abiertos.includes(id) ? " open" : ""}><summary>${icono(icoLibreta(id, n))}<b>${esc(n)}</b><span>${ns.length}</span></summary>${filasNotas(ns)}<div class="acc"><button data-crear="${id}">Nueva nota</button>${fija ? "" : `<button data-ir="libreta-${id}">Editar libreta</button>`}</div></details>`; };
function listaNotas() {
  titulo("Plantillas, planes y manejos", false, "libreta");
  V.innerHTML = `<div class="busca"><input id="buscar-nota" type="search" placeholder="Buscar nota: TEP, embolia…" aria-label="Buscar en mis notas"><button class="limpiar" data-limpiar>Limpiar</button></div>
  <div id="notas-res"></div><p class="mut">${cuentas?.sesion() ? "Se guardan en este dispositivo y en tu cuenta." : "Se guardan en este dispositivo; el respaldo está en Ajustes."} No escribas datos de pacientes.</p><div class="acc centro"><button id="bloquear">${linea("candado")} Bloquear ahora</button></div>`;
  pintarNotas("");
}
function pintarNotas(q) {
  if (/[\p{L}\d]/u.test(q)) { const tit = notas.filter(n => coincide(n.t, q)), otras = notas.filter(n => !tit.includes(n) && coincide([n.t, n.c, nomLib(n)].join(" \n "), q));
    $("#notas-res").innerHTML = grupo("En el título", tit, true) + grupo("En el texto o la libreta", otras, true) || `<p class="mut">Sin resultados.</p>`; return; }
  $("#notas-res").innerHTML = `<div class="cab"><h2>Libretas</h2><button id="crear-lib" aria-label="Crear libreta" title="Crear libreta">${linea("libretaMas")}</button></div>${todasLib().sort((a, b) => !!b.destaca - !!a.destaca).map(plegable).join("")}<a class="plegable papelera" href="#papelera">${icono("papelera")}<b>Papelera</b><span>${papelera.length}</span></a>`;
}
function libreta(l) {
  titulo("Editar libreta", true, "libreta");
  V.innerHTML = `<label>Nombre<input id="l-n" maxlength="60"></label><div class="acc"><button id="l-borrar">Eliminar libreta</button></div><p class="mut">Para eliminarla debe estar vacía: antes mueve sus notas a otra libreta o elimínalas.</p>`;
  $("#l-n").value = l.n;
}
/* Las notas abren en solo lectura. Al editar se trabaja sobre "borr", una copia que solo pasa a la nota al confirmar Guardar;
   también queda en el dispositivo para no perderla si el teléfono cierra la app. */
let borr = cargar("borrador", null);
const ponBorr = x => { borr = x; if (x) guardar("borrador", x); else localStorage.removeItem("urg-borrador"); };
const sinGuardar = () => { const n = borr && notas.find(x => x.id === borr.id); return !!n && (["t", "c", "lib"].some(k => borr[k] !== n[k]) || (borr.pie ?? "") !== (n.pie ?? "") || [...(borr.mas ?? [])].sort().join() !== [...(n.mas ?? [])].sort().join()); };
/* Termina la edición. Una nota nueva que quedó vacía no se conserva. */
function dejarEdicion() { const n = borr && notas.find(x => x.id === borr.id); ponBorr(null); if (n && !n.t.trim() && !n.c.trim()) { notas = notas.filter(x => x !== n); persistir("notas", notas); } }
function guardarNota() {
  const previas = notas, { id, t, c, lib } = borr; notas = notas.map(({ mas, pie, ...x }) => (x.id === id ? { ...x, t: tituloCompleto(t), c, lib, ...extras({ mas: borr.mas?.filter(i => i !== lib), pie: borr.pie?.trim() }) } : { ...x, ...extras({ mas, pie }) }));
  if (!guardar("notas", notas)) { notas = previas; aviso("No hay espacio en este dispositivo: no se guardó"); return false; }
  persistir("notas", notas); dejarEdicion(); aviso("Nota guardada"); return true;
}
/* Espacios de una nota: lo escrito vive en memoria. Peso y edad se toman de las calculadoras si ya estaban. */
const valores = n => ({ ...(pac.peso && { Peso: pac.peso }), ...(pac.edad && { Edad: pac.edad }), ...lleno[n.id] });
const faltan = n => { const v = valores(n); return espacios(n.c).filter(h => !String(v[h.n] ?? "").trim()).length; };
const copiaNota = (n, b, t) => { const k = borr?.id === n.id ? 0 : faltan(n); copiar(t, b, k ? `. ${k > 1 ? `Quedan ${k} espacios` : "Queda 1 espacio"} por llenar` : ""); };
const guiaSir = n => { if (n.id !== "np-sir") return ""; const c = PROCS.find(x => x.id === "sir"), p = { sexo: pac.sexo }; for (const k of ["peso", "talla"]) p[k] = leer(pac[k], CAMPOS[k][2], CAMPOS[k][3]) ?? undefined; const f = c.calc(p);
  return f.length ? `<p class="mut">Dosis calculadas, solo como guía: ${coma(f.slice(0, RSI.length).map(x => `${x[0].toLowerCase()} ${x[1]}`).join(", "))}. Escribe la que administraste.</p>` : ""; };
const altoNota = () => { const c = $("#n-c"); c.style.height = "auto"; c.style.height = c.scrollHeight + 2 + "px"; };
/* Los enlaces del texto de una nota, para poder tocarlos. */
const enlaces = t => { const l = [...new Set(t.match(/https?:\/\/[^\s)]+/g) ?? [])]; return l.length ? `<div class="enlaces">${l.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Abrir ${esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])}</a>`).join("")}</div>` : ""; };
function nota(n) {
  const ed = borr?.id === n.id, x = ed ? borr : n, huecos = ed ? [] : espacios(n.c), v = valores(n);
  titulo(n.t.trim() || "Nueva nota", true, "libreta");
  V.innerHTML = `<div class="acc pares"><button class="copia" id="n-copiar">Copiar normal</button><button class="copia" id="n-may">Copiar en MAYÚSCULAS</button></div><div class="acc pares">${ed ? `<button class="pri" id="n-guardar">Guardar</button><button id="n-cancelar">Cancelar</button>` : `<button id="n-editar">Habilitar edición</button>`}</div>
  <p class="mut">${ed ? "Edición habilitada: toca Guardar para conservar los cambios." : huecos.length ? "Llena los espacios y copia: el texto de abajo cambia solo. Lo que escribas no se guarda." : "Solo lectura."}</p>${huecos.length ? `<details class="huecos" ${huecos.length <= 8 || Object.keys(lleno[n.id] ?? {}).length ? "open" : ""}><summary>Llenar espacios (${huecos.length})</summary><div class="campos" id="huecos">${huecos.map(h => `<label>${esc(h.n)}${h.ops ? `<select data-hueco="${esc(h.n)}"><option value="">Elegir</option>${h.ops.map(o => `<option>${esc(o)}</option>`).join("")}</select>` : `<input data-hueco="${esc(h.n)}" autocomplete="off">`}</label>`).join("")}</div>${guiaSir(n)}<div class="acc"><button data-vaciar="1">Vaciar espacios</button></div></details>` : ""}${ed ? `<label>Título<input id="n-t"></label>` : ""}<label>Libreta<select id="n-lib">${todasLib().map(l => `<option value="${l.id}">${esc(l.n)}</option>`).join("")}</select></label>
  ${ed ? `<details class="tambien"><summary>También en otras libretas</summary><div class="chequeos">${todasLib().map(l => `<label class="check"><input type="checkbox" data-mas="${l.id}"${x.mas?.includes(l.id) ? " checked" : ""}>${esc(l.n)}</label>`).join("")}</div></details>` : x.mas?.length ? `<p class="mut">También en: ${x.mas.map(i => esc(todasLib().find(l => l.id === i)?.n ?? "")).filter(Boolean).join(", ")}.</p>` : ""}<label>Texto<textarea id="n-c"></textarea></label>${ed ? `<label>Recordatorio al pie (no se copia)<textarea id="n-pie"></textarea></label>` : x.pie ? `<aside class="recuerda"><b>Recordatorio, no se copia</b><p>${esc(x.pie)}</p></aside>` : ""}${ed ? "" : enlaces(x.c)}${huecos.length ? `<p class="mut">Revisa que describa lo que realmente hiciste.</p>` : ""}${ed ? `<p class="mut">Para dejar un espacio por llenar escribe {Peso}; para elegir entre opciones, {Lado: derecho/izquierdo}.</p><div class="acc">${enMayuscula(x.c) ? `<button id="n-min">Pasar a minúscula</button>` : ""}<button id="n-borrar">Eliminar nota</button></div>` : ""}`;
  if (ed) $("#n-t").value = x.t; $("#n-c").value = huecos.length ? llenar(x.c, v) : x.c; V.querySelectorAll("[data-hueco]").forEach(e => { e.value = v[e.dataset.hueco] ?? ""; }); $("#n-lib").value = x.lib;
  if (ed) $("#n-pie").value = x.pie ?? ""; $("#n-c").readOnly = $("#n-lib").disabled = !ed; altoNota();
}
/* Lo pegado son datos de un paciente: vive solo en memoria, nunca en el dispositivo. */
const opsRep = () => `<div class="ops" role="group" aria-label="Texto del reporte"><button data-may="no" aria-pressed="${!repMay}">Normal</button><button data-may="si" aria-pressed="${repMay}">MAYÚSCULA</button></div>`;
/* Hay dos: el de foto (ia.js) y el clásico, de texto pegado y sin internet. Comparten pintarReporte. */
const repVivo = () => (location.hash === "#reportador" ? Ia.texto() : rep);
function reportador() {
  titulo("Reportador clásico", true, "tubo");
  V.innerHTML = `<label>Pega aquí los paraclínicos o la lectura de la imagen<textarea id="r-txt"></textarea></label><button class="ancho pri" id="r-pegar">${linea("pegar")} Pegar</button>${opsRep()}<button class="ancho" id="r-limpiar">${linea("papelera")} Limpiar todo</button><div id="rep-res" aria-live="polite"></div>`;
  $("#r-txt").value = rep; pintarReporte();
}
/* Líneas repetidas en una sola, con cuántas veces venían. */
const juntas = xs => { const m = new Map(); xs.forEach(x => m.set(x, (m.get(x) ?? 0) + 1)); return [...m].map(([x, k]) => (k > 1 ? `${x} (${k} veces)` : x)); };
let dudasAb = false;
function pintarReporte() {
  const conFoto = location.hash === "#reportador"; $(conFoto ? "#ia-limpiar" : "#r-limpiar").hidden = !(conFoto ? Ia.hay() : rep); const falta = conFoto && Ia.falta(); dudasAb = !!$("#rep-res details.revisa")?.open;
  const r = reporteDe(repVivo(), repMay);
  if (conFoto && Ia.cortado()) r.avisos.unshift("La lectura quedó cortada: faltan resultados del final. Recorta la foto en partes y léelas por separado.");
  const lista = (t, xs) => (xs.length ? `<div class="revisa"><b>${t}</b><ul>${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "");
  const dudas = r.dudas.length ? `<details class="revisa"${dudasAb ? " open" : ""}><summary>No entró al reporte: ${juntas(r.dudas).length}</summary><ul>${juntas(r.dudas).map(x => `<li>${esc(x)}</li>`).join("")}</ul></details>` : "";
  const caja = r.texto ? `<div class="res"><p class="texto">${esc(r.texto)}</p>${falta ? `<p>La IA puede confundir un número o una coma. Compara cada valor con la foto.</p><button class="pri ancho" id="ia-comparado">Ya lo comparé con la foto</button></div>` : `<button class="copia ancho" data-rep="1">Copiar reporte</button></div>`}` : "";
  const omit = r.omitidas.length ? `<details><summary>Omitido a propósito: ${r.omitidas.length}</summary><p class="mut texto">${esc(juntas(r.omitidas).join("\n"))}</p></details>` : "";
  $("#rep-res").innerHTML = !r.texto && !r.dudas.length ? "" : lista("Revisa antes de copiar", r.avisos) + (conFoto ? Ia.bloque() : "") + (conFoto ? `<details class="ia-reglas"${Ia.abierto() ? " open" : ""}><summary>Reporte sin IA</summary>${dudas}${caja}${omit}</details>` : dudas + caja) + (r.texto && !falta ? `${Paginas.llevar()}<p class="mut">Compara con el original antes de copiar.</p>` : "") + (conFoto ? "" : omit);
}
/* Pega lo copiado; si ya hay texto, lo agrega debajo. El iPhone pide confirmar con su propio aviso "Pegar". */
async function pegarReporte() {
  let t; try { t = (await navigator.clipboard.readText()).trim(); } catch { return aviso("No se pudo leer lo copiado. Pégalo en la caja"); }
  const caja = $("#ia-txt") ?? $("#r-txt"); if (!caja) return; const hay = repVivo();
  if (!t) return aviso("No hay texto copiado"); if (hay.trimEnd().endsWith(t)) { aviso("Ese texto ya está pegado"); if (caja.id === "ia-txt") Ia.reportar(); return; }
  const todo = hay.trim() ? hay.trimEnd() + "\n" + t : t; caja.value = todo; if (caja.id === "ia-txt") { Ia.poner(todo); Ia.reportar(); } else { rep = todo; pintarReporte(); } aviso("Pegado");
}
/* Ideas y documentos. Las ideas van en localStorage y en el respaldo; los documentos, en IndexedDB, solo en este dispositivo. */
const MAX_DOC = 50;
const almacen = (modo, f) => new Promise((si, no) => { const a = indexedDB.open("urg-docs", 1); a.onupgradeneeded = () => a.result.createObjectStore("docs", { keyPath: "id" }); a.onerror = () => no(a.error);
  a.onsuccess = () => { const db = a.result, t = db.transaction("docs", modo), r = f(t.objectStore("docs")); t.oncomplete = () => { db.close(); si(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }; });
const peso = n => (n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + " KB" : (n / 1e6).toFixed(1).replace(".", ",") + " MB"), cuando = f => new Date(f).toLocaleDateString("es-CO", { day: "2-digit", month: "2-digit", year: "numeric" });
function verIdeas() {
  titulo("Ideas y documentos", true, "lapiz");
  V.innerHTML = `<label>Idea o nota corta<textarea id="idea-t" placeholder="Escribe o pega un texto…"></textarea></label><div class="acc" id="idea-acc"></div><div id="ideas-res"></div>
  <h2>Documentos</h2><button class="ancho" id="doc-mas">${linea("clip")} Adjuntar documento</button><input type="file" id="doc-f" multiple hidden><div id="docs-res"></div>
  <p class="mut">Se guardan solo en este dispositivo. No subas datos de pacientes.</p>`;
  $("#idea-t").value = idea.t; pintarIdeas(); pintarDocs(); if (!docs) cargarDocs();
}
const cargarDocs = () => almacen("readonly", s => s.getAll()).then(x => { docs = x; pintarDocs(); }, () => { docs = []; pintarDocs("Este navegador no permite guardar documentos aquí."); });
function pintarIdeas() {
  if (!$("#ideas-res")) return;
  $("#idea-acc").innerHTML = `<button class="pri" id="idea-ok">${idea.id ? "Guardar cambios" : "Guardar"}</button>${idea.id ? `<button id="idea-no">Cancelar</button>` : ""}`;
  $("#ideas-res").innerHTML = [...ideas].sort((a, b) => !!b.dest - !!a.dest || b.f - a.f).map(x => `<article class="idea${x.dest ? " destacada" : ""}">${x.dest ? `<p class="futuro">${linea("estrella")} Para el futuro</p>` : ""}<p class="texto">${esc(x.t)}</p><div><span class="mut">${cuando(x.f)}</span>${[["copiar", "copia", "Copiar"], ["editar", "lapiz", "Editar"], ["borrar", "papelera", "Eliminar"]].map(([k, i, n]) => `<button class="estrella" data-idea="${k}" data-id="${x.id}" aria-label="${n}" title="${n}">${linea(i)}</button>`).join("")}</div></article>`).join("");
}
function pintarDocs(error) {
  const e = $("#docs-res"); if (!e) return;
  e.innerHTML = error ? `<p class="mut">${error}</p>` : !docs ? "" : docs.length ? `<div class="lista">${[...docs].sort((a, b) => b.f - a.f).map(x => `<div class="fila doc"><button class="abre" data-doc="abrir" data-id="${x.id}"><b>${esc(x.n)}</b><span class="mut">${peso(x.blob.size)}, ${cuando(x.f)}</span></button><button class="estrella" data-doc="enviar" data-id="${x.id}" aria-label="Compartir o descargar ${esc(x.n)}" title="Compartir o descargar">${linea("comparte")}</button><button class="estrella" data-doc="borrar" data-id="${x.id}" aria-label="Eliminar ${esc(x.n)}">${linea("papelera")}</button></div>`).join("")}</div>` : `<p class="mut">Todavía no hay documentos.</p>`;
}
async function adjuntar(fs) {
  let bien = 0, mal = ""; navigator.storage?.persist?.().catch(() => {});
  for (const f of fs) { if (f.size > MAX_DOC * 1e6) { mal = `${f.name} pesa más de ${MAX_DOC} MB`; continue; }
    const x = { id: "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: f.name, f: Date.now(), blob: new Blob([await f.arrayBuffer().catch(() => { mal = `No se pudo leer ${f.name}`; return new ArrayBuffer(0); })], { type: f.type }) };
    if (f.size && !x.blob.size) continue;
    try { await almacen("readwrite", s => s.put(x)); docs = [...(docs ?? []), x]; bien++; } catch { mal = "No hay espacio en este dispositivo"; } }
  pintarDocs(); aviso(mal || (bien > 1 ? `${bien} documentos guardados` : "Documento guardado"));
}
/* Las imágenes se ven aquí mismo; PDF y texto, en otra pestaña. Lo demás, y todo en la app instalada del iPhone, sale por la hoja de compartir. */
function abrirDoc(x) {
  if (/^image\/(png|jpe?g|gif|webp|heic)$/.test(x.blob.type)) { const u = URL.createObjectURL(x.blob), d = document.createElement("dialog"); d.className = "visor"; d.setAttribute("aria-label", x.n); d.innerHTML = `<img src="${u}" alt="${esc(x.n)}"><div class="acc"><button class="pri">Cerrar</button></div>`;
    d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest("button")) d.close(); }); d.addEventListener("close", () => { d.remove(); URL.revokeObjectURL(u); }); document.body.append(d); d.showModal(); return; }
  if (/^(application\/pdf|text\/plain)$/.test(x.blob.type) && !navigator.standalone) { const u = URL.createObjectURL(x.blob); if (open(u, "_blank")) { setTimeout(() => URL.revokeObjectURL(u), 6e4); return; } URL.revokeObjectURL(u); }
  enviarDoc(x);
}
async function enviarDoc(x) {
  const f = new File([x.blob], x.n, { type: x.blob.type });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const u = URL.createObjectURL(x.blob), a = document.createElement("a"); a.href = u; a.download = x.n; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
}
function tocarIdeas(b, d) {
  if (b.id === "idea-ok") { const t = idea.t.trim(), previas = ideas; if (!t) { aviso("Escribe algo primero"); $("#idea-t").focus(); return; }
    ideas = ideas.some(x => x.id === idea.id) ? ideas.map(x => (x.id === idea.id ? { ...x, t } : x)) : [{ id: "i" + Date.now().toString(36), t, f: Date.now() }, ...ideas];
    if (!guardar("ideas", ideas)) { ideas = previas; aviso("No hay espacio en este dispositivo"); return; } idea = { id: "", t: "" }; $("#idea-t").value = ""; pintarIdeas(); aviso("Guardada"); return; }
  if (b.id === "idea-no") { idea = { id: "", t: "" }; $("#idea-t").value = ""; pintarIdeas(); return; }
  if (b.id === "doc-mas") { $("#doc-f").click(); return; }
  const i = ideas.find(x => x.id === d.id), x = docs?.find(y => y.id === d.id);
  if (d.idea === "copiar" && i) copiar(i.t);
  else if (d.idea === "editar" && i) { const abre = () => { idea = { id: i.id, t: i.t }; $("#idea-t").value = i.t; pintarIdeas(); $("#idea-t").focus(); }; idea.t.trim() && idea.id !== i.id ? confirmar("¿Descartar lo que escribías?", "El texto sin guardar se perderá.", "Descartar", abre) : abre(); }
  else if (d.idea === "borrar" && i) confirmar("¿Eliminar esta idea?", "No se podrá recuperar.", "Eliminar", () => { ideas = ideas.filter(y => y.id !== i.id); if (idea.id === i.id) { idea = { id: "", t: "" }; $("#idea-t").value = ""; } persistir("ideas", ideas); pintarIdeas(); aviso("Idea eliminada"); });
  else if (d.doc === "abrir" && x) abrirDoc(x); else if (d.doc === "enviar" && x) enviarDoc(x);
  else if (d.doc === "borrar" && x) confirmar("¿Eliminar este documento?", `“${x.n}” no se podrá recuperar.`, "Eliminar", () => almacen("readwrite", s => s.delete(x.id)).then(() => { docs = docs.filter(y => y.id !== x.id); pintarDocs(); aviso("Documento eliminado"); }, () => aviso("No se pudo eliminar")));
}
document.addEventListener("change", ev => { if (ev.target.id === "doc-f" && ev.target.files.length) { adjuntar([...ev.target.files]); ev.target.value = ""; } });
/* Cada ajuste nuevo es una sección más de esta pantalla. */
/* Página de entrada: sin una sesión en el dispositivo no se muestra nada más. Una sesión vencida sigue abierta, para no frenar una urgencia; se renueva en Ajustes. */
const camposEntrar = v => `<label>Usuario<input id="c-usuario" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required value="${esc(v)}"></label><label>Contraseña<input id="c-clave" type="password" autocomplete="current-password" required></label>
    <p class="error" role="alert"></p>`;
function entrada() {
  $("#titulo").textContent = "Emergencias123";
  V.innerHTML = `<form class="entrada" id="f-entrar"><img src="app-192.png" alt="" width="76" height="76"><h2>${MARCA}</h2>${camposEntrar("")}<button class="pri">Entrar</button><p class="mut">Si no tienes cuenta u olvidaste la contraseña, pídele ayuda a quien administra la app.</p></form>`;
}
/* Cuenta: ver cuentas.js. Sin configurar en config.js, esta sección no aparece. */
const cuentaHtml = () => { if (!cuentas) return ""; const s = cuentas.sesion();
  return `<h2>Cuenta</h2>` + (s.vencida ? `<form id="f-entrar"><p class="mut">${esc(cuentas.estado() || "La sesión venció. Entra de nuevo.")}</p>
    ${camposEntrar(cuentas.usuario())}<div class="acc"><button class="pri">Entrar</button><button type="button" id="c-salir">Cerrar sesión</button></div></form>`
  : `<p>Entraste como <b>${esc(cuentas.usuario())}</b></p><p class="mut" id="c-estado" role="status">${esc(cuentas.estado() || "Sincronizando…")}</p><div class="acc"><button id="c-sinc">Sincronizar ahora</button><button id="c-salir">Cerrar sesión</button></div>
    <details><summary>Cambiar contraseña</summary><form id="f-clave"><input type="text" autocomplete="username" value="${esc(cuentas.usuario())}" hidden><label>Nueva contraseña, mínimo 8 caracteres<input id="c-nueva" type="password" autocomplete="new-password" minlength="8" required></label><label>Repítela<input id="c-repite" type="password" autocomplete="new-password" minlength="8" required></label><p class="error" role="alert"></p><div class="acc"><button>Cambiar contraseña</button></div></form></details>`); };
/* Se muestra en Ajustes. El número es el de VERSION en sw.js: cambia los dos en cada publicación. */
const EDICION = { n: 169, fecha: "31 de diciembre de 2026" };
function ajustes() {
  titulo("Ajustes", true, "controles");
  V.innerHTML = `${cuentaHtml()}<h2>Pantalla</h2><div class="ops">${TEMAS.map(([k, n]) => `<button data-asp="tema" data-v="${k}" aria-pressed="${apar.tema === k}">${n}</button>`).join("")}</div>
  <h2>Color</h2><div class="ops">${COLORES.map(([k, n, i]) => `<button data-asp="color" data-v="${k}" aria-pressed="${apar.color === k}">${linea(i)} ${n}</button>`).join("")}</div>
  <h2>Copia de seguridad</h2><p class="mut">Incluye libretas, notas, ideas, anotaciones, favoritos y tus mezclas. Los documentos no van aquí: compártelos desde su apartado. Cópiala y guárdala en otro lugar; para restaurar, pégala aquí o carga el archivo.</p><textarea id="copia" aria-label="Copia de seguridad"></textarea><div class="acc"><button id="exportar">Copiar respaldo</button><button id="importar">Restaurar lo pegado</button><label class="boton">Cargar archivo<input type="file" id="cargar-archivo" accept=".json,application/json,text/plain"></label></div>${formClave()}<p class="version">Versión del ${EDICION.fecha}<br><b>Edición ${EDICION.n}</b></p>`;
}
const calcActual = () => CALCS.find(c => location.hash === "#calc-" + c.id), notaActual = () => notas.find(n => location.hash === "#nota-" + n.id), libActual = () => libretas.find(l => location.hash === "#libreta-" + l.id);
const procActual = () => PROCS.find(c => location.hash === "#proc-" + c.id);
const trasNota = () => /^(sis|proc)-/.test(antes) ? antes : "notas";
function pagina() {
  const fuera = !!cuentas && !cuentas.sesion(); document.body.classList.toggle("fuera", fuera); if (fuera) return entrada();
  const h = location.hash.slice(1), c = calcActual(), n = notaActual(), l = libActual(), s = SISTEMAS.find(x => h === "sis-" + x[0]); borrar = null;
  if (abiertas()) V.dataset.notas = "1"; else delete V.dataset.notas;
  if (c) calculadora(c); else if (RUTA_NOTAS.test(location.hash) && !abiertas()) pedirClave(); else if (n) nota(n); else if (l) libreta(l); else if (h === "notas") listaNotas(); else if (h === "papelera") verPapelera(); else if (procActual()) procedimiento(procActual());
  else if (h === "procedimientos") { titulo("Procedimientos", false, "proc"); V.innerHTML = `<div class="para">${rejilla([...PROCS].sort((a, b) => !!b.destaca - !!a.destaca || porNombre(a.n, b.n)).map(c => ({ h: "proc-" + c.id, ic: c.ico, n: c.n, d: c.destaca })))}</div>`; }
  else if (h === "paro") paro.pintar();
  else if (h === "farmacologia") farmacologia(); else if (h === "oftalmologia") oftalmologia(); else if (/^antidotos(-|$)/.test(h)) antidotos(h.slice(10));
  else if (Paginas.pintar(h)); else if (h === "ajustes") ajustes(); else if (h === "ideas") verIdeas(); else if (h === "reportador") Ia.pintar(); else if (h === "reportador-clasico") reportador();
  else if (h === "paraclinica") { titulo("Paraclínica", false, "onda"); const de = c => ({ h: "calc-" + c.id, ic: c.para, n: c.n, k: c.cuenta, d: c.destaca }), xs = CALCS.filter(x => x.para).sort((a, b) => porNombre(a.n, b.n)), arriba = xs.filter(x => x.destaca).map(de), resto = xs.filter(x => !x.destaca).map(de);
    const par = [{ h: "sis-" + EN_PARA, ic: EN_PARA, n: SISTEMAS.find(x => x[0] === EN_PARA)[1], k: CALCS.filter(x => x.sis.includes(EN_PARA)).length, d: true, media: true }, { h: "ecg", ic: "corazon", n: "ECG de alto riesgo", k: Ecg.LISTA.length, d: true, media: true }];
    V.innerHTML = `<div class="para">${enLista() ? rejilla([...arriba, ...par, ...resto]) : rejilla(arriba) + rejilla(par, "dos") + rejilla(resto, "dos")}</div>`; }
  else if (h === "calculos-vm") { titulo("Cálculos en ventilación mecánica", true, EN_PARA); V.innerHTML = PASOS_VM.map(([t, ids]) => `<h2>${t}</h2>${lista(ids.map(id => CALCS.find(x => x.id === id)))}`).join("") + filaVm("scores-vm", "generales", "Scores en ventilación mecánica", "Tobin, RASS y CAM-ICU, entre otros"); }
  else if (h === "scores-vm") { titulo("Scores en ventilación mecánica", true, EN_PARA); V.innerHTML = lista(SCORES_VM.map(id => CALCS.find(x => x.id === id)).sort((a, b) => porNombre(a.n, b.n))); }
  else if (s) { titulo(s[1], true, s[0]); const vm = s[0] === EN_PARA, cs = DE_SCORES.filter(x => x.sis.includes(s[0]) && !(vm && (SCORES_VM.includes(x.id) || PASOS_VM.some(q => q[1].includes(x.id))))).sort((a, b) => !!b.pri - !!a.pri || porNombre(a.n, b.n)); V.innerHTML = (cs.length ? lista(vm ? cs.filter(x => x.id !== "gases") : cs) : `<p>Todavía no hay herramientas en este sistema.</p>`) + (vm ? filaVm("calculos-vm", "calculo", "Cálculos en ventilación mecánica", "En orden: desde que intubas hasta que retiras") + filaVm("scores-vm", "generales", "Scores en ventilación mecánica", "Sedación, delirium, retiro del ventilador e hipoxemia") + lista(cs.filter(x => x.id === "gases")) : "") + (abiertas() || !enLibreta(s[0]).length ? grupo("Mis notas", enLibreta(s[0])) : `<h2>Mis notas</h2><div class="acc centro"><button data-ir="notas">${linea("candado")} Desbloquear notas</button></div>`); }
  else if (h === "favoritos") { titulo("Favoritos", true, "estrella"); V.innerHTML = favs().length ? lista(favs().sort((a, b) => porNombre(a.n, b.n))) : `<p>Toca la estrella ${linea("estrella")} de una herramienta para tenerla aquí.</p>`; }
  else inicio();
  visto(h); document.body.classList.toggle("en-paro", h === "paro"); paro.vigilia();
  V.querySelectorAll("h2:not(:has(*))").forEach(e => { e.innerHTML = fino(e.textContent); });
  const vs = $("#vista-sis"); vs.hidden = !V.querySelector(".sis") || h === "estudios"; // ahí no cabe junto a la flecha
  vs.innerHTML = linea(enLista() ? "cuadros" : "renglones");
  for (const k of ["ajustes", "ideas", "estudios"]) $("#" + k).toggleAttribute("aria-current", h === k);
  const act = /^(ajustes$|ideas$|estudios(-|$))/.test(h) ? "" : /^proc/.test(h) ? "procedimientos" : /^(farmacologia|antidotos|oftalmologia|dosis$|renal$|antibioticos)/.test(h) || c && esMed(c) ? "farmacologia" : /^reportador/.test(h) ? "reportador" : h === "paraclinica" ? h : /^ecg(-|$)/.test(h) || /^(scores|calculos)-vm$/.test(h) || h === "sis-" + EN_PARA || c && /^(sis-vent|(scores|calculos)-vm)$/.test(antes) || c?.para && antes !== "inicio" && !/^sis-|^favoritos/.test(antes) ? "paraclinica" : /^(nota|libreta|papelera)/.test(h) ? "notas" : "inicio";
  if (document.activeElement?.closest("header")) document.activeElement.blur(); // sin círculo sobre el ícono tocado
  document.querySelectorAll("nav a").forEach(a => a.hash === "#" + act ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  pintarKg();
  scrollTo(0, 0);
}
document.addEventListener("click", ev => {
  if (ev.target.closest("[data-vade]")) vadeQ = $("#buscar")?.value ?? "";
  const b = ev.target.closest("button"); if (!b || paro.clic(b)) return; const c = calcActual(), n = notaActual(), d = b.dataset;
  if (d.fav) { fav = fav.includes(d.fav) ? fav.filter(x => x !== d.fav) : [...fav, d.fav]; persistir("fav", fav);
    if (c) pintar(c); else if ($("#buscar")?.value) buscar($("#buscar").value); else { const y = scrollY; pagina(); scrollTo(0, y); } }
  else if (d.limpiar !== undefined) { const e = b.previousElementSibling; e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); e.focus(); }
  else if (d.formula) { const [k, i] = d.formula.split("-"); copiar(Oftalmo.formulas(Oftalmo.LISTA[k], ojo)[i][1], b); }
  else if (d.asp) { apar = { ...apar, [d.asp]: d.v }; persistir("aspecto", apar); vestir(); const y = scrollY; pagina(); scrollTo(0, y); }
  else if (d.i) { const o = sel[c.id]; if (o[d.i] === +d.k) delete o[d.i]; else o[d.i] = +d.k; pintar(c); }
  else if (d.mezcla) mezclar(c, d.mezcla);
  else if (d.conc !== undefined) $("#conc").scrollIntoView({ block: "start", behavior: suave() });
  else if (d.paso) { Object.assign(ext[c.id], { de: "dosis", dosis: d.paso }); $("#x-dosis").value = d.paso; pintar(c); if ($("#res").getBoundingClientRect().top < 60) $("#res").scrollIntoView({ block: "start", behavior: suave() }); }
  else if (b.id === "kg") cambiarPeso();
  else if (b.id === "vista-sis") { apar = { ...apar, vistas: { ...apar.vistas, [pesta()]: enLista() ? "a" : "b" } }; persistir("aspecto", apar); const q = $("#buscar")?.value, qv = $("#buscar-vade")?.value, y = scrollY; pagina(); if (qv) { $("#buscar-vade").value = qv; pintarVade(qv); } if (q) { $("#buscar").value = q; buscar(q); } scrollTo(0, y); }
  else if (d.hacer) { const id = "np-" + d.hacer; if (!notas.some(x => x.id === id)) { papelera = papelera.filter(x => x.id !== id); notas = [...notas, NOTAS_PROC.find(x => x.id === id)]; persistir("papelera", papelera); persistir("notas", notas); } location.hash = "nota-" + id; }
  else if (d.vaciar) { lleno[n.id] = Object.fromEntries(espacios(n.c).map(h => [h.n, ""])); nota(n); }
  else if (d.vista) { completo[c.id] = d.vista === "c"; calculadora(c); }
  else if (d.ir) document.getElementById(d.ir).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "center" });
  else if (d.nqr) { const q = cuentaDe(c, d.nqr); delete anot[llaveNota(c, q)]; persistir("anot", anot); ponNota(c, q); }
  else if (d.copia) { const t = enRapido(c) ? textoRapido(c) : resumen(c, evaluar(c, sel[c.id], pac, datosExtra(c))); copiar(d.copia === "m" ? mayusculas(t) : t, b); }
  else if (d.paso) { ruta[c.id].push(+d.paso); pintar(c); }
  else if (d.atras) { ruta[c.id].splice(-d.atras); pintar(c); }
  else if (b.id === "ajustes") { if (location.hash !== "#ajustes") location.hash = "ajustes"; }
  else if (b.id === "luz") { apar = { ...apar, tema: document.documentElement.dataset.tema === "noche" ? "dia" : "noche" }; persistir("aspecto", apar); vestir(); V.querySelectorAll("[data-asp=tema]").forEach(x => x.setAttribute("aria-pressed", x.dataset.v === apar.tema)); }
  else if (b.id === "marca") { if (location.hash === "#inicio") pagina(); else location.hash = "inicio"; }
  else if (b.id === "estudios") { if (location.hash !== "#estudios") location.hash = "estudios"; }
  else if (b.id === "ideas") { if (location.hash !== "#ideas") location.hash = "ideas"; }
  else if (b.id === "volver" && location.hash.startsWith("#estudios-")) location.hash = "estudios";
  else if (b.id === "volver" && /^#(ajustes|ideas|estudios)$/.test(location.hash)) location.hash = origen || "inicio";
  else if (d.idea || d.doc || /^(idea|doc)-/.test(b.id)) tocarIdeas(b, d);
  else if (b.id === "plantilla") { copiar(HISTORIA); b.classList.remove("tocado"); void b.offsetWidth; b.classList.add("tocado"); clearTimeout(b.luego); b.luego = setTimeout(() => b.classList.remove("tocado"), 780); } // parpadea en rojo
  else if (b.id === "volver") { const s = c && c.sis[0]; location.hash = location.hash === "#reportador-clasico" ? "reportador" : /^#(scores|calculos)-vm$/.test(location.hash) ? antes === "calculos-vm" && location.hash === "#scores-vm" ? antes : "sis-" + EN_PARA : location.hash === "#sis-" + EN_PARA ? "paraclinica" : Paginas.volver(location.hash.slice(1)) ? Paginas.volver(location.hash.slice(1)) : /^#(antidotos|oftalmologia)/.test(location.hash) ? (antes === "inicio" ? antes : "farmacologia") : procActual() ? (antes === "inicio" ? antes : "procedimientos") : n ? trasNota() : libActual() || location.hash === "#papelera" ? "notas" : s && antes === "sis-" + s ? antes : antes && antes !== location.hash.slice(1) && !/^(calc|nota)-/.test(antes) ? antes : c && esMed(c) ? "farmacologia" : "inicio"; }
  else if (d.desmarcar) { hecho[d.desmarcar] = {}; V.querySelectorAll("[data-hecho]").forEach(x => { x.checked = false; }); aviso("Lista sin marcas"); }
  else if (d.nuevo) borrarPaciente();
  else if (d.crear !== undefined) { const id = "n" + Date.now().toString(36); notas = [{ id, t: "", c: "", lib: d.crear }, ...notas]; persistir("notas", notas); ponBorr({ id, t: "", c: "", lib: d.crear }); location.hash = "nota-" + id; }
  else if (b.id === "n-copiar") copiaNota(n, b, $("#n-c").value); else if (b.id === "n-may") copiaNota(n, b, mayusculas($("#n-c").value));
  else if (b.id === "n-min") { ponBorr({ ...borr, c: minusculas(borr.c) }); nota(n); aviso("Revisa siglas y nombres propios"); }
  else if (b.id === "n-editar") { ponBorr({ id: n.id, t: n.t, c: n.c, lib: n.lib, mas: n.mas ?? [], pie: n.pie ?? "" }); nota(n); $("#n-c").focus({ preventScroll: true }); }
  else if (b.id === "n-guardar") { const cerrar = () => { dejarEdicion(); const y = notaActual(); y ? nota(y) : location.hash = "notas"; };
    if (!sinGuardar()) { cerrar(); aviso("No había cambios"); } else confirmar("¿Guardar los cambios?", "Reemplazarán el texto anterior de la nota.", "Guardar", () => { if (guardarNota()) { const y = notaActual(); y ? nota(y) : location.hash = "notas"; } }, "libreta"); }
  else if (b.id === "n-cancelar") { const cerrar = () => { dejarEdicion(); const y = notaActual(); y ? nota(y) : location.hash = "notas"; }; sinGuardar() ? confirmar("¿Descartar los cambios?", "La nota quedará como estaba.", "Descartar", cerrar) : cerrar(); }
  else if (b.id === "n-borrar") pedirEliminar(n, () => { ponBorr(null); location.hash = trasNota(); });
  else if (d.eliminar) { const x = notas.find(y => y.id === d.eliminar); if (x) pedirEliminar(x, () => { const q = $("#buscar-nota")?.value; if (q !== undefined) pintarNotas(q); else { const y = scrollY; pagina(); scrollTo(0, y); } }); }
  else if (d.restaurar) { const x = papelera.find(y => y.id === d.restaurar); if (x) restaurar(x); verPapelera(); }
  else if (d.definitivo) { const x = papelera.find(y => y.id === d.definitivo); if (x) confirmar("¿Eliminar para siempre?", `“${x.t || "Sin título"}” no se podrá recuperar.`, "Eliminar", () => { papelera = papelera.filter(y => y.id !== x.id); persistir("papelera", papelera); verPapelera(); aviso("Nota eliminada"); }); }
  else if (b.id === "vaciar") confirmar("¿Vaciar la papelera?", papelera.length > 1 ? `Las ${papelera.length} notas no se podrán recuperar.` : "La nota no se podrá recuperar.", "Vaciar", () => { papelera = []; persistir("papelera", papelera); verPapelera(); aviso("Papelera vacía"); });
  else if (Paginas.clic(b) || Ia.clic(b)); else if (d.rep) copiar(d.rep === "ia" ? Ia.salida() : reporteDe(repVivo(), repMay).texto, b);
  else if (b.id === "r-pegar" || b.id === "ia-pegar") pegarReporte();
  else if (b.id === "r-limpiar") { rep = ""; $("#r-txt").value = ""; pintarReporte(); $("#r-txt").focus({ preventScroll: true }); scrollTo(0, 0); }
  else if (b.id === "subir") { scrollTo({ top: 0, behavior: suave() }); }
  else if (d.may) { repMay = d.may === "si"; persistir("rep-mayus", repMay); const y = scrollY; pagina(); scrollTo(0, y); }
  else if (d.ir) location.hash = d.ir;
  else if (b.id === "crear-lib") crearLibreta();
  else if (b.id === "l-borrar") { const l = libActual(); if (enLibreta(l.id).length) aviso("Primero mueve o elimina sus notas"); else if (borrar !== l.id) { borrar = l.id; b.textContent = "Tocar otra vez para eliminar"; }
    else { libretas = libretas.filter(x => x !== l); persistir("libretas", libretas); location.hash = "notas"; } }
  else if (b.id === "c-sinc") { b.disabled = true; cuentas.sincronizar().then(() => { b.disabled = false; }); }
  else if (b.id === "c-salir") { b.disabled = true; cuentas.salir(borrar === "salir").then(k => { if (!k) { location.hash = "inicio"; location.reload(); return; }
      borrar = "salir"; const x = $("#c-salir"); x.disabled = false; x.textContent = `Hay ${k} ${k > 1 ? "cambios" : "cambio"} sin subir. Toca otra vez para salir y perder${k > 1 ? "los" : "lo"}`; }); }
  else if (b.id === "bloquear") { guardar("notas-hasta", 0); pagina(); aviso("Notas bloqueadas"); }
  else if (b.id === "exportar" && !abiertas()) { location.hash = "notas"; aviso("Desbloquea las notas para copiar el respaldo"); }
  else if (b.id === "exportar") { const t = JSON.stringify({ fav, libretas, notas, anot, papelera, ideas, diluciones: dilu }); $("#copia").value = t; copiar(t); }
  else if (b.id === "importar") restaurarCopia($("#copia").value);
});
/* Notas del sitio (notas.json): se agregan una sola vez en cada dispositivo. No reemplazan notas que ya existan ni devuelven
   las que se eliminaron; sin conexión, se intenta en la próxima apertura. */
async function traerNotas() {
  const van = cargar("privadas", 0); if (van >= 5 || borr) return; // sube este número cuando notas.json traiga cambios nuevos
  let o; try { const r = await fetch("notas.json"); if (!r.ok) return; o = await r.json(); } catch { return; }
  /* Correcciones a notas ya cargadas: solo cambia esa línea, así que lo que la persona editó se conserva. */
  const antesDe = [notas, papelera, libretas]; notas = notas.map(n => { const pie = o.pies?.[n.id]; let ls = n.c.split("\n"); for (const [a, b] of o.cambios?.[n.id] ?? []) ls = ls.map(l => l === a ? b : l); const c = ls.join("\n"), p = pie && n.pie === pie[0]; return c !== n.c || p ? { ...n, c, ...(p && { pie: pie[1] }) } : n; });
  /* Los egresos pasan de la libreta Egreso a la de su especialidad; se respeta el título o la libreta que la persona haya cambiado. */
  const egr = libretas.find(l => l.id === "nn-egr" || norm(l.n) === "egreso")?.id;
  const mover = n => { const e = o.egresos?.[n.id]; if (!e) return n; const x = { ...n }; if ([e[0], tituloCompleto(e[0])].includes(x.t)) x.t = tituloCompleto(e[1]);
    if (egr && x.lib === egr) { const m = (x.mas ?? []).filter(i => i !== egr && todasLib().some(l => l.id === i)); x.lib = m[0] ?? e[2]; delete x.mas; if (m.length > 1) x.mas = m.slice(1); if (!todasLib().some(l => l.id === x.lib)) return { ...n, t: x.t }; }
    return x; };
  if (van && van < 3) { notas = notas.map(mover); papelera = papelera.map(mover); if (![...notas, ...papelera].some(n => n.lib === "nn-egr" || n.mas?.includes("nn-egr"))) libretas = libretas.filter(l => l.id !== "nn-egr"); }
  if (JSON.stringify([notas, papelera, libretas]) !== JSON.stringify(antesDe)) {
    if (!["notas", "papelera", "libretas"].every((k, i) => guardar(k, [notas, papelera, libretas][i]))) { [notas, papelera, libretas] = antesDe; return; }
    if (/^#nota-nn-/.test(location.hash) || location.hash === "#notas" && !$("#buscar-nota")?.value) pagina(); }
  if (van) { guardar("privadas", 5); return; }
  const nuevas = o.notas.filter(x => ![...notas, ...papelera].some(y => y.id === x.id)); if (nuevas.length && !restaurarCopia(JSON.stringify({ ...o, notas: nuevas }), true)) return;
  guardar("privadas", 5);
}
function restaurarCopia(txt, callada) { try { const o = JSON.parse(txt);
      if (!Array.isArray(o.notas) || !o.notas.every(x => /^[\w-]+$/.test(x.id) && typeof x.t === "string" && typeof x.c === "string" && (x.mas === undefined || Array.isArray(x.mas) && x.mas.every(i => typeof i === "string")) && (x.pie === undefined || typeof x.pie === "string"))) throw 0;
      let ls = o.libretas ?? []; if (!Array.isArray(ls) || !ls.every(x => /^[\w-]+$/.test(x.id) && typeof x.n === "string")) throw 0;
      // Si ya existe una libreta con el mismo nombre, sus notas van a esa.
      const misma = new Map(ls.map(l => [l.id, libretas.find(y => y.id !== l.id && norm(y.n) === norm(l.n))?.id]).filter(x => x[1])); ls = ls.filter(l => !misma.has(l.id));
      if (misma.size) o.notas = o.notas.map(x => ({ ...x, lib: misma.get(x.lib) ?? x.lib, ...(x.mas && { mas: x.mas.map(i => misma.get(i) ?? i) }) }));
      const ps = o.papelera ?? []; if (!Array.isArray(ps) || !ps.every(x => /^[\w-]+$/.test(x.id) && typeof x.t === "string" && typeof x.c === "string" && Number.isFinite(x.del))) throw 0;
      const is = o.ideas ?? []; if (!Array.isArray(is) || !is.every(x => /^[\w-]+$/.test(x.id) && typeof x.t === "string" && Number.isFinite(x.f))) throw 0;
      ideas = [...is, ...ideas.filter(x => !is.some(y => y.id === x.id))]; persistir("ideas", ideas);
      for (const [k, x] of Object.entries(o.diluciones ?? {})) if (CALCS.some(y => y.id === k && y.goteo) && Array.isArray(x) && x.length === 2 && x.every(y => Number.isFinite(y) && y > 0)) dilu = { ...dilu, [k]: x }; persistir("diluciones", dilu);
      papelera = [...papelera, ...ps.filter(x => !papelera.some(y => y.id === x.id) && !notas.some(y => y.id === x.id))].filter(x => !o.notas.some(y => y.id === x.id));
      libretas = [...ls, ...libretas.filter(x => !ls.some(y => y.id === x.id))];
      notas = [...o.notas, ...notas.filter(x => !o.notas.some(y => y.id === x.id))]; fav = [...fav, ...(Array.isArray(o.fav) ? o.fav.map(id => id === "gasesav" ? "gases" : id) : [])].filter((id, i, l) => l.indexOf(id) === i && CALCS.some(k => k.id === id));
      anot = { ...anot, ...o.anot }; unirGases(); unificar(); persistir("libretas", libretas);
      persistir("fav", fav); persistir("anot", anot); persistir("notas", notas); persistir("papelera", papelera); depurar(); if (!callada) pagina(); else if (location.hash === "#notas" && $("#buscar-nota")?.value === "") pintarNotas(""); if (cargar("notas", []).length !== notas.length) { aviso("No hay espacio en este dispositivo para guardar las notas"); return false; } if (!callada) aviso(`Listo: ${o.notas.length} notas cargadas`); return true; } catch { aviso("El respaldo no es válido"); return false; } }
document.addEventListener("change", async ev => { const e = ev.target; if (e.id !== "cargar-archivo" || !e.files[0]) return; const t = await e.files[0].text(); e.value = ""; restaurarCopia(t); });
/* Botón flotante para volver arriba: sale al devolverse o al llegar al final; mientras se baja leyendo se esconde para no tapar nada. */
let yAntes = 0, sube = false;
addEventListener("scroll", () => { const s = $("#subir"), fin = document.documentElement.scrollHeight - innerHeight - scrollY < 70, d = scrollY - yAntes; if (Math.abs(d) > 6) { sube = d < 0; yAntes = scrollY; } s.hidden = scrollY < 300 || !sube && !fin; s.classList.toggle("alto", fin); }, { passive: true });
document.addEventListener("input", ev => {
  const e = ev.target, c = calcActual(), n = notaActual();
  if (Paginas.escribir(e) || Ia.escribir(e)); else if (e.id === "buscar") buscar(e.value);
  else if (e.id === "idea-t") idea.t = e.value;
  else if (e.id === "r-txt") { rep = e.value; pintarReporte(); }
  else if (e.id === "g-txt") leerPegado(c, e.value);
  else if (e.id === "buscar-nota") pintarNotas(e.value);
  else if (e.id === "buscar-vade") pintarVade(e.value);
  else if (e.id === "ojo-q") { ojo.q = e.value; pintarOjo(); }
  else if (e.dataset.ojo) { ojo[e.dataset.ojo] = e.tagName === "SELECT" ? e.value : e.value.replace(/\D/g, ""); pintarOjo(); }
  else if (e.id === "ant-q") { anti.q = e.value; pintarAntidotos(); } else if (e.id === "ant-inr") { anti.inr = e.value; pintarAntidotos(); }
  else if (e.id === "p-peso" && $("#ant-res")) { pac.peso = e.value; pintarAntidotos(); }
  else if (n && e.dataset.hueco) { (lleno[n.id] ??= {})[e.dataset.hueco] = e.value; $("#n-c").value = llenar(n.c, valores(n)); V.querySelectorAll(".copia").forEach(x => x.setAttribute("aria-pressed", "false")); altoNota(); }
  else if (e.id === "l-n") { const l = libActual(), t = e.value.trim(); if (l && t) { l.n = t; persistir("libretas", libretas); } }
  else if (n && e.id === "n-lib") ponBorr({ ...borr, lib: e.value });
  else if (n && e.id === "n-pie") ponBorr({ ...borr, pie: e.value });
  else if (n && e.dataset.mas) ponBorr({ ...borr, mas: e.checked ? [...(borr.mas ?? []), e.dataset.mas] : (borr.mas ?? []).filter(i => i !== e.dataset.mas) });
  else if (c && e.dataset.nq) { const q = cuentaDe(c, e.dataset.nq), k = llaveNota(c, q); if (e.value === q.nota) delete anot[k]; else anot[k] = e.value; persistir("anot", anot); altoDe(e); V.querySelector(`[data-nqr="${q.id}"]`).hidden = e.value === q.nota; }
  else if (e.id === "anot") { anot[c.id] = e.value; persistir("anot", anot); }
  else if (n && e.id === "n-t") ponBorr({ ...borr, t: e.value });
  else if (n && e.id === "n-c") { ponBorr({ ...borr, c: e.value }); altoNota(); }
  else if (e.dataset.hecho) { const o = hecho[procActual().id]; if (e.checked) o[e.dataset.hecho] = true; else delete o[e.dataset.hecho]; }
  else if (procActual() && e.id.startsWith("p-")) { pac[e.id.slice(2)] = e.value; pintarProc(procActual()); }
  else if (c && e.id.startsWith("p-")) { pac[e.id.slice(2)] = e.value; pintar(c); }
  else if (c && e.dataset.casilla) { const o = sel[c.id], k = e.dataset.casilla; if (e.checked) o[k] = 1; else delete o[k]; pintar(c); }
  else if (c && e.id.startsWith("x-")) { const k = e.id.slice(2), x = ext[c.id];
    if (k === "ok") x.ok = e.checked;
    else { x[k] = e.value; if (c.conc) { x.ok = false; $("#x-ok").checked = false; }
      if (c.goteo && (k === "dosis" || k === "ml")) x.de = k; }
    pintar(c); }
});
V.addEventListener("focusout", ev => { const c = calcActual(); if (c && enRapido(c) && ev.target.matches(".datos input")) setTimeout(() => { if (calcActual() === c && $("#q-" + PANELES[c.id].sec[0][1][0].id)) pintarRapido(c); }); });
document.addEventListener("toggle", ev => { const a = ev.target.dataset?.ant; if (a) { anti.ab = anti.ab.filter(x => x !== a); if (ev.target.open) anti.ab.push(a); } const g = ev.target.dataset?.grupo; if (!g || ev.target.open === abiertos.includes(g)) return;
  abiertos = ev.target.open ? [...abiertos, g] : abiertos.filter(x => x !== g); guardar("notas-abiertas", abiertos); }, true);
document.addEventListener("input", pintarKg);
/* Al terminar de escribir el título se completa con nombre y sigla. */
const completarTitulos = () => { let hubo = false; notas = notas.map(n => { const t = tituloCompleto(n.t); if (t === n.t) return n; hubo = true; return { ...n, t }; }); if (hubo) persistir("notas", notas); };
let antes = "", actual = location.hash.slice(1), origen = /^(ajustes$|ideas$|estudios(-|$))/.test(actual) ? "" : actual;
addEventListener("hashchange", () => {
  if (location.hash.startsWith("#cargar=")) { location.replace("#notas"); return; }
  /* Salir de una nota con cambios sin guardar: se vuelve a ella y se pregunta. */
  if (borr && actual === "nota-" + borr.id && location.hash !== "#" + actual && location.hash !== "#paro") { if (sinGuardar()) { const va = location.hash; history.replaceState(null, "", "#" + actual); if (document.querySelector("dialog[open]")) return;
    confirmar("Tienes cambios sin guardar", "¿Qué hacemos con ellos?", "Guardar", () => { if (guardarNota()) location.hash = va; }, "libreta", ["Descartar", () => { dejarEdicion(); location.hash = va; }]); return; } dejarEdicion(); }
  antes = actual; actual = location.hash.slice(1); if (!/^(ajustes$|ideas$|estudios(-|$))/.test(actual)) origen = actual; completarTitulos(); pagina(); });
document.addEventListener("submit", async ev => { ev.preventDefault(); const f = ev.target, b = f.querySelector("button:not([type])"), e = f.querySelector(".error"); e.textContent = "";
  if (f.id === "f-entrar") { b.disabled = true; const mal = await cuentas.entrar($("#c-usuario").value, $("#c-clave").value); b.disabled = false; e.textContent = mal; if (!mal) { pagina(); aviso("Entraste a tu cuenta"); } }
  else if (f.id === "f-abrir") { b.disabled = true; const bien = await claveBien($("#k-abrir").value); b.disabled = false; if (!bien) { e.textContent = "Contraseña incorrecta."; $("#k-abrir").select(); return; }
    if (!guardar("notas-hasta", Date.now() + HORA)) { e.textContent = "Este navegador no permite guardar el desbloqueo."; return; } pagina(); vigilarNotas(); aviso("Notas abiertas por 1 hora"); }
  else if (f.id === "f-nclave") { const t = $("#k-nueva").value.trim(); if (t.length < 6) { e.textContent = "Usa mínimo 6 caracteres."; return; } if (t !== $("#k-repite").value.trim()) { e.textContent = "Las contraseñas no coinciden."; return; }
    b.disabled = true; const bien = await claveBien($("#k-actual").value), s = crypto.randomUUID(), h = bien && await huella(t, s); b.disabled = false; if (!bien) { e.textContent = "La contraseña actual no es correcta."; return; }
    if (!guardar("clave", { s, h, num: /^\d+$/.test(t) })) { e.textContent = "No se pudo guardar en este dispositivo."; return; } f.reset(); f.closest("details").open = false; aviso("Contraseña cambiada"); }
  else if (f.id === "f-clave") { if ($("#c-nueva").value !== $("#c-repite").value) { e.textContent = "Las contraseñas no coinciden."; return; }
    b.disabled = true; const mal = await cuentas.cambiarClave($("#c-nueva").value); b.disabled = false; e.textContent = mal; if (!mal) { f.reset(); aviso("Contraseña cambiada"); } } });
/* iPhone: al cerrarse el teclado, a veces deja la vista corrida y la barra de abajo queda en media pantalla.
   Cuando todo está quieto se mide cuánto le falta a la barra para llegar al borde: primero se intenta que el iPhone lo corrija y, si no, se corre lo fijo. */
const vista = window.visualViewport;
if (vista) {
  let toque = false, reloj = 0, corrido = 0, alto = {};
  const falta = () => vista.scale > 1.01 || !$("nav").offsetWidth ? 0 : Math.round(vista.offsetTop + vista.height - ($("nav").getBoundingClientRect().bottom - corrido) - parseFloat(getComputedStyle($("nav")).bottom)); // descuenta la separación de la barra a la base, si la tiene
  const poner = x => { corrido = x > 8 ? x : 0; document.documentElement.style.setProperty("--corrido", corrido + "px"); };
  const escribe = () => !!document.activeElement?.matches("textarea:not([readonly]),select,input:not([type=checkbox])");
  const acomodar = () => {
    if (toque) return; const y = scrollY;
    if (navigator.standalone && !escribe()) { // la ventana quedó encogida, como si el teclado siguiera abierto
      const k = innerWidth, m = alto[k] = Math.max(alto[k] ?? 0, innerHeight); if (m - innerHeight > 8) { document.body.style.display = "none"; void document.body.offsetHeight; document.body.style.display = ""; scrollTo(0, y); } }
    if (falta() > 8 && !corrido) { scrollTo(0, y > 0 ? y - 1 : 1); scrollTo(0, y); }
    poner(falta());
  };
  const luego = () => { clearTimeout(reloj); reloj = setTimeout(acomodar, 150); };
  for (const x of ["resize", "scroll"]) vista.addEventListener(x, luego);
  for (const x of ["scroll", "focusout", "focusin", "hashchange", "pageshow"]) addEventListener(x, () => { luego(); if (x === "focusout") setTimeout(acomodar, 600); }, { passive: true });
  addEventListener("touchstart", () => { toque = true; }, { passive: true }); for (const x of ["touchend", "touchcancel"]) addEventListener(x, ev => { toque = ev.touches.length > 0; luego(); }, { passive: true });
  acomodar();
}
const Paginas = PantallaPaginas({ rejilla, $, V, esc, coma, norm, titulo, fuentes, linea, icono, fino, campo, datosExtra, pintarReporte, alertas, esAlerta, get pac() { return pac; }, get sel() { return sel; }, get ext() { return ext; }, get rep() { return repVivo(); }, get antes() { return antes; } });
const Ia = PantallaIA({ $, V, esc, linea, titulo, aviso, pintarReporte, confirmar, ops: opsRep, reporteDe, sinIdentidad, pulirIA, compararReportes, mayus: t => (repMay ? mayusculas(t) : t) });
const paro = PantallaParo({ $, V, guardar, cargar, quitar: k => { try { localStorage.removeItem("urg-" + k); } catch { /* nada que quitar */ } }, copiar, mayusculas, confirmar, aviso, linea, titulo, fuentes, icono, peso: () => leer(pac.peso, CAMPOS.peso[2], CAMPOS.peso[3]) });
if (paro.activo()) { history.replaceState(null, "", "#paro"); actual = "paro"; }
/* Lo que cambió otra pestaña u otro dispositivo se vuelve a leer del almacenamiento. */
const releer = () => { fav = cargar("fav", fav); notas = cargar("notas", notas); libretas = cargar("libretas", libretas); anot = cargar("anot", anot); papelera = cargar("papelera", papelera); };
/* Repinta sin quitarle el teclado a quien está escribiendo. */
function refrescar(claves) {
  const h = location.hash.slice(1), e = document.activeElement, escribe = e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName), y = scrollY;
  if (h === "ajustes") { if (!cuentas) return; const x = $("#c-estado"); if (x) x.textContent = cuentas.estado(); if (!!x !== !!(cuentas.sesion() && !cuentas.sesion().vencida) && !escribe) pagina(); return; }
  if (!claves.length || /^reportador/.test(h)) return;
  if (h.startsWith("nota-") ? claves.includes("nota:" + h.slice(5)) : !escribe) { pagina(); scrollTo(0, y); }
}
addEventListener("storage", ev => { if (ev.key === "urg-ideas") { ideas = cargar("ideas", ideas); if (location.hash === "#ideas") pintarIdeas(); } else if (ev.key === "urg-sesion" && !!ev.newValue !== !!ev.oldValue) location.reload(); else if (/^urg-(fav|notas|libretas|anot|papelera)$/.test(ev.key ?? "")) { releer(); refrescar(["nota:" + (notaActual()?.id ?? "")]); } });
cuentas = typeof Cuentas === "function" ? Cuentas({ guardar, cargar, alCambiar: refrescar,
  leer: () => { releer(); return { fav, notas, libretas, anot, papelera }; },
  poner: d => { ({ fav, notas, libretas, anot, papelera } = d); unificar(); return [["fav", fav], ["notas", notas], ["libretas", libretas], ["anot", anot], ["papelera", papelera]].every(([k, v]) => guardar(k, v)); },
  defecto: () => Object.fromEntries([...PLANTILLAS, ...NOTAS_PROC].map(p => ["nota:" + p.id, JSON.stringify([tituloCompleto(p.t), p.c, p.lib])])) }) : null;
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ pac, sel, ext, ruta, rep, gas }));
const arrancar = d => { if (d?.pac) { ({ pac, sel, ext, ruta } = d); rep = typeof d.rep === "string" ? d.rep : ""; gas = typeof d.gas === "string" ? d.gas : ""; } depurar(); pagina(); };
if (borr) { if (sinGuardar()) { history.replaceState(null, "", "#nota-" + borr.id); actual = "nota-" + borr.id; aviso("Recuperé cambios sin guardar"); } else dejarEdicion(); }
hot?.ready ? hot.ready(arrancar) : arrancar(hot?.data);
if (location.hash.startsWith("#cargar=")) { history.replaceState(null, "", "#notas"); actual = "notas"; pagina(); }
traerNotas(); vigilarNotas();
/* Versión nueva: se descarga en segundo plano y espera a que la persona toque Actualizar. En un paro no se muestra. */
if ("serviceWorker" in navigator && !window.claude) {
  let espera = null, toco = false, luego = null, reg = null; const sw = navigator.serviceWorker, caja = $("#nueva");
  const mostrar = w => { if (w) espera = w; caja.hidden = !espera || espera === luego || espera.state === "redundant" || paro.activo() || location.hash === "#paro"; };
  $("#nueva-si").onclick = () => { const va = () => { toco = true; $("#nueva-si").disabled = true; (reg?.waiting ?? espera).postMessage("actualizar"); setTimeout(() => location.reload(), 4000); }; // si el navegador no avisa del cambio, se recarga igual
    caja.hidden = true;
    rep || Ia.hay() || gas || Object.keys(pac).length || sinGuardar() ? confirmar("¿Actualizar ahora?", "Se borran los datos del paciente que hayas escrito. Tus notas y favoritos se conservan.", "Actualizar", va, "deshacer") : va(); };
  $("#nueva-no").onclick = () => { luego = espera; mostrar(); };
  sw.addEventListener("controllerchange", () => { if (toco) location.reload(); }); addEventListener("hashchange", () => mostrar());
  sw.register("sw.js").then(r => { reg = r; const ver = w => w?.addEventListener("statechange", () => { if (w.state === "installed" && sw.controller) mostrar(w); });
    if (r.waiting && sw.controller) mostrar(r.waiting); ver(r.installing); r.addEventListener("updatefound", () => ver(r.installing));
    const buscarNueva = () => { if (document.visibilityState === "visible") r.update().then(() => { if (r.waiting && sw.controller) mostrar(r.waiting); }, () => {}); };
    document.addEventListener("visibilitychange", buscarNueva); setInterval(buscarNueva, 30 * 6e4); }).catch(() => {});
}
}
