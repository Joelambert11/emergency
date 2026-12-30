/* Cuentas y sincronización con Supabase, sin librerías. La app pide entrar una vez en cada dispositivo y después sirve sin señal; al volver la señal se suben los cambios.
   Nunca recibe datos del paciente: app.js solo le entrega fav, notas, libretas, anot y papelera.
   En el dispositivo: "urg-sesion" (entrada) y "urg-sinc" { uid, cursor, base: lo último igual al servidor, pend: cambios por subir }. */
function Cuentas({ guardar, cargar, leer, poner, alCambiar, defecto, red = (...a) => fetch(...a), conf = SUPABASE }) {
  if (conf.activo === false || !conf.url || !conf.clave) return null;
  let estado = "", ocupado = false, otra = false, reloj;
  const MENSAJES = { invalid_credentials: "El usuario o la contraseña no coinciden.", email_not_confirmed: "Esta cuenta aún no está confirmada. Actívala en Supabase.", user_banned: "Esta cuenta está desactivada.",
    over_request_rate_limit: "Demasiados intentos. Espera unos minutos.", weak_password: "Esa contraseña es muy fácil de adivinar. Prueba una más larga.", same_password: "Esa ya es tu contraseña actual.", reauthentication_needed: "Por seguridad, cierra sesión, entra de nuevo y repite el cambio." };
  /* Quien escribe un correo completo entra con ese correo, por ejemplo con una cuenta de Rutinas. */
  const correoDe = u => { const t = u.trim().toLowerCase(); return t.includes("@") ? t : `${t}@${conf.dominio}`; };
  const usuario = () => { const c = sesion()?.correo ?? "", fin = "@" + conf.dominio; return c.endsWith(fin) ? c.slice(0, -fin.length) : c; };
  const sesion = () => cargar("sesion", null), sinc = () => cargar("sinc", null);
  const poneEstado = t => { if (t !== estado) { estado = t; alCambiar([]); } };
  async function pedir(ruta, { token, headers, ...o } = {}) {
    const r = await red(conf.url + ruta, { ...o, headers: { apikey: conf.clave, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...headers } });
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { /* respuesta sin formato */ }
    if (!r.ok) throw Object.assign(new Error("servidor"), { status: r.status, codigo: d?.error_code ?? d?.code });
    return d;
  }
  const texto = e => e.status ? MENSAJES[e.codigo] ?? `El servidor respondió con un error (${e.status}). Intenta de nuevo.` : "No hay conexión. Intenta de nuevo.";
  const armar = d => ({ token: d.access_token, renueva: d.refresh_token, vence: Date.now() + d.expires_in * 1000, uid: d.user.id, correo: d.user.email });
  async function vigente() {
    const s = sesion(); if (!s || s.vencida) return null;
    if (s.vence - Date.now() > 60000) return s;
    try { const n = armar(await pedir("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: s.renueva }) })); if (sesion()) guardar("sesion", n); return n; }
    catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { guardar("sesion", { ...s, vencida: true }); poneEstado("La sesión venció. Entra de nuevo; tus cambios siguen en este dispositivo."); return null; } throw e; }
  }

  /* El contenido como registros sueltos: "nota:id" → texto JSON. Así dos dispositivos pueden cambiar notas distintas a la vez. */
  const limpio = v => JSON.stringify(v).replace(/(\\\\)|\\u(?:0000|d[89a-f][0-9a-f]{2})/gi, (_, a) => a ?? ""); // sin caracteres que la base de datos rechaza
  /* Otras libretas y recordatorio: dos campos al final, solo si la nota los usa. */
  const mas = n => (n.mas?.length || n.pie ? [(n.mas ?? []).join(" "), n.pie ?? ""] : []), leeMas = (m, p) => ({ ...(m && { mas: m.split(" ") }), ...(p && { pie: p }) });
  const registros = d => Object.fromEntries([...d.notas.map(n => ["nota:" + n.id, limpio([n.t, n.c, n.lib, ...mas(n)])]), ...d.libretas.map(l => ["lib:" + l.id, limpio([l.n])]), ...d.fav.map(id => ["fav:" + id, "[1]"]), ...(d.papelera ?? []).map(n => ["pap:" + n.id, limpio([n.t, n.c, n.lib, String(n.del), ...mas(n)])]),
    ...Object.entries(d.anot).map(([k, v]) => ["anot:" + k, limpio([v])])]);
  const reunir = r => { const d = { fav: [], notas: [], libretas: [], anot: {}, papelera: [] };
    for (const [k, t] of Object.entries(r)) { const i = k.indexOf(":"), tipo = k.slice(0, i), id = k.slice(i + 1), v = JSON.parse(t);
      if (tipo === "nota") d.notas.push({ id, t: v[0], c: v[1], lib: v[2], ...leeMas(v[3], v[4]) }); else if (tipo === "pap") d.papelera.push({ id, t: v[0], c: v[1], lib: v[2], del: Number(v[3]) || Date.now(), ...leeMas(v[4], v[5]) }); else if (tipo === "lib") d.libretas.push({ id, n: v[0] }); else if (tipo === "fav") d.fav.push(id); else d[tipo][id] = v[0]; }
    return d; };
  const LARGO = { nota: 3, pap: 4, lib: 1, fav: 1, anot: 1 };
  const valida = f => { const m = /^(nota|pap|lib|fav|anot):[\w-]+$/.exec(f.clave); return m && (f.borrado || Array.isArray(f.valor) && (f.valor.length === LARGO[m[1]] || /^(nota|pap)$/.test(m[1]) && f.valor.length === LARGO[m[1]] + 2) && (m[1] === "fav" || f.valor.every(x => typeof x === "string"))); };

  /* Anota qué cambió desde la última vez y a qué hora. */
  function apuntar(s, r, t = Date.now()) {
    for (const k of new Set([...Object.keys(r), ...Object.keys(s.base), ...Object.keys(s.pend)])) { const v = r[k] ?? null;
      if (v === (s.base[k] ?? null)) delete s.pend[k]; else if (!s.pend[k] || s.pend[k].v !== v) s.pend[k] = { v, t }; }
  }
  /* Aplica lo que llegó. Si este dispositivo tiene un cambio más nuevo, se queda con el suyo. */
  function aplicar(s, r, filas) {
    const cambios = [];
    for (const f of filas) { if (!valida(f)) continue; const k = f.clave, v = f.borrado ? null : JSON.stringify(f.valor), p = s.pend[k], mio = r[k] ?? null;
      const hora = Date.parse(f.actualizado);
      if (p && p.t && v === (s.base[k] ?? null)) { p.t = Math.max(p.t, hora + 1); continue; } // ya lo conocía: mi cambio es posterior, aunque el reloj esté atrasado
      if (v === null) delete s.base[k]; else s.base[k] = v;
      if (p && p.t > hora) continue;
      if (p && p.t === 0 && mio !== null && mio !== v) { // primera entrada en este dispositivo: lo que ya había aquí no se pierde
        if (k.startsWith("nota:") && mio !== defecto()[k]) { const [t, c, lib] = JSON.parse(mio); r["nota:n" + Date.now().toString(36) + cambios.length] = limpio([`${t || "Sin título"} (copia de este dispositivo)`, c, lib]); }
        if (k.startsWith("anot:") && JSON.parse(mio)[0].trim()) { const a = v === null ? "" : JSON.parse(v)[0], b = JSON.parse(mio)[0]; r[k] = limpio([a.includes(b) ? a : [a, b].filter(Boolean).join("\n")]); delete s.pend[k]; cambios.push(k); continue; } }
      delete s.pend[k]; if (mio === v) continue;
      if (v === null) delete r[k]; else r[k] = v; cambios.push(k); }
    return cambios;
  }
  async function vuelta() {
    const ses = await vigente(); if (!ses) return;
    let s = sinc(); if (!s || s.uid !== ses.uid) { s = { uid: ses.uid, cursor: "", base: {}, pend: {} }; apuntar(s, registros(leer()), 0); if (!guardar("sinc", s)) throw new Error("espacio"); }
    const filas = []; let desde = s.cursor && new Date(Date.parse(s.cursor) - 10000).toISOString(); // con margen, por si dos dispositivos guardan a la vez
    for (;;) { const q = `/rest/v1/urg_datos?select=clave,valor,borrado,actualizado,recibido&order=recibido.asc,clave.asc&limit=500` + (desde ? "&recibido=gte." + encodeURIComponent(desde) : "");
      const x = await pedir(q, { token: ses.token }); filas.push(...x); if (x.length < 500) break; desde = x[499].recibido; }
    if (sesion()?.uid !== ses.uid) return;
    s = sinc(); const r = registros(leer()); apuntar(s, r); const cambios = aplicar(s, r, filas);
    if (filas.length) s.cursor = filas[filas.length - 1].recibido;
    if (cambios.length && !poner(reunir(r))) throw new Error("espacio");
    apuntar(s, registros(leer())); if (!guardar("sinc", s)) throw new Error("espacio");
    if (cambios.length) alCambiar(cambios);
    const subir = Object.entries(s.pend);
    for (let i = 0; i < subir.length; i += 200) { const parte = subir.slice(i, i + 200);
      const ok = await pedir("/rest/v1/urg_datos?on_conflict=user_id,clave&select=clave", { method: "POST", token: ses.token, headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify(parte.map(([k, p]) => ({ user_id: ses.uid, clave: k, valor: p.v === null ? null : JSON.parse(p.v), borrado: p.v === null, actualizado: new Date(p.t).toISOString() }))) });
      if (sesion()?.uid !== ses.uid) return;
      const n = sinc(), hechas = new Set(ok.map(x => x.clave)); for (const [k, p] of parte) { if (!hechas.has(k)) { n.cursor = ""; otra = true; continue; } // el servidor tenía algo más nuevo: se vuelve a leer todo
        if (p.v === null) delete n.base[k]; else n.base[k] = p.v; if (n.pend[k]?.v === p.v) delete n.pend[k]; } guardar("sinc", n); }
  }
  async function sincronizar() {
    if (!sesion() || sesion().vencida) return false; if (ocupado) { otra = true; return false; }
    ocupado = true; let bien = false;
    try { if (navigator.locks) await navigator.locks.request("urg-sinc", vuelta); else await vuelta();
      if (sesion() && !sesion().vencida) { bien = true; poneEstado("Todo sincronizado."); } }
    catch (e) { poneEstado(e.message === "espacio" ? "No hay espacio en este dispositivo para guardar." : e.status === 404 ? "Falta crear la tabla en Supabase (supabase/tablas.sql)." : e.status ? `No se pudo sincronizar (error ${e.status}). Se intentará de nuevo.` : "Sin conexión. Tus cambios se subirán al volver la señal."); }
    ocupado = false; if (otra) { otra = false; pronto(); } return bien;
  }
  const pronto = () => { clearTimeout(reloj); reloj = setTimeout(sincronizar, 1200); };
  /* Se llama al guardar: deja registrada la hora del cambio aunque no haya señal. */
  let anota; const hubo = () => { if (!sesion()) return; clearTimeout(anota); anota = setTimeout(() => { const s = sinc(); if (s && !ocupado) { apuntar(s, registros(leer())); guardar("sinc", s); } }, 300); pronto(); };
  async function entrar(nombre, clave) {
    try { const n = armar(await pedir("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email: correoDe(nombre), password: clave }) })), s = sinc();
      if (s && s.uid !== n.uid) return "En este dispositivo hay datos de otra cuenta. Primero cierra esa sesión.";
      if (!guardar("sesion", n)) return "No se pudo guardar la sesión en este dispositivo."; estado = "Sincronizando…"; sincronizar(); return ""; }
    catch (e) { return texto(e); }
  }
  async function cambiarClave(nueva) {
    try { const s = await vigente(); if (!s) return "La sesión venció. Entra de nuevo."; await pedir("/auth/v1/user", { method: "PUT", token: s.token, body: JSON.stringify({ password: nueva }) }); return ""; } catch (e) { return texto(e); }
  }
  /* Devuelve cuántos cambios quedarían sin subir; con forzar, sale igual. Al salir se borran del dispositivo los datos de la cuenta. */
  async function salir(forzar) {
    if (!forzar) { await sincronizar(); const s = sinc(); if (s) { apuntar(s, registros(leer())); const n = Object.keys(s.pend).length; if (n) return n; } }
    const s = sesion(); clearTimeout(reloj); clearTimeout(anota);
    for (const k of ["sesion", "sinc", "fav", "notas", "libretas", "anot", "papelera", "rev", "notas-abiertas", "borrador"]) localStorage.removeItem("urg-" + k);
    if (s && !s.vencida) await pedir("/auth/v1/logout?scope=local", { method: "POST", token: s.token }).catch(() => {});
    return 0;
  }
  if (typeof window !== "undefined") { addEventListener("online", sincronizar); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sincronizar(); });
    setInterval(() => { if (document.visibilityState === "visible") sincronizar(); }, 30000); setTimeout(sincronizar, 0); }
  return { sesion, usuario, estado: () => estado, entrar, salir, cambiarClave, sincronizar, hubo, registros, aplicar, apuntar };
}
if (typeof module !== "undefined") module.exports = { Cuentas };
