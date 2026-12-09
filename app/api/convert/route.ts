import { isWebUrl } from "@/features/url-to-markdown";
import { convertPage } from "@/features/url-to-markdown/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!isWebUrl(url)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  return Response.json(await convertPage(url));
}
