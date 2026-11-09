import type { Metadata } from "next";
import ApplicationForm from "@/components/ApplicationForm";
import { getApplyErrorMessage } from "@/lib/apply-errors";
import { college } from "@/lib/college-data";

export const metadata: Metadata = {
  title: `ใบสมัครเข้าศึกษาต่อ ประเภทโควตา | ${college.name}`,
};

export default async function ApplyPage({ searchParams }: PageProps<"/admission/apply">) {
  // ?error= มาจาก /api/apply เมื่อส่งฟอร์มแบบไม่มี JavaScript แล้วข้อมูลไม่ผ่าน
  const { error } = await searchParams;
  const initialError = getApplyErrorMessage(error);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-brand-dark">📝 ใบสมัครเข้าศึกษาต่อระดับ ปวช./ปวส.</h1>
      <p className="mt-2 text-foreground/70">
        ประเภทโควตา ประจำปีการศึกษา 2570 — กรอกข้อมูลด้านล่าง แล้วกดตรวจสอบและพิมพ์ใบสมัคร
        เพื่อนำไปลงลายมือชื่อและยื่นพร้อมเอกสารหลักฐานที่งานทะเบียนวิทยาลัย
      </p>

      <div className="mt-8">
        <ApplicationForm initialError={initialError} />
      </div>
    </div>
  );
}
