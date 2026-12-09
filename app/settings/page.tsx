import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/features/auth/server";
import { ProfileForm } from "@/features/profile";
import { getProfile } from "@/features/profile/server";

export const metadata: Metadata = { title: "설정 · feedme" };

export default async function SettingsPage() {
  // proxy.ts redirects signed-out visitors too, but the page still verifies identity on the server.
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/settings");

  const profile = await getProfile(user.id);
  if (!profile) throw new Error("프로필을 찾을 수 없습니다.");

  return (
    <div className="mx-auto w-full max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>설정</CardTitle>
          <CardDescription>내 프로필을 확인하고 이름을 바꿉니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}
