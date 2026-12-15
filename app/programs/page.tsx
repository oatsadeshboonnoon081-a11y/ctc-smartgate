import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ProgramIcon from "@/components/ProgramIcon";
import { ProgramPromoThumb } from "@/components/ProgramPromo";
import { college, programGroups, programs } from "@/lib/college-data";
import { applicantReports, reportTotalsByDepartment } from "@/lib/applicant-report";
import AppIcon from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `สาขาวิชาที่เปิดสอน | ${college.name}`,
};

export default function ProgramsPage() {
  const applicantTotals = reportTotalsByDepartment();
  const reportDates = [...new Set(Object.values(applicantReports).flatMap((report) => (report ? [report.asOf] : [])))];
  const applicantReportDate = reportDates.join(" · ");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* ป้ายรับสมัคร 2570 — เปลี่ยนรูปได้ที่ public/programs/promo/admission-banner-2570.png (ไม่ต้อง build ใหม่) */}
      <Link
        href="/admission"
        aria-label="ดูรายละเอียดการรับสมัครปีการศึกษา 2570"
        className="group mb-10 block overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <Image
          src="/programs/promo/admission-banner-2570.png"
          alt="เปิดรับสมัครนักเรียน นักศึกษาใหม่ ประจำปีการศึกษา 2570 หลักสูตร ปวช. 16 สาขา และ ปวส. 17 สาขา กำหนดการรับสมัครโควตารอบที่ 1 ตั้งแต่บัดนี้ถึงวันจันทร์ที่ 30 พฤศจิกายน 2569"
          width={2172}
          height={724}
          priority
          sizes="(min-width: 1152px) 1104px, 100vw"
          className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.01]"
        />
      </Link>

      <PageHeader
        eyebrow={`${programs.length} แผนกวิชา · ปวช. และ ปวส.`}
        title="สาขาวิชาที่เปิดสอน"
        description={`${college.name} เปิดสอนหลักสูตรประกาศนียบัตรวิชาชีพ (ปวช.) และประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.) ครอบคลุมสายช่างอุตสาหกรรมและสายบริหารธุรกิจ`}
      >
        <Link
          href="/quiz"
          className="button-motion rounded-full bg-accent px-5 py-2 text-sm font-bold text-[#10233e] shadow-lg shadow-accent/20"
        >
          <AppIcon emoji="🧭" spaced /> ยังไม่รู้จะเรียนอะไร? ทำแบบทดสอบ
        </Link>
        {programGroups.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="button-motion rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            {group.name} · {group.programs.length}
          </a>
        ))}
      </PageHeader>

      <p className="mx-auto mt-8 max-w-3xl rounded-xl bg-surface px-4 py-3 text-center text-xs leading-5 text-foreground/60">
        จำนวนผู้สมัครจากรายงานระบบรับสมัคร สอศ. ณ {applicantReportDate} นับจากสาขาอันดับ 1 ·
        ผู้สมัครที่สมัครหลายแผนกอาจอยู่ในยอดของแต่ละแผนก · ไม่ใช่ข้อมูลเรียลไทม์
      </p>

      {programGroups.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="mt-14 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id={`${group.id}-title`} className="flex items-center gap-3 text-xl font-bold text-brand-dark sm:text-2xl">
              <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-accent" />
              {group.name}
            </h2>
            <p className="text-sm text-foreground/60">{group.description}</p>
          </div>

          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.programs.map((program) => (
              <li key={program.slug}>
                <Link
                  href={`/programs/${program.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white p-6 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                >
                  <ProgramPromoThumb
                    slug={program.slug}
                    className="-mx-6 -mt-6 mb-5 w-[calc(100%+3rem)] max-w-none border-b border-border-subtle"
                    imageClassName="transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="flex items-start gap-3">
                    <ProgramIcon
                      slug={program.slug}
                      emoji={program.emoji}
                      size={48}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-2xl"
                    />
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold leading-snug text-brand-dark">{program.name}</h3>
                      <p className="mt-0.5 text-xs text-foreground/55">{program.department}</p>
                    </div>
                  </div>

                  <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/75">{program.description}</p>

                  <ul aria-label="ระดับที่เปิดสอน" className="mt-4 flex flex-wrap gap-1.5">
                    {program.levels.map((level) => (
                      <li key={level} className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-brand">
                        {level}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    <Users aria-hidden="true" className="h-4 w-4" />
                    ผู้สมัคร {(applicantTotals[program.slug] ?? 0).toLocaleString("th-TH")} คน
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
                    <span className="text-foreground/60">
                      <AppIcon emoji="👩‍🏫" spaced /> ครู {program.teachers?.length ?? 0} ท่าน
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand">
                      รายละเอียด
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className="mt-14 flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-br from-brand to-brand-light p-8 text-center text-white shadow-lg sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-lg font-bold">เลือกสาขาที่ใช่แล้วหรือยัง?</p>
          <p className="mt-1 text-sm text-white/85">ดูคุณสมบัติ เอกสาร และจำนวนรับสมัครปีการศึกษาล่าสุด</p>
        </div>
        <Link
          href="/admission"
          className="button-motion shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-dark shadow-md"
        >
          <AppIcon emoji="📝" spaced /> ดูขั้นตอนการรับสมัคร
        </Link>
      </div>
    </div>
  );
}
