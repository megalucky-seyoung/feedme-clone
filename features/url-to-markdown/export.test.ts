import { describe, expect, test } from "vitest";

import {
  buildExportMarkdown,
  buildHandoffText,
  isWebUrl,
  markdownFileName,
  planLlmHandoff,
} from "@/features/url-to-markdown";
import type { ConvertedPage } from "@/features/url-to-markdown";

const page: ConvertedPage = {
  url: "https://stephango.com/saw",
  title: "Use the saw, fear the saw",
  author: "Steph Ango",
  site: "stephango.com",
  published: "2024-03-11",
  wordCount: 143,
  markdown: "First paragraph.\n\n> quote",
};

describe("isWebUrl", () => {
  test("http(s)로 시작하는 주소만 받는다", () => {
    expect(isWebUrl("https://stephango.com/saw")).toBe(true);
    expect(isWebUrl("http://example.com")).toBe(true);
    expect(isWebUrl("stephango saw")).toBe(false);
    expect(isWebUrl("ftp://example.com/file")).toBe(false);
    expect(isWebUrl("https://")).toBe(false);
    expect(isWebUrl("")).toBe(false);
  });
});

describe("buildExportMarkdown", () => {
  test("제목, 원문·저자 줄, 본문 순서로 만든다", () => {
    expect(buildExportMarkdown(page)).toBe(
      "# Use the saw, fear the saw\n\n원문: https://stephango.com/saw · 저자: Steph Ango\n\nFirst paragraph.\n\n> quote\n"
    );
  });

  test("저자가 없으면 원문 줄에서 뺀다", () => {
    expect(buildExportMarkdown({ ...page, author: "" })).toContain(
      "\n\n원문: https://stephango.com/saw\n\n"
    );
  });
});

describe("markdownFileName", () => {
  test("파일 이름에 쓸 수 없는 문자를 뺀다", () => {
    expect(markdownFileName('a/b:c*d?"e<f>g|h\\i')).toBe("abcdefghi.md");
  });

  test("제목이 비면 page.md", () => {
    expect(markdownFileName("")).toBe("page.md");
    expect(markdownFileName(' /:* ')).toBe("page.md");
  });
});

describe("buildHandoffText", () => {
  test("프롬프트, 빈 줄, Markdown 순서로 붙인다", () => {
    expect(buildHandoffText("요약해줘", "# T\n\nbody\n")).toBe("요약해줘\n\n# T\n\nbody\n");
  });

  test("프롬프트가 비어 있으면 Markdown만 넘긴다", () => {
    expect(buildHandoffText("   ", "# T\n")).toBe("# T\n");
  });
});

describe("planLlmHandoff", () => {
  test("짧은 글은 입력창을 채운 주소로 연다", () => {
    expect(planLlmHandoff("chatgpt", "요약해줘\n\n# T")).toEqual({
      url: "https://chatgpt.com/?q=" + encodeURIComponent("요약해줘\n\n# T"),
      viaClipboard: false,
    });
    expect(planLlmHandoff("claude", "hi").url).toBe("https://claude.ai/new?q=hi");
  });

  test("주소가 6,000자를 넘으면 새 대화만 열고 클립보드로 넘긴다", () => {
    const long = "a".repeat(6_000);
    expect(planLlmHandoff("chatgpt", long)).toEqual({
      url: "https://chatgpt.com/",
      viaClipboard: true,
    });
    expect(planLlmHandoff("claude", long)).toEqual({
      url: "https://claude.ai/new",
      viaClipboard: true,
    });
  });

  test("기준 길이는 인코딩된 전체 주소로 잰다", () => {
    const prefix = "https://chatgpt.com/?q=".length;
    expect(planLlmHandoff("chatgpt", "a".repeat(6_000 - prefix)).viaClipboard).toBe(false);
    expect(planLlmHandoff("chatgpt", "a".repeat(6_001 - prefix)).viaClipboard).toBe(true);
  });
});
