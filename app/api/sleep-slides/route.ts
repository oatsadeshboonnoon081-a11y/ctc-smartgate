import { findProgramPromo } from "@/components/ProgramPromo";
import { programs } from "@/lib/college-data";

// รายการรูปโปรโมทของแต่ละแผนก สำหรับ Sleep mode (components/SleepMode.tsx)
// อ่านไฟล์ทุกครั้งที่ถูกเรียก — วางรูปใหม่ใน public/programs/promo แล้วรอบหน้าที่เข้า Sleep mode ก็เห็นเลย
export const dynamic = "force-dynamic";

export type SleepSlide = { src: string; width: number; height: number; name: string; department: string; slug: string };

export function GET() {
  const slides: SleepSlide[] = programs.flatMap((program) => {
    const promo = findProgramPromo(program.slug);
    return promo ? [{ ...promo, name: program.name, department: program.department, slug: program.slug }] : [];
  });
  return Response.json(slides, { headers: { "Cache-Control": "no-store" } });
}
