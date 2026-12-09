import type { ConvertedPage } from "./types";

export function isWebUrl(value: string): boolean {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    return new URL(value).hostname.length > 0;
  } catch {
    return false;
  }
}

/** The Markdown that copy and download share: title, source line, then body. */
export function buildExportMarkdown(page: ConvertedPage): string {
  const source = [`원문: ${page.url}`, page.author && `저자: ${page.author}`]
    .filter(Boolean)
    .join(" · ");
  const heading = page.title ? `# ${page.title}\n\n` : "";
  return `${heading}${source}\n\n${page.markdown}\n`;
}

export function markdownFileName(title: string): string {
  const safe = title.replace(/[\\/:*?"<>|]/g, "").trim();
  return `${safe || "page"}.md`;
}

export function buildHandoffText(prompt: string, markdown: string): string {
  const trimmed = prompt.trim();
  return trimmed ? `${trimmed}\n\n${markdown}` : markdown;
}

export type LlmService = "chatgpt" | "claude";

const LLM_BASE: Record<LlmService, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

/** Longest prefilled URL we hand to an LLM; longer text goes via the clipboard. */
export const MAX_PREFILL_URL_LENGTH = 6_000;

export function planLlmHandoff(
  service: LlmService,
  text: string
): { url: string; viaClipboard: boolean } {
  const base = LLM_BASE[service];
  const prefilled = `${base}?q=${encodeURIComponent(text)}`;
  return prefilled.length <= MAX_PREFILL_URL_LENGTH
    ? { url: prefilled, viaClipboard: false }
    : { url: base, viaClipboard: true };
}
