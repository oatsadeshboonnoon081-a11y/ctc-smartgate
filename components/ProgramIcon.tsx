import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { ProgramGlyph } from "@/components/AppIcon";

// ไอคอนสาขา: ถ้ามีไฟล์ public/programs/<slug>.(png|webp|jpg|jpeg|svg) จะใช้รูปนั้น ไม่มีก็ใช้ไอคอนเส้นประจำสาขา (components/AppIcon.tsx)
// เตรียมรูปสี่เหลี่ยมจัตุรัส 256×256 px (แสดงจริง 48–64 px) — PNG พื้นใสดีที่สุด เว้นขอบไว้เพราะมุมกรอบโค้ง
// เช็คไฟล์ตอน build (server component) — เพิ่มรูปแล้วต้อง build ใหม่: docker compose up -d --build web
const EXTENSIONS = ["png", "webp", "jpg", "jpeg", "svg"];
const cache = new Map<string, string | null>();

function findProgramImage(slug: string): string | null {
  if (cache.has(slug)) return cache.get(slug) ?? null;
  const ext = EXTENSIONS.find((e) => existsSync(join(process.cwd(), "public", "programs", `${slug}.${e}`)));
  const src = ext ? `/programs/${slug}.${ext}` : null;
  cache.set(slug, src);
  return src;
}

export default function ProgramIcon({
  slug,
  emoji,
  className,
  size,
}: {
  slug: string;
  emoji: string;
  /** class ของกรอบ (ขนาด พื้นหลัง มุมโค้ง) — ขนาดตัวอักษร (text-2xl ฯลฯ) กำหนดขนาดไอคอน */
  className: string;
  /** ขนาดที่แสดงจริงเป็น px — ใช้เลือกขนาดรูปที่โหลด */
  size: number;
}) {
  const src = findProgramImage(slug);
  return (
    <span aria-hidden="true" className={`relative overflow-hidden ${className}`}>
      {src ? <Image src={src} alt="" fill sizes={`${size}px`} className="object-contain" /> : <ProgramGlyph slug={slug} emoji={emoji} />}
    </span>
  );
}
