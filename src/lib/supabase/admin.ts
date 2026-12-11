import { createClient } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "./server";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "placeholder-key";

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Returns a Supabase client suitable for authenticated admin Server Components.
 * Uses the service role key when available (bypassing public-only RLS), and falls
 * back to the cookie-authenticated server client so admin sessions still pass RLS.
 */
export async function getAdminReadClient() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return createAdminClient();
  }
  return createServerSupabaseClient();
}
