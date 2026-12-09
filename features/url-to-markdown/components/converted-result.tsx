"use client";

import { CopyIcon, DownloadIcon } from "lucide-react";
import { Fragment } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { buildExportMarkdown, markdownFileName } from "../export";
import type { ConvertedPage } from "../types";
import { LlmHandoff } from "./llm-handoff";
import { MarkdownView } from "./markdown-view";

function formatPublished(value: string): string {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeZone: "UTC" }).format(date);
}

function MetaLine({ page }: { page: ConvertedPage }) {
  const items = [
    page.author && <span key="author">{page.author}</span>,
    <a key="source" href={page.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3">
      {page.site}
    </a>,
    page.published && <span key="published">{formatPublished(page.published)}</span>,
    page.wordCount > 0 && <span key="words">{page.wordCount.toLocaleString("ko-KR")}단어</span>,
  ].filter(Boolean);

  return (
    <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
      {items.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && <span aria-hidden="true">·</span>}
          {item}
        </Fragment>
      ))}
    </div>
  );
}

export function ConvertedResult({ page }: { page: ConvertedPage }) {
  const exportMarkdown = buildExportMarkdown(page);

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportMarkdown);
    } catch {
      toast.error("클립보드에 복사하지 못했습니다", {
        description: "브라우저의 클립보드 권한을 확인한 뒤 다시 시도해 주세요.",
      });
      return;
    }
    toast.success("Markdown을 복사했습니다", {
      description: `「${page.title || page.site}」 본문 전체가 클립보드에 있습니다.`,
    });
  }

  function download() {
    const fileName = markdownFileName(page.title);
    const href = URL.createObjectURL(new Blob([exportMarkdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(href);
    toast.success("다운로드를 시작했습니다", { description: fileName });
  }

  return (
    <Card className="gap-0 py-0">
      <header className="flex flex-col gap-1.5 border-b px-4 py-4 sm:px-5">
        <h2 className="text-lg leading-snug font-semibold">{page.title || page.site}</h2>
        <MetaLine page={page} />
      </header>
      <div className="flex flex-wrap gap-2 border-b px-4 py-3 sm:px-5">
        <Button variant="outline" className="flex-1 sm:flex-none" onClick={copy}>
          <CopyIcon data-icon="inline-start" />
          복사하기
        </Button>
        <Button variant="outline" className="flex-1 sm:flex-none" onClick={download}>
          <DownloadIcon data-icon="inline-start" />
          .md 다운로드
        </Button>
      </div>
      <LlmHandoff markdown={exportMarkdown} />
      <div className="px-4 pt-2 pb-6 sm:px-5">
        <MarkdownView markdown={page.markdown} />
      </div>
    </Card>
  );
}
