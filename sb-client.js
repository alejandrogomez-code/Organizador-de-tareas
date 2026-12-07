// Elige dónde guardar: en Cloudflare (*.pages.dev, sin Supabase) o en Supabase (resto).
import { createClient as createSupabaseClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { createLocalClient } from "./sb-local.js";

export const MODO_CLOUDFLARE = /\.pages\.dev$|^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
export function createClient(url, key) {
  return MODO_CLOUDFLARE ? createLocalClient() : createSupabaseClient(url, key);
}
