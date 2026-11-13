// ดึงข้อมูลจาก lib/program-brochures.ts (ชุดที่ AI ใช้ตอบ) มาแสดงบนหน้าสาขา โดยตัดหมายเหตุสำหรับคนดูแลข้อมูลออก
// - ตัดป้ายที่มาในวงเล็บ เช่น "(แผ่นพับ 2568)", "(ภาพประชาสัมพันธ์ 2569)", "(ยังไม่มีไฟล์ภาพ)"
// - ไม่แสดงตัวเลขเงินเดือน/รายได้จากแผ่นพับปีเก่า (ยืนยันไม่ได้ว่ายังเป็นจริงปี 2570)
// - ข้อมูลที่มาจากปีก่อน 2570 จะติดป้ายบอกปีไว้ใต้การ์ด
import { programBrochures } from "@/lib/program-brochures";

export type ShowcaseGroup = { sector?: string; items: string[] };

export type ProgramShowcase = {
  careers: ShowcaseGroup[];
  furtherStudy: string[];
  study: string[];
  /** ข้อความบอกที่มาของข้อมูลเมื่อไม่ใช่ปี 2570 ทั้งหมด (ไม่มี = ข้อมูลปี 2570) */
  sourceNote?: string;
};

// วงเล็บที่เป็นหมายเหตุที่มาของข้อมูล ไม่ใช่เนื้อหา
const SOURCE_TAG = /\s*\((?:[^()]*(?:แผ่นพับ|ภาพ|ไม่ระบุ|ข้อมูลเดิม)[^()]*)\)\s*/g;
// หัวกลุ่มที่เป็นแค่ "อาชีพ" เฉย ๆ ไม่ต้องแสดงหัวข้อซ้ำกับหัวการ์ด
const GENERIC_SECTORS = /^(อาชีพที่เกี่ยวข้อง|หลังสำเร็จการศึกษา|แนวทางอาชีพหลังเรียนจบ|จบแล้วทำอะไรได้บ้าง|อาชีพและรายได้|อาชีพพร้อมเงินเดือนโดยประมาณ)$/;
const MONEY = /บาท/;

function clean(text: string) {
  return text.replace(SOURCE_TAG, " ").replace(/\s{2,}/g, " ").trim();
}

/** "ช่างพ่นสี — 20,000–30,000 บาท/เดือน" → "ช่างพ่นสี" */
function stripSalary(text: string) {
  return text
    .replace(/\s*[—-]?\s*[\d,]+\s*[–-]\s*[\d,]+\s*บาท(?:\/เดือน)?/g, "")
    .trim();
}

/** รวม "…ได้ เช่น" กับรายการที่ตามมาให้เป็นข้อเดียว */
function mergeExamples(items: string[]) {
  const result: string[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (/เช่น$/.test(item) && i + 1 < items.length) {
      result.push(`${item} ${items.slice(i + 1).join(", ")}`);
      break;
    }
    result.push(item);
  }
  return result;
}

export function getProgramShowcase(slug: string): ProgramShowcase | null {
  const brochure = programBrochures[slug];
  if (!brochure) return null;

  const oldYears = new Set<string>();
  if (brochure.brochureYear !== "2570") oldYears.add(brochure.brochureYear);
  const noteYears = (text: string) => {
    for (const match of text.matchAll(/(?:แผ่นพับ|ภาพประชาสัมพันธ์)\s*(25\d\d)/g)) {
      if (match[1] !== "2570") oldYears.add(match[1]);
    }
  };

  const seen = new Set<string>();
  const careers: ShowcaseGroup[] = [];
  for (const group of brochure.careers) {
    noteYears(group.sector);
    const items = group.items
      .map((item) => stripSalary(clean(item)))
      .filter((item) => item && !seen.has(item));
    items.forEach((item) => seen.add(item));
    if (items.length === 0) continue;
    const sector = clean(group.sector);
    careers.push({ sector: GENERIC_SECTORS.test(sector) ? undefined : sector, items });
  }

  const furtherStudy = mergeExamples(
    brochure.furtherStudy
      .filter((item) => !MONEY.test(item))
      .map((item) => {
        noteYears(item);
        return clean(item);
      })
      .filter(Boolean),
  );

  const study = brochure.studyAndPractice
    .map((item) => {
      noteYears(item);
      return clean(item)
        .replace(/^ภาพ(?:การปฏิบัติงาน|กิจกรรมในแผ่นพับ)\s*:\s*/, "ฝึกปฏิบัติ: ")
        .replace(/\s*\(ยังไม่มีไฟล์ภาพ\)/, "");
    })
    .filter(Boolean);

  const years = [...oldYears].filter((year) => /^25\d\d$/.test(year)).sort();
  const unknownYear = oldYears.size > years.length;
  const yearText = [years.length ? `ปีการศึกษา ${years.join(", ")}` : "", unknownYear ? "ที่ไม่ระบุปี" : ""]
    .filter(Boolean)
    .join(" และ");
  const sourceNote = oldYears.size
    ? `ข้อมูลบางส่วนจากแผ่นพับ/ภาพประชาสัมพันธ์ของแผนก${yearText} อาจมีการเปลี่ยนแปลง สอบถามแผนกเพื่อยืนยันอีกครั้ง`
    : undefined;

  // ถ้ามีหลายกลุ่ม กลุ่มที่ไม่มีหัวข้อให้ใช้หัวข้อกลาง จะได้ไม่ปนกับกลุ่มก่อนหน้า
  if (careers.length > 1) careers.forEach((group) => (group.sector ??= "อาชีพที่เกี่ยวข้อง"));

  return { careers, furtherStudy, study, sourceNote };
}
