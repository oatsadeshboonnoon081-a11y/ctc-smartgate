import { saveApplication, type ApplicationRecord } from "@/lib/db";
import { APPLY_ERROR_MESSAGES, type ApplyErrorCode } from "@/lib/apply-errors";
import { isProgramOpenForLevel } from "@/lib/college-data";

export const runtime = "nodejs";

const REQUIRED_FIELDS: (keyof ApplicationRecord)[] = [
  "firstName",
  "lastName",
  "idCard",
  "phone",
  "program1",
];

function toStringField(value: unknown): string {
  return typeof value === "string" ? value.slice(0, 500) : "";
}

function sanitize(body: unknown): ApplicationRecord | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;

  const record: ApplicationRecord = {
    level: b.level === "ปวส." ? "ปวส." : "ปวช.",
    prefix: b.prefix === "นางสาว" ? "นางสาว" : "นาย",
    firstName: toStringField(b.firstName),
    lastName: toStringField(b.lastName),
    birthDay: toStringField(b.birthDay),
    birthMonth: toStringField(b.birthMonth),
    birthYear: toStringField(b.birthYear),
    idCard: toStringField(b.idCard),
    age: toStringField(b.age),
    fatherName: toStringField(b.fatherName),
    fatherOccupation: toStringField(b.fatherOccupation),
    motherName: toStringField(b.motherName),
    motherOccupation: toStringField(b.motherOccupation),
    houseNo: toStringField(b.houseNo),
    moo: toStringField(b.moo),
    soi: toStringField(b.soi),
    road: toStringField(b.road),
    tambon: toStringField(b.tambon),
    amphoe: toStringField(b.amphoe),
    province: toStringField(b.province),
    zip: toStringField(b.zip),
    phone: toStringField(b.phone),
    school: toStringField(b.school),
    grade: toStringField(b.grade),
    oldProgram: toStringField(b.oldProgram),
    schoolAmphoe: toStringField(b.schoolAmphoe),
    schoolProvince: toStringField(b.schoolProvince),
    schoolZip: toStringField(b.schoolZip),
    schoolPhone: toStringField(b.schoolPhone),
    gpa: toStringField(b.gpa),
    talent: toStringField(b.talent),
    hasHouseRegCopy: Boolean(b.hasHouseRegCopy),
    hasIdCardCopy: Boolean(b.hasIdCardCopy),
    program1: toStringField(b.program1),
    program2: toStringField(b.program2),
    teacherName: toStringField(b.teacherName),
    teacherPhone: toStringField(b.teacherPhone),
  };

  for (const field of REQUIRED_FIELDS) {
    if (!record[field]) return null;
  }
  return record;
}

// ฟอร์มส่งมาได้ 2 แบบ: JSON ผ่าน fetch (มี JavaScript) หรือฟอร์ม HTML ปกติ (เครื่องเก่าที่รัน JS ไม่ได้)
// แบบฟอร์มปกติจะตอบกลับด้วยการ redirect ไปหน้าผลลัพธ์/หน้าฟอร์มพร้อมรหัส error แทน JSON
function isFormPost(req: Request) {
  const type = req.headers.get("content-type") ?? "";
  return type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data");
}

// ฟอร์มปกติส่งข้ามเว็บได้ จึงรับเฉพาะคำขอที่มาจากเว็บนี้เอง (ถ้าเบราว์เซอร์ส่ง Origin มา)
function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || origin === "null") return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ใช้ path แบบ relative เพื่อไม่ต้องเชื่อ Host header — เบราว์เซอร์ทุกรุ่นรองรับ
function redirectTo(path: string) {
  return new Response(null, { status: 303, headers: { Location: path } });
}

export async function POST(req: Request) {
  const formPost = isFormPost(req);

  const fail = (code: ApplyErrorCode, status: number) =>
    formPost
      ? redirectTo(`/admission/apply?error=${code}`)
      : Response.json({ error: APPLY_ERROR_MESSAGES[code] }, { status });

  if (formPost && !isSameOrigin(req)) {
    return Response.json({ error: APPLY_ERROR_MESSAGES.invalid }, { status: 403 });
  }

  let body: unknown;
  try {
    body = formPost ? Object.fromEntries((await req.formData()).entries()) : await req.json();
  } catch {
    return fail("invalid", 400);
  }

  // ถ้ามี JavaScript ฟอร์มตรวจ consent ให้ก่อนแล้ว — แบบฟอร์มปกติต้องตรวจที่นี่
  if (formPost && !(body as Record<string, unknown>).consent) {
    return fail("consent", 400);
  }

  const record = sanitize(body);
  if (!record) {
    return fail("missing", 400);
  }

  if (
    !isProgramOpenForLevel(record.program1, record.level) ||
    (record.program2 && !isProgramOpenForLevel(record.program2, record.level))
  ) {
    return fail("closed", 400);
  }

  try {
    const id = await saveApplication(record);
    return formPost ? redirectTo(`/admission/apply/done?id=${id}`) : Response.json({ id });
  } catch (err) {
    console.error("Save application error:", err);
    return fail("server", 500);
  }
}
