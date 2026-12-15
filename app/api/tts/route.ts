export const runtime = "nodejs";

const TTS_BASE_URL = process.env.TTS_BASE_URL ?? "http://localhost:8081";
const MAX_TEXT_LENGTH = 2000;

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_000) {
    return new Response("ข้อความยาวเกินไป", { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("คำขอไม่ถูกต้อง", { status: 400 });
  }

  const text = (body as { text?: unknown } | null)?.text;
  if (typeof text !== "string" || !text.trim() || text.length > MAX_TEXT_LENGTH) {
    return new Response("ข้อความสำหรับสร้างเสียงไม่ถูกต้อง", { status: 400 });
  }

  if ((process.env.VERCEL || process.env.RENDER) && !process.env.TTS_BASE_URL) {
    return new Response("เชื่อมต่อบริการเสียงภาษาไทยไม่ได้ กรุณาลองอีกครั้ง", { status: 502 });
  }

  let response: Response;
  try {
    response = await fetch(`${TTS_BASE_URL}/synthesize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(65_000),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Thai TTS service connection error:", error);
    return new Response("เชื่อมต่อบริการเสียงภาษาไทยไม่ได้ กรุณาลองอีกครั้ง", { status: 502 });
  }

  if (!response.ok || !response.body) {
    const detail = await response.text();
    console.error(`Thai TTS service responded with status ${response.status}:`, detail);
    return new Response("สร้างเสียงภาษาไทยไม่สำเร็จ กรุณาลองอีกครั้ง", { status: 502 });
  }

  return new Response(response.body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "audio/mpeg",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
