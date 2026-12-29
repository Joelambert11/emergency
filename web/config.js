/* Cuentas: dirección del proyecto de Supabase y su clave pública ("publishable" o "anon").
   Nunca la clave "secret" ni "service_role": este archivo lo puede leer cualquiera.
   dominio: Supabase identifica cada cuenta con un correo; el usuario "ana" es ana@dominio. No se envían correos.
   Vacías (""), la app funciona sin cuentas ni página de entrada. Al cambiar la dirección, cámbiala también en _headers (connect-src). */
/* activo: false apaga las cuentas y la página de entrada; las notas quedan solo en cada dispositivo. Con true vuelven, y lo guardado se une a la cuenta al entrar. */
const SUPABASE = { activo: false, url: "https://bilhtiaxgaxlspshayhx.supabase.co", clave: "sb_publishable_9koYl6v3pQJ4-VINBgWLeA_lxKDeV24", dominio: "emergency.jlamber29.workers.dev" };
