import "server-only";

import { Defuddle } from "defuddle/node";

import type { ConvertResult } from "../types";

const FETCH_TIMEOUT_MS = 15_000;

// Some sites reject requests without a browser-like User-Agent.
const FETCH_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
};

async function fetchHtml(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: FETCH_HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "";
    if (!/text\/html|application\/xhtml\+xml/i.test(type)) return null;
    return await response.text();
  } catch {
    return null;
  }
}

export async function convertPage(url: string): Promise<ConvertResult> {
  const html = await fetchHtml(url);
  if (html === null) return { ok: false, error: "fetch" };

  const parsed = await Defuddle(html, url, { markdown: true });
  const markdown = (parsed.contentMarkdown ?? parsed.content ?? "").trim();
  if (!markdown) return { ok: false, error: "empty" };

  return {
    ok: true,
    page: {
      url,
      title: parsed.title?.trim() ?? "",
      author: parsed.author?.trim() ?? "",
      site: parsed.site?.trim() || new URL(url).hostname,
      published: parsed.published?.trim() ?? "",
      wordCount: parsed.wordCount ?? 0,
      markdown,
    },
  };
}
