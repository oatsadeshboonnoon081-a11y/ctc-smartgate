import type { Metadata } from "next";
import Link from "next/link";
import { admission, college } from "@/lib/college-data";
import AppIcon from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `บันทึกใบสมัครแล้ว | ${college.name}`,
  robots: { index: false },
};

// หน้าผลลัพธ์เมื่อส่งใบสมัครแบบไม่มี JavaScript (เครื่องรุ่นเก่า) — /api/apply redirect มาที่นี่
// แสดงแค่รหัสอ้างอิง ไม่ดึงข้อมูลผู้สมัครจากฐานข้อมูล เพื่อไม่ให้ใครเดารหัสแล้วเห็นข้อมูลคนอื่นได้
export default async function ApplyDonePage({ searchParams }: PageProps<"/admission/apply/done">) {
  const { id } = await searchParams;
  const applicationId = typeof id === "string" && /^\d{1,10}$/.test(id) ? id : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-border-subtle bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="text-5xl" aria-hidden="true"><AppIcon emoji="✅" /></p>
        <h1 className="mt-4 text-2xl font-bold text-brand-dark">บันทึกใบสมัครเรียบร้อยแล้ว</h1>
        {applicationId && (
          <p className="mt-4 text-lg text-foreground/85">
            รหัสอ้างอิงใบสมัคร <strong className="text-accent">#{applicationId}</strong>
          </p>
        )}
        <p className="mt-4 text-sm leading-7 text-foreground/75">
          กรุณา<strong>จดรหัสอ้างอิงนี้ไว้</strong> แล้วนำมาแจ้งที่งานทะเบียน {college.name} พร้อมเอกสารหลักฐาน
          เจ้าหน้าที่จะพิมพ์ใบสมัครให้ลงลายมือชื่อ เพื่อให้การสมัครสมบูรณ์
        </p>
        <ul className="mx-auto mt-6 max-w-md space-y-2 text-left text-sm text-foreground/80">
          {admission.documents.map((document) => (
            <li key={document}><AppIcon emoji="📄" /> {document}</li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-foreground/70">สอบถามเพิ่มเติม {admission.contactForAdmission}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white">
            กลับหน้าแรก
          </Link>
          <Link href="/admission" className="rounded-full border border-border-subtle px-6 py-3 text-sm font-semibold text-brand-dark">
            ข้อมูลการรับสมัคร
          </Link>
        </div>
      </div>
    </div>
  );
}
