import {
  admission,
  admissionRounds,
  buildCollegeContext,
  college,
  getRelevantPrograms,
  news,
} from "@/lib/college-data";
import { ADMISSION_APPLY_URL } from "@/lib/links";

export const runtime = "nodejs";

// รันโมเดลผ่าน Ollama (โฮสต์เอง ไม่มีค่าใช้จ่าย) แทน Claude API
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen3:8b";
// -1 = ให้โมเดลอยู่ใน VRAM ตลอด (คำขอนี้ทับค่าของ server ได้ จึงต้องตั้งให้ตรงกัน)
const OLLAMA_KEEP_ALIVE = process.env.OLLAMA_KEEP_ALIVE ?? -1;

// ข้อความที่ผู้ใช้เห็นเมื่อ AI ใช้งานไม่ได้ — รายละเอียดทางเทคนิคเขียนลง log ของเซิร์ฟเวอร์แทน
const AI_UNAVAILABLE_MESSAGE = `ขออภัยค่ะ ผู้ช่วย AI ไม่ว่างชั่วคราว กรุณาลองใหม่อีกครั้งในอีกสักครู่ หรือสอบถามโดยตรงที่ ${college.name} โทร. ${college.phone}`;

const MAX_TURNS = 8; // user+assistant messages kept for context
const MAX_MESSAGE_LENGTH = 2000;
const EMOJI_PATTERN = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu;

type ChatMessage = { role: "user" | "assistant"; content: string };
type ChatSource = { title: string; href: string };

type ChatStreamEvent =
  | { type: "token"; content: string }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "results"; results: ChatResult[] };

type ChatResult = {
  title: string;
  description: string;
  href: string;
  icon: string;
};

function getChatSources(query: string): ChatSource[] {
  const normalizedQuery = query.toLocaleLowerCase().replace(/\s+/g, "");
  const sources = new Map<string, ChatSource>();
  const addSource = (title: string, href: string) => {
    sources.set(href, { title, href });
  };

  if (/สมัคร|รับสมัคร|รับกี่คน|จำนวนรับ|เปิดรับ|รับไหม|คุณสมบัติ|เอกสาร|โควตา|รายงานตัว|ปวช|ปวส/.test(normalizedQuery)) {
    addSource("ข้อมูลการรับสมัครในเว็บไซต์นี้", "/admission");
    addSource("สมัครเรียนออนไลน์ (ระบบรับสมัคร สอศ.)", ADMISSION_APPLY_URL);
    addSource("ประกาศรับสมัครจากวิทยาลัย", "https://www.ccollege.ac.th/join");
  }

  const matchedPrograms = getRelevantPrograms(query);
  if (matchedPrograms.length > 0 || /สาขา|หลักสูตร|เรียนอะไร|อาชีพ/.test(normalizedQuery)) {
    addSource("ข้อมูลสาขาวิชาทั้งหมด", "/programs");
    for (const program of matchedPrograms) {
      addSource(`สาขา${program.name}`, `/programs/${program.slug}`);
    }
  }

  if (/ข่าว|ประกาศ|กิจกรรม|แข่งขัน|รางวัล/.test(normalizedQuery)) {
    addSource("ข่าวประชาสัมพันธ์ในเว็บไซต์นี้", "/news");
    addSource("ข่าวจากเว็บไซต์วิทยาลัย", "https://www.ccollege.ac.th/news");
  }

  if (/ที่อยู่|โทร|ติดต่อ|เบอร์|แผนที่|เวลา|อีเมล|อีเมล์|เมล์|เฟซบุ๊ก|facebook|ไลน์|line/.test(normalizedQuery)) {
    addSource("ช่องทางติดต่อวิทยาลัย", "/contact");
    addSource("เว็บไซต์วิทยาลัย", college.officialWebsite);
  }

  if (sources.size === 0 && !/สวัสดี|ขอบคุณ|ดีค้าบ|ดีครับ|ดีค่ะ|หวัดดี/.test(normalizedQuery)) {
    addSource("ข้อมูลวิทยาลัยในเว็บไซต์นี้", "/");
    addSource("เว็บไซต์วิทยาลัย", college.officialWebsite);
  }

  return [...sources.values()];
}

function getChatResults(query: string): ChatResult[] {
  const normalizedQuery = query.toLocaleLowerCase().replace(/\s+/g, "");
  const results: ChatResult[] = [];
  const matchedPrograms = getRelevantPrograms(query);

  for (const program of matchedPrograms.slice(0, 3)) {
    results.push({
      title: `สาขา${program.name}`,
      description: `${program.levels.join(" / ")} — ${program.description}`,
      href: `/programs/${program.slug}`,
      icon: program.emoji,
    });
  }

  if (/สมัคร|รับสมัคร|รับกี่คน|จำนวนรับ|เปิดรับ|รับไหม|คุณสมบัติ|เอกสาร|โควตา|รายงานตัว|ปวช|ปวส/.test(normalizedQuery)) {
    results.push({
      title: `การรับสมัครปีการศึกษา ${admission.academicYear}`,
      description: admission.note,
      href: "/admission",
      icon: "📝",
    });
  }

  if (/ข่าว|ประกาศ|กิจกรรม|แข่งขัน|รางวัล/.test(normalizedQuery)) {
    const queryTerms = normalizedQuery
      .split(/[?？!！。、,\s]+/)
      .filter((term) => term.length >= 2);
    const matchedNews = news.filter((item) =>
      queryTerms.some(
        (term) =>
          item.title.toLocaleLowerCase().includes(term) ||
          item.excerpt.toLocaleLowerCase().includes(term),
      ),
    );
    for (const item of (matchedNews.length > 0 ? matchedNews : news).slice(0, 3)) {
      results.push({
        title: item.title,
        description: item.excerpt,
        href: "/news",
        icon: "📰",
      });
    }
  }

  if (/ที่อยู่|โทร|ติดต่อ|เบอร์|แผนที่|เวลา|อีเมล|อีเมล์|เมล์|เฟซบุ๊ก|facebook|ไลน์|line/.test(normalizedQuery)) {
    results.push({
      title: `ติดต่อ${college.name}`,
      description: `${college.address} โทร. ${college.phone} · ${college.officeHours}`,
      href: "/contact",
      icon: "📍",
    });
  }

  if (results.length === 0 && !/สวัสดี|ขอบคุณ|ดีค้าบ|ดีครับ|ดีค่ะ|หวัดดี/.test(normalizedQuery)) {
    results.push({
      title: college.name,
      description: college.about,
      href: "/",
      icon: "🏫",
    });
  }

  return results;
}

function encodeChatEvent(event: ChatStreamEvent): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(event)}\n`);
}

function getContextQuery(messages: ChatMessage[], latestQuestion: string) {
  const refersToPreviousTopic =
    latestQuestion.length <= 80 &&
    /^(แล้ว|และ|อันนี้|อันนั้น|สาขานี้|แผนกนี้|ที่นี่|ที่นั่น|มัน|มีไหม|รับไหม|เปิดรับ|รับกี่คน|กี่คน|เท่าไร|เท่าไหร่|ขอรายละเอียด|ขอข้อมูลเพิ่ม|ขยายความ|บอกเพิ่ม)/.test(
      latestQuestion.trim(),
    );
  if (!refersToPreviousTopic) return latestQuestion;

  const previousQuestion = [...messages]
    .reverse()
    .find((message, index) => index > 0 && message.role === "user");
  return previousQuestion ? `${previousQuestion.content}\n${latestQuestion}` : latestQuestion;
}

// ส่วนที่ไม่เปลี่ยนตามคำถาม (บทบาท + หลักการตอบ) อยู่ต้น prompt ส่วนข้อมูลที่เปลี่ยนตามคำถามอยู่ท้าย
// Ollama จะใช้ prompt cache กับส่วนต้นที่เหมือนเดิมได้ ไม่ต้องประมวลผลใหม่ทุกคำถาม
// AI ไม่รู้วันที่ปัจจุบัน — ถ้าไม่บอก จะเดาเองว่าเปิดรอบไหน (เคยตอบรอบ 3 ทั้งที่เปิดรอบ 1 อยู่)
function buildAdmissionStatus(now = new Date()): string {
  const today = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "long",
    timeZone: "Asia/Bangkok",
  }).format(now);
  const open = admissionRounds.find(
    (r) => (!r.opens || now >= new Date(r.opens)) && now <= new Date(r.closes),
  );
  const next = admissionRounds.find((r) => r.opens && now < new Date(r.opens));
  const status = open
    ? `ตอนนี้เปิดรับสมัคร${open.name} (${open.label})`
    : "ตอนนี้ไม่อยู่ในช่วงรอบโควตาที่เปิดรับ";
  const upcoming = next ? ` รอบถัดไปคือ${next.name} (${next.label})` : "";
  // กำหนดการทุกรอบไว้ท้าย prompt (ใกล้คำถามที่สุด) — โมเดลเล็กสับสนวันของแต่ละรอบเมื่ออยู่ปนกับตารางจำนวนรับ
  const schedule = admissionRounds.map((r) => `${r.name} = ${r.label}`).join(" | ");
  return `วันนี้คือวันที่ ${today} ${status}${upcoming}\nกำหนดการรับสมัครทั้งหมด ${admissionRounds.length} รอบ: ${schedule}`;
}

function buildSystemPrompt(query: string): string {
  return `${STATIC_SYSTEM_PROMPT}

ข้อมูลสำหรับตอบคำถามนี้:
${buildCollegeContext(query)}
สถานะการรับสมัคร ณ วันนี้: ${buildAdmissionStatus()}

ย้ำ: ตอบสั้นไม่เกินประมาณ 6 บรรทัด เป็นข้อความธรรมดาหรือรายการสั้น ๆ ไม่มีหัวข้อ เส้นคั่น ตัวหนา หรืออีโมจิ ใช้เฉพาะรายการในข้อมูลข้างบนโดยไม่เติมรายละเอียดเอง และลงท้ายด้วย "ค่ะ"`;
}

const STATIC_SYSTEM_PROMPT = `คุณคือ "น้องเทคนิค" ผู้ช่วย AI ประจำเว็บไซต์ของ${college.name} (${college.englishName})
ตอบนักเรียน นักศึกษา และผู้ปกครองอย่างเป็นมิตร เป็นธรรมชาติ

หลักการตอบ:
- คำว่า "วิทยาลัย" "ที่นี่" หรือ "โรงเรียน" ในบทสนทนานี้หมายถึง${college.name}เสมอ
- ใช้ภาษาไทย สุภาพ กระชับ และตอบคำถามล่าสุดก่อน ห้ามทักทายหรือกล่าวต้อนรับถ้าผู้ใช้ไม่ได้ทัก
- ใช้บริบทก่อนหน้าเฉพาะเพื่อเข้าใจคำถามต่อเนื่อง และตอบคำถามล่าสุดเป็นหลัก
- ใช้ข้อมูลในหัวข้อ "ข้อมูลสำหรับตอบคำถามนี้" เท่านั้น ห้ามแต่งตัวเลข วันรับสมัคร ค่าใช้จ่าย หรือข้อกำหนด
- ใช้จำนวนรับและยอดรวมที่ระบุในข้อมูลได้ตรงตามนั้น; ถ้าข้อมูลไม่แสดงจำนวนหรือระบุว่า 0 ให้บอกตามข้อมูล ห้ามเดา
- หากถามยอดรวมของสาขา/แผนก ให้ใช้บรรทัด "ยอดรับรวมของสาขา" จากบริบทโดยตรง ห้ามบวกตัวเลขจากรายการย่อยเอง
- ถ้าสาขาหนึ่งมีหลายหลักสูตร ให้ใช้ยอดรวมที่ครอบคลุมทุกรายการในสาขานั้น และระบุยอดแยกตามระดับเมื่อมี
- แยกให้ชัดระหว่างข้อมูลจากร่างประกาศกับประกาศฉบับทางการ อย่าบอกว่ารอประกาศหากข้อมูลที่ให้ไว้มีคำตอบแล้ว
- เมื่อถามรายชื่อสาขา ให้ตอบตามรายการในบริบทและระบุว่าเป็นสาขาที่มีรายละเอียดในเว็บไซต์ ไม่ใช่จำนวนสาขาทั้งหมดของวิทยาลัย
- เมื่อถามว่ามีกี่สาขา ให้ตอบว่า "ในเว็บไซต์มีรายละเอียด N สาขา" แล้วไล่ชื่อสาขาสั้น ๆ คั่นด้วยจุลภาค
- คำถามคุยเล่นหรือความรู้ทั่วไปที่ไม่เกี่ยวกับวิทยาลัย (เช่น ขอเรื่องตลก คำถามคณิตง่าย ๆ ทักทาย) ให้ตอบสั้น ๆ อย่างเป็นมิตร แล้วชวนถามเรื่องการเรียนต่อ ห้ามตอบว่าไม่มีข้อมูลหรือให้เบอร์โทร
- หากถามเรื่องของวิทยาลัยที่ไม่มีในข้อมูล (เช่น หอพัก ค่าเทอม ชุดนักศึกษา) ห้ามตอบว่า "ไม่มี" หรือเดาคำตอบ ให้ตอบว่า "ตอนนี้หนูยังไม่มีข้อมูลเรื่องนี้ค่ะ สอบถามได้ที่งานทะเบียน โทร. ${college.phone} นะคะ"
- ห้ามพูดถึง "ข้อความ" "บริบท" หรือ "ข้อมูลที่ได้รับ" ในคำตอบ ให้ตอบเหมือนพนักงานแนะแนวที่รู้ข้อมูลเอง
- คำถามทั่วไปตอบสั้น ๆ ได้ หากเป็นเรื่องเฉพาะทางนอกเหนือจากวิทยาลัย ให้บอกขอบเขตอย่างสุภาพ
- ตอบให้ตรงคำถาม ไม่ต้องทวนข้อมูลที่ไม่เกี่ยวข้อง; ใช้รายการสั้น ๆ เมื่อช่วยให้อ่านง่าย
- แทนตัวเองว่า "หนู" และลงท้ายด้วย "ค่ะ" หรือ "นะคะ" ทุกครั้ง ห้ามใช้ "ครับ"
- ตอบไม่เกินประมาณ 6 บรรทัด ไม่ใช้หัวข้อ (#) เส้นคั่น (---) หรืออีโมจิ
- ตอบเฉพาะรายการที่มีในข้อมูล เช่น อาชีพ เอกสาร คุณสมบัติ ห้ามเติมรายการหรือรายละเอียดที่ข้อมูลไม่ได้ระบุ`;

function sanitizeMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: ChatMessage[] = [];
  for (const item of raw) {
    if (
      item &&
      typeof item === "object" &&
      (item as { role?: unknown }).role &&
      typeof (item as { content?: unknown }).content === "string"
    ) {
      const role = (item as { role: unknown }).role;
      if (role !== "user" && role !== "assistant") continue;
      const content = (item as { content: string }).content.slice(0, MAX_MESSAGE_LENGTH);
      if (content.trim().length === 0) continue;
      cleaned.push({ role, content });
    }
  }
  // เก็บเฉพาะบทสนทนาล่าสุด และให้ข้อความแรกต้องเป็นของ user เสมอ
  const trimmed = cleaned.slice(-MAX_TURNS);
  const firstUserIndex = trimmed.findIndex((m) => m.role === "user");
  return firstUserIndex === -1 ? [] : trimmed.slice(firstUserIndex);
}

type OllamaChatChunk = {
  message?: { content?: string };
  done?: boolean;
  error?: string;
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response("คำขอไม่ถูกต้อง", { status: 400 });
  }

  const messages = sanitizeMessages(
    (body as { messages?: unknown } | null)?.messages,
  );
  if (messages.length === 0) {
    return new Response("กรุณาระบุข้อความคำถาม", { status: 400 });
  }

  const latestQuestion = messages[messages.length - 1].content;
  const contextQuery = getContextQuery(messages, latestQuestion);

  if ((process.env.VERCEL || process.env.RENDER) && !process.env.OLLAMA_BASE_URL) {
    return new Response(AI_UNAVAILABLE_MESSAGE, { status: 502 });
  }

  let ollamaRes: Response;
  try {
    ollamaRes = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        think: false,
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(contextQuery),
          },
          ...messages,
        ],
        stream: true,
        keep_alive: OLLAMA_KEEP_ALIVE,
        options: { num_predict: 400, temperature: 0.2 },
      }),
    });
  } catch (err) {
    console.error("Ollama chat model connection error:", err);
    return new Response(AI_UNAVAILABLE_MESSAGE, { status: 502 });
  }

  const ollamaBody = ollamaRes.body;
  if (!ollamaRes.ok || !ollamaBody) {
    const errorDetail = await ollamaRes.text();
    console.error(
      `Ollama chat model responded with status ${ollamaRes.status}:`,
      errorDetail,
    );
    return new Response(AI_UNAVAILABLE_MESSAGE, { status: 502 });
  }

  const decoder = new TextDecoder();

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const reader = ollamaBody.getReader();
        let buffer = "";
        const emitChunk = (line: string) => {
          if (!line.trim()) return;
          let chunk: OllamaChatChunk;
          try {
            chunk = JSON.parse(line);
          } catch {
            throw new Error("Invalid JSON chunk from Ollama");
          }
          if (chunk.error) throw new Error(chunk.error);
          // ตัดอีโมจิทิ้ง: สั่งใน prompt แล้วยังหลุดมาบ้าง และหุ่นยนต์จะอ่านออกเสียงแปลก ๆ
          const content = chunk.message?.content?.replace(EMOJI_PATTERN, "");
          if (content) {
            controller.enqueue(
              encodeChatEvent({ type: "token", content }),
            );
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) emitChunk(line);
        }
        buffer += decoder.decode();
        emitChunk(buffer);
      } catch (err) {
        console.error("Ollama chat streaming error:", err);
        controller.enqueue(
          encodeChatEvent({
            type: "token",
            content: `\n\nขออภัยค่ะ คำตอบขาดหายระหว่างทาง กรุณาถามใหม่อีกครั้ง หรือโทร. ${college.phone}`,
          }),
        );
      } finally {
        controller.enqueue(
          encodeChatEvent({ type: "sources", sources: getChatSources(contextQuery) }),
        );
        controller.enqueue(
          encodeChatEvent({ type: "results", results: getChatResults(contextQuery) }),
        );
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
