# Urgencias y emergencias 🚑

Webapp para adultos: scores, dosis, infusiones, algoritmos y notas, por sistemas. Funciona sin internet una vez instalada.

- `web/datos.js`: contenido clínico y fórmulas. Aquí se agregan calculadoras.
- `web/scores.js`: 100 scores en formato compacto.
- `web/gases.js`: lector e intérprete de gases, y ventilación mecánica.
- `web/reportes.js`: nombres de exámenes y reglas del reportador.
- `web/app.js`, `web/estilos.css`, `web/index.html`: interfaz.
- `web/config.js`: proyecto de Supabase para las cuentas. Solo la clave pública.
- `web/cuentas.js`: entrada y sincronización. `supabase/tablas.sql` crea la tabla.
- `web/sw.js`: uso sin conexión. Sube `VERSION` en cada publicación.
- Publicación: cada cambio en la rama conectada a Cloudflare (proyecto `emergency`) se publica solo en https://emergency.jlamber29.workers.dev. A mano: `npx wrangler deploy`.
- Pruebas: `node --test pruebas/formulas.test.js pruebas/scores.test.js`

Los datos del paciente no se guardan. Notas y favoritos quedan en el dispositivo y, si se entra con una cuenta, también en ella.
Las herramientas existentes el 29/12/2026 figuran como revisadas por Joe. Las nuevas, o las que cambien su cálculo, se agregan a `SIN_REVISAR` en `web/app.js` y quedan como borrador hasta su revisión clínica. No subas datos de pacientes ni material con derechos de autor.
