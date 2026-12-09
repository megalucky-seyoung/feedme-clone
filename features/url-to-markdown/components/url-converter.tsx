"use client";

import { AlertCircleIcon, Link2Icon, Loader2Icon, XIcon } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";

import { isWebUrl } from "../export";
import type { ConvertError, ConvertResult, ConvertedPage } from "../types";
import { ConvertedResult } from "./converted-result";

type View =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; error: ConvertError }
  | { kind: "result"; page: ConvertedPage };

const ERRORS: Record<ConvertError, { title: string; description: string }> = {
  fetch: {
    title: "페이지를 가져오지 못했습니다",
    description: "사이트가 응답하지 않거나 외부 접근을 막고 있습니다. 주소를 확인한 뒤 다시 시도해 주세요.",
  },
  empty: {
    title: "본문을 찾지 못했습니다",
    description:
      "로그인이 필요하거나 내용이 스크립트로만 그려지는 페이지일 수 있습니다. 다른 페이지로 시도해 주세요.",
  },
};

async function requestConversion(url: string): Promise<ConvertResult> {
  try {
    const response = await fetch("/api/convert", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!response.ok) return { ok: false, error: "fetch" };
    return (await response.json()) as ConvertResult;
  } catch {
    return { ok: false, error: "fetch" };
  }
}

export function UrlConverter() {
  const [url, setUrl] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [view, setView] = useState<View>({ kind: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  // Ignores responses that arrive after the user cleared or restarted.
  const requestId = useRef(0);
  const loading = view.kind === "loading";

  async function submit(event: FormEvent) {
    event.preventDefault();
    const target = url.trim();
    if (!isWebUrl(target)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setView({ kind: "loading" });
    const id = ++requestId.current;
    const result = await requestConversion(target);
    if (id !== requestId.current) return;
    setView(result.ok ? { kind: "result", page: result.page } : { kind: "error", error: result.error });
  }

  function clear() {
    requestId.current++;
    setUrl("");
    setInvalid(false);
    setView({ kind: "idle" });
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submit} noValidate>
        <Field data-invalid={invalid || undefined}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <InputGroup className="h-10 flex-1">
              <InputGroupInput
                ref={inputRef}
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="https://example.com/article"
                aria-label="웹 페이지 URL"
                aria-invalid={invalid}
                aria-describedby={invalid ? "url-error" : undefined}
                readOnly={loading}
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value);
                  setInvalid(false);
                }}
              />
              {url && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label="지우기" title="지우기" onClick={clear}>
                    <XIcon />
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
            <Button type="submit" size="lg" className="h-10" disabled={loading}>
              {loading && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              {loading ? "변환 중…" : "변환"}
            </Button>
          </div>
          {invalid && (
            <FieldError id="url-error">http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요.</FieldError>
          )}
        </Field>
      </form>

      {view.kind === "idle" && (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Link2Icon />
            </EmptyMedia>
            <EmptyTitle>읽고 싶은 페이지의 주소를 붙여넣으세요</EmptyTitle>
            <EmptyDescription>광고와 메뉴를 걷어낸 본문만 Markdown으로 보여 드립니다.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {view.kind === "loading" && (
        <Card className="gap-0 py-0" aria-busy="true" aria-label="변환 중">
          <div className="flex flex-col gap-2 border-b px-4 py-4 sm:px-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-2/5" />
          </div>
          <div className="flex flex-col gap-2.5 px-4 py-5 sm:px-5">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-11/12" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
        </Card>
      )}

      {view.kind === "error" && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>{ERRORS[view.error].title}</AlertTitle>
          <AlertDescription className="text-muted-foreground">{ERRORS[view.error].description}</AlertDescription>
        </Alert>
      )}

      {view.kind === "result" && <ConvertedResult page={view.page} />}
    </div>
  );
}
