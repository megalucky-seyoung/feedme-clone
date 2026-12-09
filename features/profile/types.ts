export type Profile = {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
  updated_at: string;
};

export type UpdateProfileState = { status: "idle" | "saved" | "error"; message?: string };
