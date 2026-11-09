export const runtime = "nodejs";

const MAIN_SITE_URL =
  process.env.MAIN_SITE_URL ??
  process.env.NEXT_PUBLIC_MAIN_SITE_URL ??
  "http://localhost:3000";
const MAX_REQUEST_LENGTH = 40_000;

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > MAX_REQUEST_LENGTH) {
    return new Response("คำขอมีขนาดใหญ่เกินไป", { status: 413 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(new URL("/api/chat", MAIN_SITE_URL), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      cache: "no-store",
      signal: request.signal,
    });
  } catch (error) {
    console.error("Could not reach the main site's chat API:", error);
    return new Response("เชื่อมต่อแชตบอทของเว็บไซต์หลักไม่ได้", { status: 502 });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": upstream.headers.get("content-type") ?? "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
