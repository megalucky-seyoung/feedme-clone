import { UrlConverter } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-0.5">
        <h1 className="font-heading text-xl font-semibold tracking-tight">feedme</h1>
        <p className="text-sm text-muted-foreground">웹 페이지를 Markdown으로 바꿔 LLM에 바로 넘깁니다.</p>
      </div>
      <UrlConverter />
    </div>
  );
}
