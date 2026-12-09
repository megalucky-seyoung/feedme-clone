"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

import type { UpdateProfileState } from "../types";

const MAX_DISPLAY_NAME = 50;

export async function updateDisplayName(_prev: UpdateProfileState, formData: FormData): Promise<UpdateProfileState> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { status: "error", message: "로그인이 필요합니다." };

  const raw = formData.get("display_name");
  const displayName = typeof raw === "string" ? raw.trim() : "";
  if (displayName.length > MAX_DISPLAY_NAME) {
    return { status: "error", message: `이름은 ${MAX_DISPLAY_NAME}자 이하로 입력해 주세요.` };
  }

  // RLS limits the update to the caller's own row; updated_at is moved by a database trigger.
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName || null })
    .eq("id", userId);
  if (error) return { status: "error", message: error.message };

  revalidatePath("/settings");
  return { status: "saved" };
}
