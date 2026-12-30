# Urgencias y emergencias 🚑

Webapp para adultos: scores, dosis, goteos, antídotos y notas, por sistemas. Funciona sin internet una vez instalada.

- `web/datos.js`: contenido clínico y fórmulas. Aquí se agregan calculadoras.
- `web/scores.js`: 100 scores en formato compacto.
- `web/gases.js`: intérprete de gases, que usa la herramienta Gases arteriales de `web/paraclinica.js`, y ventilación mecánica.
- `web/reportes.js`: nombres de exámenes y reglas del reportador. Lee el formato de SAHI/LABCORE y sale con el formato de Joe; un examen fuera de la lista se reporta igual con su nombre.
- Ideas y documentos (ícono junto a Ajustes): ideas en localStorage y en el respaldo; documentos en IndexedDB `urg-docs`, solo en el dispositivo.
- `web/app.js`, `web/estilos.css`, `web/index.html`: interfaz.
- `web/paraclinica.js`: pestaña Paraclínica: gases arteriales y venosos, y hemodinamia por ecocardiografía.
- `web/procedimientos.js`: pestaña Procedimientos, listas de SIR, CVC, tubo de tórax, toracocentesis, paracentesis, punción lumbar y cardioversión.
- `web/farmacologia.js`: pestaña Vademécum: goteos (dosis y mL/h en ambos sentidos), furosemida con FRI, y reversión y antídotos.
- `web/oftalmologia.js`: vademécum de oftalmología, con fórmulas para copiar.
- `web/dosis.js`: dosis por peso, ajuste renal y antibióticos por foco (contenido y cuentas).
- `web/ecg.js` y `web/ecg/`: ECG de alto riesgo. Trazados de LITFL con licencia CC BY-NC-SA 4.0: conserva el crédito y no los uses con fines comerciales (ver `web/ecg/LICENCIA.txt`).
- `web/estudios.js`: estudios y ensayos clínicos (botón de microscopio), con cifras del resumen en PubMed.
- `web/ia.js`: reportador con foto (tapar, recortar, leer y comparar). El clásico, de texto pegado, está en `web/app.js` (`#reportador-clasico`).
- `ia/formato.mjs`: instrucciones con el formato del reporte para la IA.
- `ia/worker.mjs`: `/api/leer`, que pasa la foto a texto con Workers AI, y `/api/reportar`, que arma el reporte con IA a partir del texto sin identificación. Sin clave: solo atiende a la propia página y con tope por minuto (`wrangler.jsonc`). No guarda ni registra nada.
- `web/paginas.js`: páginas de los anteriores y paso del reportador a los scores.
- `web/notas.json`: notas del sitio; se agregan una vez en cada dispositivo.
- `web/usos.js`: para qué sirve y en quién se usa cada herramienta.
- `web/plantillas.js`: notas de procedimientos que se llenan, con espacios `{Campo}` y `{Campo: a/b}`.
- `web/paro.js`: modo RCP (AHA 2025): cronómetro, avisos y registro. El estado es una lista de sucesos guardada en `urg-paro` y se borra al salir.
- `web/config.js`: proyecto de Supabase para las cuentas. Solo la clave pública.
- `web/cuentas.js`: entrada con usuario y contraseña, y sincronización. Crear una cuenta: en Supabase, Authentication, Users, Add user, con el correo `usuario@emergency.jlamber29.workers.dev` y "Auto Confirm User". `supabase/tablas.sql` crea la tabla.
- `web/sw.js`: uso sin conexión. Sube `VERSION` en cada publicación, junto con `EDICION` (número y fecha) en `web/app.js`.
- Publicación: cada cambio en la rama conectada a Cloudflare (proyecto `emergency`) se publica solo en https://emergency.jlamber29.workers.dev. A mano: `npx wrangler deploy`.
- Pruebas: `node --test pruebas/formulas.test.js pruebas/scores.test.js`

Los datos del paciente no se guardan. Notas y favoritos quedan en el dispositivo y, si se entra con una cuenta, también en ella.
No subas datos de pacientes ni material con derechos de autor.
