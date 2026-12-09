import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

import { getCurrentUser } from "../server/current-user";
import { SignOutButton } from "./sign-out-button";

export async function AuthNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        로그인
      </Link>
    );
  }

  return (
    <>
      <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        설정
      </Link>
      <SignOutButton />
    </>
  );
}
