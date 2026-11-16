import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionTimeline } from "@/components/AdmissionCountdown";
import ApplyButton from "@/components/ApplyButton";
import PageHeader from "@/components/PageHeader";
import { admission, college, getAdmissionQuotaTotals } from "@/lib/college-data";
import AppIcon from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `การรับสมัคร | ${college.name}`,
};

export default function AdmissionPage() {
  const vocational = getAdmissionQuotaTotals("ปวช.").total;
  const higherVocational = getAdmissionQuotaTotals("ปวส.").total;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow={`ปีการศึกษา ${admission.academicYear}`}
        title="การรับสมัครนักเรียน นักศึกษา"
        description={`ตรวจสอบรอบรับสมัคร คุณสมบัติ เอกสาร และขั้นตอนการสมัครเรียนที่ ${college.name}`}
      />

      {/* กล่องสมัครเรียน — จุดที่เด่นที่สุดของหน้า */}
      <section
        aria-labelledby="apply-heading"
        className="apply-panel mt-10 flex flex-col items-center gap-5 rounded-3xl border-2 border-accent/60 p-6 text-center sm:p-10"
      >
        <div>
          <p className="text-sm font-bold tracking-wide text-accent"><AppIcon emoji="🔥" spaced /> เปิดรับสมัครแล้ว · ปีการศึกษา {admission.academicYear}</p>
          <h2 id="apply-heading" className="mt-2 text-2xl font-extrabold text-brand-dark sm:text-3xl">
            พร้อมแล้ว? สมัครเรียนออนไลน์ได้เลย
          </h2>
        </div>
        <ApplyButton size="lg" />
        <p className="max-w-xl text-sm leading-6 text-foreground/70">
          สมัครผ่านระบบรับสมัครของสำนักงานคณะกรรมการการอาชีวศึกษา (สอศ.) แล้วเลือก <strong className="text-brand-dark">{college.name}</strong>
          {" "}· ยังไม่แน่ใจว่าจะเรียนสาขาไหน?{" "}
          <Link href="/quiz" className="font-semibold text-sky-300 hover:underline">ทำแบบทดสอบหาสาขา</Link>
          {" "}หรือ{" "}
          <Link href="/programs" className="font-semibold text-sky-300 hover:underline">ดูสาขาที่เปิดรับ</Link>
        </p>
      </section>

      <dl className="mt-10 grid grid-cols-3 gap-3 sm:gap-5">
        {[
          { label: "ปวช. เปิดรับ", value: vocational },
          { label: "ปวส. เปิดรับ", value: higherVocational },
          { label: "รวมทั้งหมด", value: vocational + higherVocational },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border-subtle bg-surface/60 px-2 py-4 text-center sm:p-6">
            <dt className="text-xs font-semibold text-foreground/60 sm:text-sm">{stat.label}</dt>
            <dd className="mt-1 text-xl font-extrabold text-accent tabular-nums sm:text-4xl">
              {stat.value.toLocaleString("th-TH")}
              <span className="block text-xs font-semibold text-foreground/60 sm:ml-1 sm:inline sm:text-sm">คน</span>
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 flex gap-3 rounded-2xl border border-accent/25 bg-accent/5 p-4 text-xs leading-6 text-foreground/75 sm:text-sm">
        <span aria-hidden="true" className="shrink-0"><AppIcon emoji="ℹ️" /></span>
        {admission.note}
      </p>

      <section aria-labelledby="rounds-heading" className="mt-12">
        <h2 id="rounds-heading" className="text-xl font-bold text-brand-dark"><AppIcon emoji="📅" spaced /> กำหนดการรับสมัคร</h2>
        <p className="mt-1 text-sm text-foreground/60">{admission.quotaRound.name} ตามร่างประกาศ</p>
        <div className="mt-4">
          <AdmissionTimeline />
        </div>
        <p className="mt-4 rounded-2xl border border-border-subtle bg-surface/40 px-5 py-4 text-sm text-foreground/75">
          <strong className="text-brand-dark">{admission.generalRound.name}:</strong> {admission.generalRound.period}
        </p>
      </section>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="qualifications-heading" className="rounded-2xl border border-border-subtle bg-white p-6 shadow-sm">
          <h2 id="qualifications-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="✅" spaced /> คุณสมบัติผู้สมัคร</h2>
          <ul className="mt-4 space-y-3">
            {admission.qualifications.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-foreground/80">
                <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="documents-heading" className="rounded-2xl border border-border-subtle bg-white p-6 shadow-sm">
          <h2 id="documents-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="📄" spaced /> เอกสารที่ต้องใช้</h2>
          <ul className="mt-4 space-y-3">
            {admission.documents.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-foreground/80">
                <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-300" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="steps-heading" className="mt-12">
        <h2 id="steps-heading" className="text-xl font-bold text-brand-dark"><AppIcon emoji="🚀" spaced /> ขั้นตอนการสมัคร</h2>
        <ol className="relative mt-6 space-y-5 border-l-2 border-accent/30 pl-8">
          {admission.steps.map((step, i) => (
            <li key={step} className="relative">
              <span className="absolute -left-[2.85rem] flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-[#10233e] shadow-lg shadow-accent/20">
                {i + 1}
              </span>
              <p className="pt-1 text-sm leading-6 text-foreground/85">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-12 flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-brand to-brand-light p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-lg font-bold"><AppIcon emoji="☎️" spaced /> สอบถามเพิ่มเติม</p>
          <p className="mt-1 text-sm text-white/85">{admission.contactForAdmission}</p>
          <p className="mt-1 text-sm text-white/85">
            หรือถาม &ldquo;น้องเทคนิค&rdquo; ผู้ช่วย AI ของวิทยาลัย ที่ไอคอนแชทมุมขวาล่าง
          </p>
        </div>
        <ApplyButton className="shrink-0" />
      </div>
    </div>
  );
}
