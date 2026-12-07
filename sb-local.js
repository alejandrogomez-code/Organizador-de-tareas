// ============================================================
//  Cliente "tipo Supabase" que guarda en Cloudflare (D1 + KV).
//  Implementa solo lo que usa app.js: from().select/eq/order/
//  maybeSingle/upsert/delete, storage.from("archivos") y auth.
//  El ingreso lo controla Cloudflare Access, así que la "sesión"
//  es la del usuario que Access dejó entrar.
// ============================================================

async function call(path, body) {
  const r = await fetch("/sb/" + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body || {}),
    credentials: "same-origin",
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Error " + r.status);
  return data;
}

class Query {
  constructor(table) { this.table = table; this.filters = []; this.orderBy = null; this.op = "select"; this.one = false; }
  select() { if (this.op === "none") this.op = "select"; return this; }
  eq(col, val) { this.filters.push([col, val]); return this; }
  match(obj) { for (const k in obj) this.filters.push([k, obj[k]]); return this; }
  order(col, opts = {}) { this.orderBy = [col, opts.ascending !== false]; return this; }
  limit(n) { this.max = n; return this; }
  maybeSingle() { this.one = true; return this; }
  single() { this.one = true; return this; }
  upsert(rows) { this.op = "upsert"; this.rows = Array.isArray(rows) ? rows : [rows]; return this; }
  insert(rows) { return this.upsert(rows); }
  update(patch) { this.op = "update"; this.patch = patch; return this; }
  delete() { this.op = "delete"; return this; }
  then(ok, fail) { return this.run().then(ok, fail); }
  async run() {
    try {
      if (this.op === "upsert") { await call("upsert", { table: this.table, rows: this.rows }); return { data: this.rows, error: null }; }
      if (this.op === "delete") { await call("delete", { table: this.table, filters: this.filters }); return { data: null, error: null }; }
      if (this.op === "update") { await call("update", { table: this.table, filters: this.filters, patch: this.patch }); return { data: null, error: null }; }
      let rows = (await call("select", { table: this.table, filters: this.filters })).rows || [];
      if (this.orderBy) {
        const [c, asc] = this.orderBy;
        rows.sort((a, b) => {
          const x = a[c], y = b[c];
          if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
          return (x < y ? -1 : x > y ? 1 : 0) * (asc ? 1 : -1);
        });
      }
      if (this.max) rows = rows.slice(0, this.max);
      return { data: this.one ? (rows[0] || null) : rows, error: null };
    } catch (e) {
      return { data: null, error: { message: e.message } };
    }
  }
}

const storageBucket = {
  async upload(path, file) {
    try {
      const r = await fetch("/sb/storage/" + encodeURIComponent(path), { method: "PUT", body: file, headers: { "content-type": file.type || "application/octet-stream", "x-filename": encodeURIComponent(file.name || "") } });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Error " + r.status);
      return { data: { path }, error: null };
    } catch (e) { return { data: null, error: { message: e.message } }; }
  },
  async createSignedUrl(path) { return { data: { signedUrl: "/sb/storage/" + encodeURIComponent(path) }, error: null }; },
  async remove(paths) {
    for (const p of paths || []) await fetch("/sb/storage/" + encodeURIComponent(p), { method: "DELETE" }).catch(() => {});
    return { data: null, error: null };
  },
};

export function createLocalClient() {
  let session = null;
  const listeners = [];
  const loadSession = (async () => {
    try { const me = await call("me"); session = { user: { id: "local", email: me.email || "" } }; }
    catch { session = null; }
    return session;
  })();
  const notify = (ev) => listeners.forEach((cb) => { try { cb(ev, session); } catch {} });
  return {
    from: (table) => new Query(table),
    storage: { from: () => storageBucket },
    auth: {
      async getSession() { await loadSession; return { data: { session }, error: null }; },
      onAuthStateChange(cb) { listeners.push(cb); loadSession.then(() => { try { cb("INITIAL_SESSION", session); } catch {} }); return { data: { subscription: { unsubscribe() {} } } }; },
      async signInWithPassword() { await loadSession; notify("SIGNED_IN"); return { data: { session }, error: session ? null : { message: "No hay sesión de Cloudflare Access." } }; },
      async signUp() { return this.signInWithPassword(); },
      async signOut() { location.href = "/cdn-cgi/access/logout"; return { error: null }; },
    },
  };
}
