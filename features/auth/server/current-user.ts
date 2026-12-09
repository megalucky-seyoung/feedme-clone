import "server-only";

import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string | undefined };

/**
 * Server-verified identity from the session JWT (getClaims validates the signature).
 * Returns null when nobody is signed in.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: claims.email };
}
