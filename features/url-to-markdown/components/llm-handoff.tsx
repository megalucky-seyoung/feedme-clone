"use client";

import { ArrowUpRightIcon } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { buildHandoffText, planLlmHandoff, type LlmService } from "../export";

const NO_PROMPT = "none";
const CUSTOM = "custom";
// The panel is muted, so the default muted pressed state would be invisible.
const CHIP_CLASS = "bg-background aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90";
const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];

const SERVICES: { id: LlmService; name: string }[] = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
];

export function LlmHandoff({ markdown }: { markdown: string }) {
  const [choice, setChoice] = useState(NO_PROMPT);
  const [custom, setCustom] = useState("");
  const customRef = useRef<HTMLInputElement>(null);

  function choose(values: string[]) {
    const next = values[0];
    // Single choice: ignore attempts to deselect the pressed item.
    if (!next) return;
    setChoice(next);
    if (next === CUSTOM) requestAnimationFrame(() => customRef.current?.focus());
  }

  async function open(service: (typeof SERVICES)[number]) {
    const prompt = choice === CUSTOM ? custom : choice === NO_PROMPT ? "" : choice;
    const text = buildHandoffText(prompt, markdown);
    const plan = planLlmHandoff(service.id, text);
    const what = prompt.trim() ? `프롬프트 「${prompt.trim()}」와 본문` : "본문";

    if (plan.viaClipboard) {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        toast.error("클립보드에 복사하지 못했습니다", {
          description: "브라우저의 클립보드 권한을 확인한 뒤 다시 시도해 주세요.",
        });
        return;
      }
      window.open(plan.url, "_blank", "noopener,noreferrer");
      toast.success(`${service.name}를 새 탭에서 열었습니다`, {
        description: `글이 길어 ${what}을 클립보드에 복사했습니다. 입력창에 붙여넣으세요(Ctrl+V).`,
      });
      return;
    }

    window.open(plan.url, "_blank", "noopener,noreferrer");
    toast.success(`${service.name}를 새 탭에서 열었습니다`, {
      description: `${what}이 입력창에 채워진 상태로 열립니다.`,
    });
  }

  return (
    <section className="flex flex-col gap-2.5 border-b bg-muted/60 px-4 py-3.5 sm:px-5" aria-labelledby="llm-label">
      <span id="llm-label" className="text-sm font-medium">
        LLM으로 열기
      </span>
      <ToggleGroup
        value={[choice]}
        onValueChange={choose}
        variant="outline"
        size="sm"
        spacing={1.5}
        className="flex-wrap"
        aria-label="앞에 붙일 프롬프트"
      >
        <ToggleGroupItem className={CHIP_CLASS} value={NO_PROMPT}>프롬프트 없음</ToggleGroupItem>
        {PRESETS.map((preset) => (
          <ToggleGroupItem className={CHIP_CLASS} key={preset} value={preset}>
            {preset}
          </ToggleGroupItem>
        ))}
        <ToggleGroupItem className={CHIP_CLASS} value={CUSTOM}>직접 입력</ToggleGroupItem>
      </ToggleGroup>
      {choice === CUSTOM && (
        <Input
          ref={customRef}
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          placeholder="예: 핵심 주장 3가지와 반론을 정리해줘"
          aria-label="직접 입력한 프롬프트"
        />
      )}
      <div className="flex flex-wrap gap-2">
        {SERVICES.map((service) => (
          <Button key={service.id} className="flex-1 sm:flex-none" onClick={() => open(service)}>
            {service.name}로 열기
            <ArrowUpRightIcon data-icon="inline-end" />
          </Button>
        ))}
      </div>
    </section>
  );
}
