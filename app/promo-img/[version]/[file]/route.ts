import { readFile } from "node:fs/promises";
import { PROMO_DIR, PROMO_FILE_PATTERN } from "@/components/ProgramPromo";
import { join } from "node:path";

// เสิร์ฟรูปโปรโมทแผนกจาก public/programs/promo โดยอ่านไฟล์ทุกครั้งที่มีคนขอ
// (production ของ Next.js อ่านรายชื่อไฟล์ใน public/ ครั้งเดียวตอนเปิด server ไฟล์ที่เพิ่มทีหลังจะ 404)
// [version] คือเวลาแก้ไขไฟล์ — เปลี่ยนรูปแล้ว URL เปลี่ยนตาม จึง cache ได้ยาวโดยไม่ค้างรูปเก่า

const CONTENT_TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };

export async function GET(_request: Request, { params }: { params: Promise<{ version: string; file: string }> }) {
  const { file } = await params;
  const match = PROMO_FILE_PATTERN.exec(file);
  if (!match) return new Response("Not found", { status: 404 });

  try {
    const data = await readFile(join(PROMO_DIR, file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": CONTENT_TYPES[match[1].toLowerCase()],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
