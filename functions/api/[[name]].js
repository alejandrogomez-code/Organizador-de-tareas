// ============================================================
//  Adaptador para Cloudflare Pages Functions.
//  Reutiliza tal cual las funciones de /api (escritas para Vercel)
//  traduciendo la request de Cloudflare al formato req/res de
//  Vercel. Así el mismo código sirve en los dos lugares.
//
//  Variables necesarias en Cloudflare (Configuración del proyecto):
//    SUPABASE_URL, SUPABASE_ANON_KEY, NOTION_TAREAS_DS
//    y como secretos: SUPABASE_SERVICE_ROLE_KEY, NOTION_TOKEN,
//    NOTION_HOOK_SECRET
// ============================================================
import icsProxy from "../../api/ics-proxy.js";
import notionHook from "../../api/notion-hook.js";
import notionPush from "../../api/notion-push.js";

const HANDLERS = { "ics-proxy": icsProxy, "notion-hook": notionHook, "notion-push": notionPush };

export async function onRequest({ request, env, params }) {
  const name = (params.name || [])[0];
  const handler = HANDLERS[name];
  if (!handler) return new Response(JSON.stringify({ error: "No encontrado" }), { status: 404 });

  // Las funciones leen process.env, como en Vercel.
  globalThis.process = globalThis.process || {};
  globalThis.process.env = { ...(globalThis.process.env || {}) };
  for (const [k, v] of Object.entries(env)) if (typeof v === "string") globalThis.process.env[k] = v;

  const url = new URL(request.url);
  const raw = ["GET", "HEAD", "OPTIONS"].includes(request.method) ? "" : await request.text();
  let body = raw;
  try { body = raw ? JSON.parse(raw) : {}; } catch { /* queda como texto */ }
  const headers = {};
  for (const [k, v] of request.headers) headers[k.toLowerCase()] = v;
  const req = { method: request.method, url: url.pathname + url.search, query: Object.fromEntries(url.searchParams), headers, body };

  return new Promise((resolve) => {
    const out = new Headers();
    let status = 200, done = false;
    const finish = (payload) => { if (!done) { done = true; resolve(new Response(payload ?? null, { status, headers: out })); } };
    const res = {
      setHeader(k, v) { out.set(k, v); return res; },
      status(code) { status = code; return res; },
      json(obj) { if (!out.has("content-type")) out.set("content-type", "application/json; charset=utf-8"); finish(JSON.stringify(obj)); return res; },
      send(data) { finish(typeof data === "object" && data !== null ? JSON.stringify(data) : data); return res; },
      end(data) { finish(data); return res; },
    };
    Promise.resolve(handler(req, res))
      .then(() => { if (!done) { status = status || 204; finish(null); } })
      .catch((e) => { status = 500; out.set("content-type", "application/json; charset=utf-8"); finish(JSON.stringify({ error: String((e && e.message) || e) })); });
  });
}
