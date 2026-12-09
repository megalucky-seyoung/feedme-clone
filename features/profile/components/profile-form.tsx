"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { updateDisplayName } from "../server/actions";
import type { Profile, UpdateProfileState } from "../types";

const INITIAL_STATE: UpdateProfileState = { status: "idle" };

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(updateDisplayName, INITIAL_STATE);

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">이메일</FieldLabel>
          <Input id="email" type="email" value={profile.email} readOnly disabled />
          <FieldDescription>이메일은 바꿀 수 없습니다.</FieldDescription>
        </Field>
        <Field data-invalid={state.status === "error" || undefined}>
          <FieldLabel htmlFor="display_name">이름</FieldLabel>
          <Input
            id="display_name"
            name="display_name"
            maxLength={50}
            placeholder="표시할 이름"
            defaultValue={profile.display_name ?? ""}
          />
          {state.status === "error" && <FieldError>{state.message}</FieldError>}
          {state.status === "saved" && <FieldDescription>저장했습니다.</FieldDescription>}
        </Field>
        <Button type="submit" disabled={pending} className="self-start">
          {pending ? "저장 중…" : "저장"}
        </Button>
      </FieldGroup>
    </form>
  );
}
