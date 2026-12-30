import { createClient } from "@supabase/supabase-js";
type Connection = { url: string; key: string };
const CONNECTION_KEY = "studioflow.connection.v1";

export function validateConnection(url: string, key: string): Connection {
  const cleanUrl = new URL(url.trim());
  if (cleanUrl.protocol !== "https:" || !/^[a-z0-9-]+\.supabase\.co$/i.test(cleanUrl.hostname) ||
      cleanUrl.port || cleanUrl.username || cleanUrl.password || cleanUrl.search || cleanUrl.hash || cleanUrl.pathname !== "/") {
    throw new Error("Enter a valid Supabase project URL, e.g. https://your-project.supabase.co.");
  }
  const cleanKey = key.trim();
  if (!cleanKey.startsWith("sb_publishable_")) {
    // Legacy anonymous JWT keys are accepted. Do not accept a service-role or secret key.
    try {
      const jwtParts = cleanKey.split(".");
      if (jwtParts.length !== 3) throw new Error();
      const encoded = jwtParts[1].replace(/-/g, "+").replace(/_/g, "/");
      const claims = JSON.parse(atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "=")));
      if (claims.role !== "anon") throw new Error();
    } catch { throw new Error("Use the project publishable key or legacy anon key. Never enter a secret or service-role key."); }
  }
  return { url: cleanUrl.origin, key: cleanKey };
}
function readConnection(): Connection | null {
  try {
    const saved = localStorage.getItem(CONNECTION_KEY);
    if (saved) { const v = JSON.parse(saved); return validateConnection(v.url,v.key); }
    const url=import.meta.env.VITE_SUPABASE_URL;
    const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if(url&&key)return validateConnection(url,key);
  } catch { /* An invalid configuration is corrected on the setup screen. */ }
  return null;
}
export const connection = readConnection();
export const supabase = connection ? createClient(connection.url, connection.key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
}) : null;
export function saveConnection(url:string,key:string) {
  const config=validateConnection(url,key);
  localStorage.setItem(CONNECTION_KEY, JSON.stringify(config));
  window.location.reload();
}
