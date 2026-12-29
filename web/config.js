/* Cuentas: dirección del proyecto de Supabase y su clave pública ("publishable" o "anon").
   Nunca la clave "secret" ni "service_role": este archivo lo puede leer cualquiera.
   Vacías, la app funciona sin cuentas. Al cambiar la dirección, cámbiala también en _headers (connect-src). */
const SUPABASE = { url: "", clave: "" };
