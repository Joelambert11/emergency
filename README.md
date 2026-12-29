# Calculadora de urgencias

Webapp para adultos: scores, dosis, infusiones, algoritmos y notas, por sistemas. Funciona sin internet una vez instalada.

- `datos.js`: contenido clínico y fórmulas. Aquí se agregan calculadoras.
- `app.js`, `estilos.css`, `index.html`: interfaz.
- `sw.js`: uso sin conexión. Sube `VERSION` en cada publicación.
- Pruebas: `node --test pruebas/formulas.test.js`

Los datos del paciente no se guardan. Notas y favoritos quedan solo en el dispositivo.
Todo el contenido es borrador hasta su revisión clínica. No subas datos de pacientes ni material con derechos de autor.
