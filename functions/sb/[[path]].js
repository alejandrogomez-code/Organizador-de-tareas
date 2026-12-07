// ============================================================
//  Almacenamiento del Organizador en Cloudflare (sin Supabase).
//  Bindings: DB (D1) y FILES (KV). Variable: ALLOWED_EMAIL.
//  Cada fila se guarda como JSON en la tabla "filas".
// ============================================================
let listo = false;
async function esquema(db) {
  if (listo) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS filas (tabla TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, actualizado TEXT NOT NULL, PRIMARY KEY (tabla, id))`).run();
  listo = true;
}
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const TABLA = /^[a-z_]{1,40}$/;
const clave = (r) => String(r.id ?? r.user_id ?? crypto.randomUUID());
const cumple = (row, filtros) => (filtros || []).every(([c, v]) => String(row[c]) === String(v));

export async function onRequest({ request, env, params }) {
  const email = (request.headers.get("cf-access-authenticated-user-email") || "").toLowerCase();
  if (env.ALLOWED_EMAIL && !env.ALLOWED_EMAIL.toLowerCase().split(",").map((s) => s.trim()).includes(email)) return json({ error: "No autorizado" }, 403);
  if (!env.DB) return json({ error: "Falta vincular la base D1 (binding DB)." }, 500);
  await esquema(env.DB);
  const [accion, ...resto] = params.path || [];

  try {
    if (accion === "storage") {
      if (!env.FILES) return json({ error: "Falta vincular el KV de archivos (binding FILES)." }, 500);
      const path = decodeURIComponent(resto.join("/"));
      if (!path) return json({ error: "Falta la ruta" }, 400);
      if (request.method === "PUT") {
        const buf = await request.arrayBuffer();
        if (buf.byteLength > 20 * 1024 * 1024) return json({ error: "El archivo supera los 20 MB" }, 413);
        await env.FILES.put("org:" + path, buf, { metadata: { tipo: request.headers.get("content-type") || "application/octet-stream", nombre: decodeURIComponent(request.headers.get("x-filename") || "") } });
        return json({ ok: true });
      }
      if (request.method === "GET") {
        const { value, metadata } = await env.FILES.getWithMetadata("org:" + path, { type: "stream" });
        if (!value) return json({ error: "No encontrado" }, 404);
        const nombre = (metadata && metadata.nombre) || path.split("/").pop();
        return new Response(value, { headers: { "content-type": (metadata && metadata.tipo) || "application/octet-stream", "content-disposition": `inline; filename*=UTF-8''${encodeURIComponent(nombre)}` } });
      }
      if (request.method === "DELETE") { await env.FILES.delete("org:" + path); return json({ ok: true }); }
      return json({ error: "Método no soportado" }, 405);
    }

    // Copia completa de todo (la usa el respaldo semanal). Acepta GET.
    if (accion === "export") {
      const { results } = await env.DB.prepare(`SELECT tabla, id, data, actualizado FROM filas`).all();
      return json({ app: "Organizador de tareas", exportado: new Date().toISOString(), filas: results || [] });
    }
    if (request.method !== "POST") return json({ error: "Método no soportado" }, 405);
    const body = await request.json().catch(() => ({}));
    if (accion === "me") return json({ email });

    const tabla = body.table;
    if (!TABLA.test(tabla || "")) return json({ error: "Tabla inválida" }, 400);

    if (accion === "select") {
      const { results } = await env.DB.prepare(`SELECT data FROM filas WHERE tabla = ?`).bind(tabla).all();
      const rows = (results || []).map((r) => JSON.parse(r.data)).filter((r) => cumple(r, body.filters));
      return json({ rows });
    }
    if (accion === "upsert") {
      const ahora = new Date().toISOString();
      const stmts = [];
      for (const row of body.rows || []) {
        const id = clave(row);
        const prev = await env.DB.prepare(`SELECT data FROM filas WHERE tabla = ? AND id = ?`).bind(tabla, id).first();
        const anterior = prev ? JSON.parse(prev.data) : {};
        const nuevo = { inserted_at: anterior.inserted_at || ahora, ...anterior, ...row, updated_at: ahora };
        stmts.push(env.DB.prepare(`INSERT INTO filas (tabla, id, data, actualizado) VALUES (?, ?, ?, ?) ON CONFLICT(tabla, id) DO UPDATE SET data = excluded.data, actualizado = excluded.actualizado`).bind(tabla, id, JSON.stringify(nuevo), ahora));
      }
      if (stmts.length) await env.DB.batch(stmts);
      return json({ ok: true });
    }
    if (accion === "update" || accion === "delete") {
      const { results } = await env.DB.prepare(`SELECT id, data FROM filas WHERE tabla = ?`).bind(tabla).all();
      const afectadas = (results || []).filter((r) => cumple(JSON.parse(r.data), body.filters));
      if (!body.filters || !body.filters.length) return json({ error: "Falta un filtro" }, 400);
      const ahora = new Date().toISOString();
      const stmts = afectadas.map((r) => accion === "delete"
        ? env.DB.prepare(`DELETE FROM filas WHERE tabla = ? AND id = ?`).bind(tabla, r.id)
        : env.DB.prepare(`UPDATE filas SET data = ?, actualizado = ? WHERE tabla = ? AND id = ?`).bind(JSON.stringify({ ...JSON.parse(r.data), ...body.patch, updated_at: ahora }), ahora, tabla, r.id));
      if (stmts.length) await env.DB.batch(stmts);
      return json({ ok: true, filas: stmts.length });
    }
    return json({ error: "Acción desconocida" }, 404);
  } catch (e) {
    return json({ error: "Error del servidor: " + ((e && e.message) || e) }, 500);
  }
}
