import "server-only";

import { createClient } from "@/lib/supabase/server";

import type { Profile } from "../types";

/** Reads a profile through RLS, so only the signed-in owner gets a row back. */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, display_name, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}
