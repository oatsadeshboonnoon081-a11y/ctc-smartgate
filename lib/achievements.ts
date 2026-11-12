import type { Program } from "@/lib/college-data";

// ผลงานและรางวัลของผู้เรียน
// - ระดับชาติ: งานประชุมวิชาการ อวท. ครั้งที่ 34 (ข้อมูลเดียวกับหน้าแรก)
// - ระดับสถานศึกษา: "ผลการแข่งขันทักษะ แผนกเทคโนโลยีสารสนเทศ ปีการศึกษา 2569" (PDF 6 หน้า)
// ไม่แสดงชื่อผู้เรียน (ส่วนใหญ่ยังไม่บรรลุนิติภาวะ) — แสดงเฉพาะจำนวนสมาชิกในทีม

export type AchievementLevel = "national" | "school";
export type Medal = "gold" | "silver" | "bronze";

export type Achievement = {
  id: string;
  level: AchievementLevel;
  event: string;
  academicYear: string;
  skill: string;
  category?: string;
  programSlug: Program["slug"];
  educationLevel: string;
  award: string;
  medal: Medal;
  score?: number;
  teamSize?: number;
  image?: { src: string; alt: string; caption: string };
};

const SCHOOL_EVENT = "การแข่งขันทักษะวิชาชีพ ระดับสถานศึกษา";

export const achievements: Achievement[] = [
  {
    id: "national-body-paint",
    level: "national",
    event: "งานประชุมวิชาการองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.) ระดับชาติ ครั้งที่ 34",
    academicYear: "2569",
    skill: "ทักษะเทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์",
    programSlug: "auto-body-paint",
    educationLevel: "ปวส.",
    award: "ชนะเลิศอันดับ 1",
    medal: "gold",
    image: {
      src: "/achievements/automotive-body-paint-national-award.jpg",
      alt: "ทีมทักษะเทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์รับรางวัลระดับชาติ",
      caption: "ทีมตัวถังและสีรถยนต์ · รางวัลระดับชาติ",
    },
  },
  {
    id: "national-data-analytics",
    level: "national",
    event: "งานประชุมวิชาการองค์การนักวิชาชีพในอนาคตแห่งประเทศไทย (อวท.) ระดับชาติ ครั้งที่ 34",
    academicYear: "2569",
    skill: "ทักษะการวิเคราะห์ข้อมูล (Data Analytics)",
    programSlug: "information-technology",
    educationLevel: "ปวช.",
    award: "ชนะเลิศอันดับ 1",
    medal: "gold",
    image: {
      src: "/achievements/national-vocational-skills-awards.jpg",
      alt: "นักเรียน นักศึกษา และคณะครู รับรางวัลจากการแข่งขันงานประชุมวิชาการ อวท. ครั้งที่ 34",
      caption: "ภาพบรรยากาศรับรางวัลในการแข่งขันระดับชาติ",
    },
  },
  // ---- ระดับสถานศึกษา ปีการศึกษา 2569 (แผนกเทคโนโลยีสารสนเทศ) ----
  { id: "s-hr-1", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "การพัฒนาระบบประเมินบุคลากรด้วยระบบเทคโนโลยีสารสนเทศสมัยใหม่", category: "สาขาเทคโนโลยีสารสนเทศ", programSlug: "information-technology", educationLevel: "ปวช.", award: "ชนะเลิศ", medal: "gold", score: 94, teamSize: 4 },
  { id: "s-hr-2", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "การพัฒนาระบบประเมินบุคลากรด้วยระบบเทคโนโลยีสารสนเทศสมัยใหม่", category: "สาขาเทคโนโลยีสารสนเทศ", programSlug: "information-technology", educationLevel: "ปวช.", award: "รองชนะเลิศอันดับ 1", medal: "silver", score: 77, teamSize: 4 },
  { id: "s-ai-1", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "เทคโนโลยีปัญญาประดิษฐ์", category: "สาขาเทคโนโลยีปัญญาประดิษฐ์", programSlug: "information-technology", educationLevel: "ปวส.", award: "ชนะเลิศ", medal: "gold", score: 96, teamSize: 2 },
  { id: "s-ai-2", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "เทคโนโลยีปัญญาประดิษฐ์", category: "สาขาเทคโนโลยีปัญญาประดิษฐ์", programSlug: "information-technology", educationLevel: "ปวส.", award: "รองชนะเลิศอันดับ 1", medal: "silver", score: 77, teamSize: 2 },
  { id: "s-devops-1", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "เทคโนโลยีสารสนเทศด้านโปรแกรมและเครือข่ายด้วยกระบวนการ DevOps", category: "สาขาเทคโนโลยีสารสนเทศ", programSlug: "information-technology", educationLevel: "ปวส.", award: "ชนะเลิศ", medal: "gold", score: 95, teamSize: 4 },
  { id: "s-devops-2", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "เทคโนโลยีสารสนเทศด้านโปรแกรมและเครือข่ายด้วยกระบวนการ DevOps", category: "สาขาเทคโนโลยีสารสนเทศ", programSlug: "information-technology", educationLevel: "ปวส.", award: "รองชนะเลิศอันดับ 1", medal: "silver", score: 78, teamSize: 4 },
  { id: "s-data-1", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "การวิเคราะห์ข้อมูล", category: "สาขาเทคโนโลยีปัญญาประดิษฐ์", programSlug: "information-technology", educationLevel: "ปวช.", award: "ชนะเลิศ", medal: "gold", score: 93, teamSize: 2 },
  { id: "s-data-2", level: "school", event: SCHOOL_EVENT, academicYear: "2569", skill: "การวิเคราะห์ข้อมูล", category: "สาขาเทคโนโลยีปัญญาประดิษฐ์", programSlug: "information-technology", educationLevel: "ปวช.", award: "รองชนะเลิศอันดับ 1", medal: "silver", score: 75, teamSize: 2 },
  { id: "s-esports-1", level: "school", event: "การแข่งขันทักษะพื้นฐาน ระดับสถานศึกษา", academicYear: "2569", skill: "กีฬาอิเล็กทรอนิกส์ (E-sports)", category: "ทักษะพื้นฐาน", programSlug: "information-technology", educationLevel: "ปวช./ปวส.", award: "ชนะเลิศ", medal: "gold", score: 95, teamSize: 6 },
  { id: "s-esports-2", level: "school", event: "การแข่งขันทักษะพื้นฐาน ระดับสถานศึกษา", academicYear: "2569", skill: "กีฬาอิเล็กทรอนิกส์ (E-sports)", category: "ทักษะพื้นฐาน", programSlug: "information-technology", educationLevel: "ปวช./ปวส.", award: "รองชนะเลิศอันดับ 1", medal: "gold", score: 81, teamSize: 6 },
  { id: "s-esports-3", level: "school", event: "การแข่งขันทักษะพื้นฐาน ระดับสถานศึกษา", academicYear: "2569", skill: "กีฬาอิเล็กทรอนิกส์ (E-sports)", category: "ทักษะพื้นฐาน", programSlug: "information-technology", educationLevel: "ปวช./ปวส.", award: "รองชนะเลิศอันดับ 2", medal: "silver", score: 72, teamSize: 6 },
];

export const MEDAL_LABEL: Record<Medal, string> = { gold: "เหรียญทอง", silver: "เหรียญเงิน", bronze: "เหรียญทองแดง" };
export const MEDAL_EMOJI: Record<Medal, string> = { gold: "🥇", silver: "🥈", bronze: "🥉" };

export function getAchievementsForProgram(slug: string) {
  return achievements.filter((item) => item.programSlug === slug);
}

/** รวมผลระดับสถานศึกษาตามทักษะ (1 ทักษะมีหลายทีม) */
export function groupBySkill(items: Achievement[]) {
  const groups = new Map<string, Achievement[]>();
  for (const item of items) {
    const list = groups.get(item.skill) ?? [];
    list.push(item);
    groups.set(item.skill, list);
  }
  return [...groups.entries()].map(([skill, list]) => ({ skill, items: list }));
}

export function getAchievementStats() {
  const national = achievements.filter((item) => item.level === "national");
  const school = achievements.filter((item) => item.level === "school");
  return {
    nationalGold: national.filter((item) => item.medal === "gold").length,
    schoolGold: school.filter((item) => item.medal === "gold").length,
    schoolSilver: school.filter((item) => item.medal === "silver").length,
    students: school.reduce((total, item) => total + (item.teamSize ?? 0), 0),
  };
}
