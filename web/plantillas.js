/* Notas de procedimientos que se llenan solas. {Campo} deja un espacio por llenar; {Campo: a/b} deja elegir.
   Se siembran una sola vez en la libreta "Notas de procedimientos"; desde ahí son de la persona y se editan como cualquier nota. */
const NOTAS_PROC = [
  { id: "np-sir", t: "Secuencia de intubación rápida (SIR)", c: `.::: NOTA SECUENCIA DE INTUBACIÓN RÁPIDA :::.

Paciente de {Edad} años, {Peso} kg, con indicación de manejo avanzado de la vía aérea por {Indicación}. {Consentimiento: Se explica el procedimiento y se obtiene consentimiento/Procedimiento de urgencia vital, sin posibilidad de consentimiento}. Predictores de vía aérea difícil: {Predictores de vía aérea difícil}.

Bajo monitoría continua se preoxigena con {Preoxigenación: mascarilla de no reinhalación/bolsa-válvula-mascarilla/ventilación no invasiva/cánula de alto flujo}. Se administra {Inductor: etomidato/ketamina/propofol/midazolam} {Dosis del inductor (mg)} mg IV y {Relajante: rocuronio/succinilcolina} {Dosis del relajante (mg)} mg IV. Se realiza {Laringoscopia: videolaringoscopia/laringoscopia directa}, Cormack-Lehane {Cormack: I/II/III/IV}, y se avanza tubo orotraqueal # {Número de tubo}, fijado a {Profundidad (cm)} cm en la comisura, en {Intentos} intento(s). Se confirma posición con {Confirmación: capnografía de onda y auscultación/capnografía de onda/auscultación}.

SpO₂ mínima {SpO₂ mínima (%)} %. Presión arterial posterior {Presión arterial posterior} mmHg. Complicaciones: {Complicaciones}. Se inicia sedoanalgesia con {Sedoanalgesia} y ventilación mecánica invasiva. Se solicita radiografía de tórax y gases arteriales de control.` },
  { id: "np-cvc", t: "Catéter venoso central (CVC)", c: `.::: NOTA PASO DE CATÉTER VENOSO CENTRAL :::.

Paciente de {Edad} años, con indicación de acceso venoso central por {Indicación}. {Consentimiento: Se explica el procedimiento y se obtiene consentimiento/Procedimiento de urgencia vital, sin posibilidad de consentimiento}.

Con previa asepsia y antisepsia y máximas barreras estériles, se infiltra lidocaína {Lidocaína: SIN epinefrina al 1 %/SIN epinefrina al 2 %}. Se punciona vena {Vena: yugular interna/subclavia/femoral} {Lado: derecha/izquierda} {Guía: con guía ecográfica en tiempo real/por referencias anatómicas}, en {Intentos} intento(s), con retorno venoso adecuado. Por técnica de Seldinger se avanza guía, {Confirmación de la guía: con posición intravenosa confirmada por ecografía/sin confirmación ecográfica}, se dilata y se avanza catéter de {Lúmenes: 1/2/3/4} lúmenes hasta {Profundidad (cm)} cm. Se retira la guía completa. Se verifica retorno y permeabilidad de todos los lúmenes, se fija y se cubre con apósito estéril.

Complicaciones: {Complicaciones}. {Control: Se solicita radiografía de tórax de control/No requiere radiografía de control}.` },
  { id: "np-torax", t: "Toracostomía (tubo de tórax)", c: `.::: NOTA TORACOSTOMÍA :::.

Paciente de {Edad} años, con {Diagnóstico: neumotórax/hemotórax/hemoneumotórax/derrame pleural/empiema} {Lado: derecho/izquierdo}. {Consentimiento: Se explica el procedimiento y se obtiene consentimiento/Procedimiento de urgencia vital, sin posibilidad de consentimiento}. Se confirma lateralidad con examen físico e imagen.

Con previa asepsia y antisepsia, se infiltra lidocaína {Lidocaína: SIN epinefrina al 1 %/SIN epinefrina al 2 %}, {Volumen de lidocaína (mL)} mL. En {Espacio intercostal: cuarto/quinto} espacio intercostal, línea axilar {Línea axilar: anterior/media}, por técnica {Técnica: abierta con disección roma y exploración digital/de Seldinger}, se avanza tubo # {Número de tubo} Fr hasta {Profundidad (cm)} cm. Se conecta a sello de agua, con salida de {Drenaje inicial}. Se fija a piel con {Sutura} y se cubre con apósito.

{Oscilación: Columna oscilante/Columna sin oscilación}, {Burbujeo: con burbujeo/sin burbujeo}. Complicaciones: {Complicaciones}. Se solicita radiografía de tórax de control.` },
  { id: "np-toraco", t: "Toracocentesis", c: `.::: NOTA TORACOCENTESIS :::.

Paciente de {Edad} años, con derrame pleural {Lado: derecho/izquierdo}, para toracocentesis {Objetivo: diagnóstica/terapéutica/diagnóstica y terapéutica}. Se explica el procedimiento y se obtiene consentimiento.

Bajo guía ecográfica se marca el sitio de punción en {Sitio de punción}. Con previa asepsia y antisepsia, se infiltra lidocaína {Lidocaína: SIN epinefrina al 1 %/SIN epinefrina al 2 %} hasta pleura. Se punciona sobre el borde superior de la costilla y se obtiene líquido {Aspecto: seroso/serohemático/hemático/turbio/purulento/quiloso}, {Volumen (mL)} mL en total. Se retira el catéter y se cubre con apósito.

Se envían muestras para {Estudios enviados}. Complicaciones: {Complicaciones}. {Control: Se solicita imagen de control/Ecografía posterior con deslizamiento pleural presente/Sin indicación de imagen de control}.` },
  { id: "np-para", t: "Paracentesis", c: `.::: NOTA PARACENTESIS :::.

Paciente de {Edad} años, con ascitis, para paracentesis {Objetivo: diagnóstica/evacuatoria/diagnóstica y evacuatoria}. Se explica el procedimiento y se obtiene consentimiento.

{Guía: Bajo guía ecográfica/Por referencias anatómicas} se elige punto en cuadrante inferior {Lado: izquierdo/derecho}, lejos de vasos y cicatrices. Con previa asepsia y antisepsia, se infiltra lidocaína {Lidocaína: SIN epinefrina al 1 %/SIN epinefrina al 2 %} hasta peritoneo. Con técnica en Z se punciona y se obtiene líquido {Aspecto: seroso/amarillo claro/turbio/hemático/quiloso}, {Volumen extraído (L)} litros. Se retira el catéter y se cubre con apósito.

Se envían muestras para {Estudios enviados}. Albúmina: {Albúmina administrada: no requiere/20 g IV/40 g IV/60 g IV/80 g IV}. Complicaciones: {Complicaciones}.` },
  { id: "np-pl", t: "Punción lumbar", c: `.::: NOTA PUNCIÓN LUMBAR :::.

Paciente de {Edad} años, con indicación de punción lumbar por {Indicación}. TAC de cráneo previa: {TAC previa: sin contraindicación/no requerida/no realizada}. Se explica el procedimiento y se obtiene consentimiento.

En posición {Posición: decúbito lateral/sentado}, con previa asepsia y antisepsia, se infiltra lidocaína {Lidocaína: SIN epinefrina al 1 %/SIN epinefrina al 2 %}. Se punciona espacio {Espacio: L3-L4/L4-L5/L5-S1} con aguja # {Calibre: 20/22/25} {Tipo de aguja: atraumática/de bisel cortante}, en {Intentos} intento(s). Presión de apertura {Presión de apertura (cmH₂O)} cmH₂O. Se obtiene líquido cefalorraquídeo {Aspecto: cristal de roca/turbio/hemático/xantocrómico}, {Volumen (mL)} mL, distribuido en {Tubos: 3/4} tubos. Se reintroduce el estilete, se retira la aguja y se cubre con apósito.

Se envían muestras para {Estudios enviados}. Complicaciones: {Complicaciones}.` },
  { id: "np-cardiov", t: "Cardioversión eléctrica", c: `.::: NOTA CARDIOVERSIÓN ELÉCTRICA :::.

Paciente de {Edad} años, {Peso} kg, con {Ritmo inicial: fibrilación auricular/aleteo auricular/taquicardia supraventricular/taquicardia ventricular monomórfica con pulso}, {Motivo: inestable hemodinámicamente/estable, programada}. {Consentimiento: Se explica el procedimiento y se obtiene consentimiento/Procedimiento de urgencia vital, sin posibilidad de consentimiento}. Anticoagulación previa: {Anticoagulación previa}.

Bajo monitoría continua, oxígeno suplementario y equipo de vía aérea disponible, se administra {Sedante: propofol/etomidato/midazolam/ketamina} {Dosis del sedante (mg)} mg IV. Con parches en posición {Posición de los parches: anterolateral/anteroposterior} se realiza descarga sincronizada de {Energía (J)} J, {Número de descargas} descarga(s). Ritmo posterior: {Ritmo posterior}.

Presión arterial posterior {Presión arterial posterior} mmHg. Complicaciones: {Complicaciones}. Se toma ECG de 12 derivaciones de control. Plan de anticoagulación: {Plan de anticoagulación}.` },
].map(n => ({ ...n, lib: "procs" }));
const ESPACIO = /\{([^{}:\n]{1,60})(?::([^{}\n]*))?\}/g;
/* Espacios de una nota, sin repetir: [{n: nombre, ops: opciones o null}]. */
const espacios = t => { const m = new Map(); for (const [, n, o] of t.matchAll(ESPACIO)) { const k = n.trim(); if (k && !m.get(k)?.ops) m.set(k, { n: k, ops: o?.split("/").map(x => x.trim()).filter(Boolean) ?? null }); } return [...m.values()]; };
/* Reemplaza lo llenado; lo pendiente queda como ___ para que se note. */
const llenar = (t, d) => t.replace(ESPACIO, (_, n) => String(d[n.trim()] ?? "").trim() || "___");
/* Idea guardada para más adelante. */
const IDEA_PARO = { id: "modo-paro", dest: true, t: `Modo paro

Una pantalla para usar durante la reanimación:
- Cronómetro de RCP con aviso cada 2 minutos para revisar ritmo y cambiar compresor.
- Botón de adrenalina que registra la hora y avisa a los 3 a 5 minutos.
- Registro de descargas, con energía y ritmo.
- Causas reversibles (H y T) para marcar.
- Resumen con horas al terminar, listo para copiar en la nota.

Por decidir: cómo entrar rápido, si suena o vibra, y si se integra con Procedimientos o Farmacología.` };
if (typeof module !== "undefined") module.exports = { NOTAS_PROC, espacios, llenar, IDEA_PARO };
