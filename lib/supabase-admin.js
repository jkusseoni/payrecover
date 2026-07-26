import { createClient } from "@supabase/supabase-js";

// Server-only. NEVER import this into a client component.
// SUPABASE_SERVICE_ROLE_KEY has no NEXT_PUBLIC_ prefix on purpose —
// it must not end up in the browser bundle.
export function getSupabaseAdmin() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "")
    .replace(/\/rest\/v1\/?$/, "")
    .replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}