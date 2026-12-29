# Urgencias y emergencias 🚑

Webapp para adultos: scores, dosis, infusiones, algoritmos y notas, por sistemas. Funciona sin internet una vez instalada.

- `web/datos.js`: contenido clínico y fórmulas. Aquí se agregan calculadoras.
- `web/scores.js`: 100 scores en formato compacto.
- `web/gases.js`: lector e intérprete de gases, y ventilación mecánica.
- `web/reportes.js`: nombres de exámenes y reglas del reportador.
- `web/app.js`, `web/estilos.css`, `web/index.html`: interfaz.
- `web/sw.js`: uso sin conexión. Sube `VERSION` en cada publicación.
- Publicar en Cloudflare Workers: `npx wrangler deploy` (requiere `CLOUDFLARE_API_TOKEN`).
- Pruebas: `node --test pruebas/formulas.test.js pruebas/scores.test.js`

Los datos del paciente no se guardan. Notas y favoritos quedan solo en el dispositivo.
Todo el contenido es borrador hasta su revisión clínica. No subas datos de pacientes ni material con derechos de autor.
