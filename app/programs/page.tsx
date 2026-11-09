import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ProgramIcon from "@/components/ProgramIcon";
import { college, programGroups, programs } from "@/lib/college-data";

export const metadata: Metadata = {
  title: `สาขาวิชาที่เปิดสอน | ${college.name}`,
};

export default function ProgramsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow={`${programs.length} สาขาวิชา · ปวช. และ ปวส.`}
        title="สาขาวิชาที่เปิดสอน"
        description={`${college.name} เปิดสอนหลักสูตรประกาศนียบัตรวิชาชีพ (ปวช.) และประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.) ครอบคลุมสายช่างอุตสาหกรรมและสายบริหารธุรกิจ`}
      >
        <Link
          href="/quiz"
          className="button-motion rounded-full bg-accent px-5 py-2 text-sm font-bold text-[#10233e] shadow-lg shadow-accent/20"
        >
          🧭 ยังไม่รู้จะเรียนอะไร? ทำแบบทดสอบ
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
                  className="group flex h-full flex-col rounded-2xl border border-border-subtle bg-white p-6 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                >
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

                  <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-sm">
                    <span className="text-foreground/60">
                      👩‍🏫 ครู {program.teachers?.length ?? 0} ท่าน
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
          📝 ดูขั้นตอนการรับสมัคร
        </Link>
      </div>
    </div>
  );
}
