/* Cuentas: dirección del proyecto de Supabase y su clave pública ("publishable" o "anon").
   Nunca la clave "secret" ni "service_role": este archivo lo puede leer cualquiera.
   dominio: Supabase identifica cada cuenta con un correo; el usuario "ana" es ana@dominio. No se envían correos.
   Vacías (""), la app funciona sin cuentas ni página de entrada. Al cambiar la dirección, cámbiala también en _headers (connect-src). */
const SUPABASE = { url: "https://bilhtiaxgaxlspshayhx.supabase.co", clave: "sb_publishable_9koYl6v3pQJ4-VINBgWLeA_lxKDeV24", dominio: "emergency.jlamber29.workers.dev" };
