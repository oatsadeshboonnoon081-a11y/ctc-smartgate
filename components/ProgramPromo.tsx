import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { connection } from "next/server";
import ImageSlideshow from "@/components/ImageSlideshow";
import { programs, promoSlides } from "@/lib/college-data";

// รูปโปรโมทของแผนก: วางไฟล์ public/programs/promo/<slug>.(jpg|jpeg|png) จะแสดงในหน้าสาขา ไม่มีไฟล์ก็ไม่แสดง
// ใช้ขนาดไหนก็ได้ (กว้าง 1600 px ขึ้นไปจะคมชัด) แสดงเต็มความกว้างกรอบ สัดส่วนตามรูปจริง
// อัปเดตแบบเรียลไทม์: เช็คไฟล์ทุกครั้งที่เปิดหน้า เพิ่ม/เปลี่ยน/ลบรูปแล้วรีเฟรชหน้าก็เห็นเลย ไม่ต้อง build ใหม่
// (docker-compose mount โฟลเดอร์นี้เข้า container และรูปเสิร์ฟผ่าน app/promo-img/[version]/[file]/route.ts)
const EXTENSIONS = ["jpg", "jpeg", "png"];
export const PROMO_DIR = join(process.cwd(), "public", "programs", "promo");
export const PROMO_FILE_PATTERN = /^[a-z0-9-]+\.(jpg|jpeg|png)$/i;

export type Promo = { src: string; width: number; height: number };
// เก็บขนาดรูปไว้ตาม path + เวลาแก้ไขไฟล์ จะได้ไม่ต้องอ่านไฟล์ทั้งไฟล์ทุกครั้งที่เปิดหน้า
const sizeCache = new Map<string, { width: number; height: number } | null>();

/** อ่านขนาดรูปจาก header ของไฟล์ PNG / JPEG (ไม่ต้องพึ่ง library) */
function readImageSize(buffer: Buffer): { width: number; height: number } | null {
  // PNG: IHDR อยู่ที่ byte 16–24
  if (buffer.length > 24 && buffer.readUInt32BE(0) === 0x89504e47) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  // JPEG: ไล่ marker หา SOF (C0–CF ยกเว้น C4, C8, CC)
  if (buffer.length > 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xff) {
        offset += 1;
        continue;
      }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const length = buffer.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }
  return null;
}

export function findProgramPromo(slug: string): Promo | null {
  for (const ext of EXTENSIONS) {
    const fileName = `${slug}.${ext}`;
    const file = join(PROMO_DIR, fileName);
    let version: number;
    try {
      version = Math.floor(statSync(file).mtimeMs);
    } catch {
      continue;
    }
    const key = `${file}@${version}`;
    if (!sizeCache.has(key)) {
      let size: { width: number; height: number } | null = null;
      try {
        size = readImageSize(readFileSync(file));
      } catch {
        // ไฟล์ถูกลบ/กำลังคัดลอกอยู่ — ถือว่าไม่มีรูป รอบหน้าค่อยลองใหม่
      }
      if (size) sizeCache.set(key, size);
      else return null;
    }
    const size = sizeCache.get(key);
    // URL มีเวลาแก้ไขไฟล์ — เปลี่ยนรูปแล้ว URL เปลี่ยน next/image จึงไม่ใช้รูปย่อเก่าที่ cache ไว้
    return size ? { src: `/promo-img/${version}/${fileName}`, ...size } : null;
  }
  return null;
}

export default async function ProgramPromo({ slug, department }: { slug: string; department: string }) {
  await connection();
  const promo = findProgramPromo(slug);
  if (!promo) return null;
  return (
    <figure className="mt-6 overflow-hidden rounded-3xl border border-white/10 shadow-xl">
      <Image
        src={promo.src}
        alt={`ภาพประชาสัมพันธ์รับสมัคร ${department}`}
        width={promo.width}
        height={promo.height}
        loading="eager"
        fetchPriority="high"
        sizes="(min-width: 1152px) 1104px, 100vw"
        className="block h-auto w-full"
      />
    </figure>
  );
}

/**
 * สไลด์หน้าแรก: สไลด์ของวิทยาลัย ตามด้วยรูปรับสมัครของแต่ละแผนก (เรียงตามลำดับสาขา คลิกแล้วไปหน้าสาขา)
 * อ่านไฟล์ทุกครั้งที่เปิดหน้า — วางรูปใหม่ใน public/programs/promo แล้วรีเฟรชก็ขึ้นในสไลด์เลย
 */
export async function HomeSlideshow() {
  await connection();
  const promoSlidesFromDepartments = programs.flatMap((program) => {
    const promo = findProgramPromo(program.slug);
    return promo
      ? [{ ...promo, alt: `เปิดรับสมัคร ${program.department} ปีการศึกษา 2570`, href: `/programs/${program.slug}` }]
      : [];
  });
  return <ImageSlideshow slides={[...promoSlides, ...promoSlidesFromDepartments]} />;
}

/** รูปโปรโมทแบบย่อ สำหรับหัวการ์ดสาขา (ไม่มีรูปก็ไม่แสดง) */
export async function ProgramPromoThumb({
  slug,
  className = "",
  imageClassName = "",
}: {
  slug: string;
  /** คลาสของกรอบรูป (ใช้กำหนดขนาด/ระยะขอบ) */
  className?: string;
  /** คลาสของตัวรูป (เช่น เอฟเฟกต์ hover) — อย่าใส่ความกว้างซ้ำ เพราะจะชนกับ w-full */
  imageClassName?: string;
}) {
  await connection();
  const promo = findProgramPromo(slug);
  if (!promo) return null;
  return (
    <div className={`overflow-hidden ${className}`}>
      <Image
        src={promo.src}
        alt=""
        width={promo.width}
        height={promo.height}
        sizes="(min-width: 1024px) 352px, (min-width: 640px) 50vw, 100vw"
        className={`block h-auto w-full ${imageClassName}`}
      />
    </div>
  );
}
