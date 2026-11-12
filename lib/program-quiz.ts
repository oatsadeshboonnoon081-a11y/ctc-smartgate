import { getOpenPrograms, programs, type AdmissionLevel, type Program } from "@/lib/college-data";

// แบบทดสอบ "สาขาไหนเหมาะกับฉัน" — คิดคะแนนฝั่ง server จาก query string (?q1=a&q2=c...)
// จึงใช้ได้แม้เครื่องที่รัน JavaScript ไม่ได้ แต่ละตัวเลือกให้คะแนนกับสาขาที่เกี่ยวข้อง

type Slug = Program["slug"];

export type QuizOption = {
  id: "a" | "b" | "c" | "d";
  emoji: string;
  label: string;
  /** เหตุผลที่แสดงในผลลัพธ์ เมื่อคำตอบนี้ช่วยให้สาขานั้นได้คะแนน */
  reason: string;
  scores: Partial<Record<Slug, number>>;
};

export type QuizQuestion = {
  id: string;
  title: string;
  options: QuizOption[];
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    title: "เวลาว่าง คุณชอบทำอะไรมากที่สุด?",
    options: [
      { id: "a", emoji: "🎮", label: "เล่นคอม ทำคลิป หรือลองแต่งเว็บ/แอป", reason: "ชอบอยู่กับคอมพิวเตอร์และสื่อดิจิทัล", scores: { "information-technology": 2, "digital-business": 2, electronics: 1 } },
      { id: "b", emoji: "🔧", label: "แกะ ซ่อม หรือดัดแปลงของ เช่น รถ พัดลม", reason: "ชอบแกะ ซ่อม และดัดแปลงเครื่องยนต์กลไก", scores: { automotive: 3, machinery: 2, "auto-body-paint": 2, "electric-vehicle": 1, welding: 1 } },
      { id: "c", emoji: "✏️", label: "วาดรูป ออกแบบ หรือต่อโมเดลบ้าน", reason: "ชอบวาดรูปและออกแบบสิ่งก่อสร้าง", scores: { architecture: 3, construction: 1, civil: 1, "digital-business": 1 } },
      { id: "d", emoji: "🛍️", label: "ขายของออนไลน์ หรือพูดคุยกับผู้คน", reason: "ชอบค้าขายและสื่อสารกับผู้คน", scores: { marketing: 3, accounting: 1, "digital-business": 1 } },
    ],
  },
  {
    id: "q2",
    title: "วิชาไหนที่คุณทำได้ดี หรือรู้สึกสนุก?",
    options: [
      { id: "a", emoji: "➗", label: "คณิตศาสตร์ ตัวเลข การคำนวณ", reason: "ถนัดคณิตศาสตร์และการคำนวณ", scores: { accounting: 2, civil: 2, "electrical-power": 1, electronics: 1 } },
      { id: "b", emoji: "🔬", label: "วิทยาศาสตร์ ฟิสิกส์ ไฟฟ้า", reason: "สนใจวิทยาศาสตร์และไฟฟ้า", scores: { "electrical-power": 2, electronics: 2, "energy-technology": 2, "electric-vehicle": 1 } },
      { id: "c", emoji: "🎨", label: "ศิลปะ การออกแบบ", reason: "มีหัวศิลปะและการออกแบบ", scores: { architecture: 2, "digital-business": 2, "auto-body-paint": 1 } },
      { id: "d", emoji: "🛠️", label: "การงานอาชีพ งานช่าง งานประดิษฐ์", reason: "ชอบงานช่างและงานประดิษฐ์", scores: { welding: 3, machinery: 2, automotive: 1, construction: 1 } },
    ],
  },
  {
    id: "q3",
    title: "อยากทำงานในสถานที่แบบไหน?",
    options: [
      { id: "a", emoji: "🏢", label: "สำนักงาน ห้องแอร์ หน้าคอมพิวเตอร์", reason: "อยากทำงานในสำนักงาน", scores: { accounting: 2, "information-technology": 2, "digital-business": 1, marketing: 1 } },
      { id: "b", emoji: "🏭", label: "โรงงานอุตสาหกรรม ไลน์การผลิต", reason: "อยากทำงานในโรงงานอุตสาหกรรม", scores: { machinery: 2, mechatronics: 2, welding: 1, "electrical-power": 1 } },
      { id: "c", emoji: "🏗️", label: "กลางแจ้ง ไซต์ก่อสร้าง ลงพื้นที่จริง", reason: "อยากทำงานภาคสนามและไซต์งาน", scores: { civil: 2, construction: 2, "energy-technology": 1, "electrical-power": 1 } },
      { id: "d", emoji: "🏪", label: "เปิดร้านหรือธุรกิจของตัวเอง", reason: "อยากเป็นเจ้าของกิจการ", scores: { marketing: 2, automotive: 1, "auto-body-paint": 1, "digital-business": 1, accounting: 1 } },
    ],
  },
  {
    id: "q4",
    title: "เทคโนโลยีไหนที่คุณอยากรู้จักให้ลึกขึ้น?",
    options: [
      { id: "a", emoji: "🤖", label: "AI การเขียนโปรแกรม และเว็บไซต์", reason: "สนใจ AI และการเขียนโปรแกรม", scores: { "information-technology": 3 } },
      { id: "b", emoji: "🦾", label: "หุ่นยนต์ และระบบอัตโนมัติ", reason: "สนใจหุ่นยนต์และระบบอัตโนมัติ", scores: { mechatronics: 3, electronics: 2 } },
      { id: "c", emoji: "🔋", label: "รถยนต์ไฟฟ้า (EV) และแบตเตอรี่", reason: "สนใจรถยนต์ไฟฟ้า", scores: { "electric-vehicle": 3, automotive: 1 } },
      { id: "d", emoji: "🌞", label: "โซลาร์เซลล์ และพลังงานสะอาด", reason: "สนใจพลังงานทดแทน", scores: { "energy-technology": 3, "electrical-power": 1 } },
    ],
  },
  {
    id: "q5",
    title: "คุณเป็นคนถนัดแบบไหน?",
    options: [
      { id: "a", emoji: "✋", label: "ลงมือทำชิ้นงานจริงด้วยมือ", reason: "ถนัดลงมือทำชิ้นงานจริง", scores: { welding: 3, "auto-body-paint": 2, machinery: 1, construction: 1 } },
      { id: "b", emoji: "🧮", label: "คิด วางแผน และจัดระเบียบข้อมูล", reason: "ถนัดวางแผนและจัดการข้อมูล", scores: { accounting: 2, civil: 1, architecture: 1, "information-technology": 1 } },
      { id: "c", emoji: "💡", label: "ต่อวงจร ทดลอง หาสาเหตุว่าทำไมไม่ทำงาน", reason: "ชอบต่อวงจรและแก้ปัญหาทางเทคนิค", scores: { electronics: 3, "electrical-power": 2, mechatronics: 1 } },
      { id: "d", emoji: "🎤", label: "สื่อสาร นำเสนอ โน้มน้าวผู้อื่น", reason: "ถนัดสื่อสารและนำเสนอ", scores: { marketing: 2, "digital-business": 2 } },
    ],
  },
  {
    id: "q6",
    title: "อีก 5 ปีข้างหน้า อยากมีผลงานแบบไหนที่ภูมิใจ?",
    options: [
      { id: "a", emoji: "📱", label: "แอปหรือเว็บไซต์ที่คนใช้จริง", reason: "อยากสร้างแอปและเว็บไซต์", scores: { "information-technology": 2, "digital-business": 2 } },
      { id: "b", emoji: "🏠", label: "บ้านหรืออาคารที่ตัวเองออกแบบ/สร้าง", reason: "อยากออกแบบและสร้างอาคาร", scores: { architecture: 2, construction: 2, civil: 1 } },
      { id: "c", emoji: "⚙️", label: "เครื่องจักรหรือหุ่นยนต์ที่ทำงานได้", reason: "อยากสร้างเครื่องจักรและหุ่นยนต์", scores: { mechatronics: 2, machinery: 2 } },
      { id: "d", emoji: "📈", label: "ร้านค้าหรือแบรนด์ของตัวเอง", reason: "อยากมีแบรนด์ของตัวเอง", scores: { marketing: 2, accounting: 1, "digital-business": 1 } },
    ],
  },
];

export const LEVEL_QUESTION = {
  id: "level",
  title: "คุณกำลังจะสมัครเรียนระดับไหน?",
  options: [
    { id: "ปวช.", emoji: "🎒", label: "ปวช. (จบ ม.3)" },
    { id: "ปวส.", emoji: "🎓", label: "ปวส. (จบ ม.6 หรือ ปวช.)" },
    { id: "any", emoji: "🤔", label: "ยังไม่แน่ใจ" },
  ],
} as const;

export type QuizAnswers = Record<string, string | undefined>;

export type QuizResult = {
  program: Program;
  score: number;
  /** เปอร์เซ็นต์เทียบกับสาขาที่ได้คะแนนสูงสุด */
  match: number;
  reasons: string[];
  openForLevel: boolean;
};

const OPTION_IDS = new Set(["a", "b", "c", "d"]);

export function readQuizAnswers(params: Record<string, string | string[] | undefined>): QuizAnswers {
  const answers: QuizAnswers = {};
  for (const question of QUIZ_QUESTIONS) {
    const value = params[question.id];
    if (typeof value === "string" && OPTION_IDS.has(value)) answers[question.id] = value;
  }
  const level = params.level;
  if (level === "ปวช." || level === "ปวส." || level === "any") answers.level = level;
  return answers;
}

export function isQuizComplete(answers: QuizAnswers) {
  return QUIZ_QUESTIONS.every((question) => answers[question.id]) && Boolean(answers.level);
}

export function scoreQuiz(answers: QuizAnswers, limit = 3): QuizResult[] {
  const totals = new Map<Slug, { score: number; reasons: string[] }>();

  for (const question of QUIZ_QUESTIONS) {
    const option = question.options.find((item) => item.id === answers[question.id]);
    if (!option) continue;
    for (const [slug, points] of Object.entries(option.scores)) {
      const entry = totals.get(slug) ?? { score: 0, reasons: [] };
      entry.score += points ?? 0;
      if ((points ?? 0) >= 2) entry.reasons.push(option.reason);
      totals.set(slug, entry);
    }
  }

  const level = answers.level === "ปวช." || answers.level === "ปวส." ? (answers.level as AdmissionLevel) : null;
  const openSlugs = level ? new Set(getOpenPrograms(level).map((program) => program.slug)) : null;

  const ranked = programs
    .map((program) => {
      const entry = totals.get(program.slug) ?? { score: 0, reasons: [] };
      return {
        program,
        score: entry.score,
        reasons: entry.reasons,
        openForLevel: openSlugs ? openSlugs.has(program.slug) : true,
      };
    })
    .filter((item) => item.score > 0)
    // สาขาที่เปิดรับในระดับที่เลือกมาก่อน แล้วค่อยเรียงตามคะแนน
    .sort((a, b) => Number(b.openForLevel) - Number(a.openForLevel) || b.score - a.score);

  // เทียบกับคะแนนสูงสุดของทุกสาขา (รวมสาขาที่ไม่เปิดในระดับนี้) เปอร์เซ็นต์จะได้ไม่เกิน 100
  const top = Math.max(1, ...ranked.map((item) => item.score));
  return ranked.slice(0, limit).map((item) => ({
    ...item,
    match: Math.max(1, Math.round((item.score / top) * 100)),
  }));
}
