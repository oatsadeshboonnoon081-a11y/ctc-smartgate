import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DepartmentAdmissionTable from "@/components/DepartmentAdmissionTable";
import DepartmentTeachers from "@/components/DepartmentTeachers";
import ProgramIcon from "@/components/ProgramIcon";
import ProgramPromo from "@/components/ProgramPromo";
import { LEVEL_LABEL, MEDAL_EMOJI, getAchievementsForProgram } from "@/lib/achievements";
import { college, programs } from "@/lib/college-data";
import { getProgramShowcase } from "@/lib/program-showcase";
import AppIcon, { ProgramGlyph } from "@/components/AppIcon";

type ProgramPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return programs.map((program) => ({ slug: program.slug }));
}

export async function generateMetadata({ params }: ProgramPageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = programs.find((item) => item.slug === slug);

  if (!program) {
    return { title: `ไม่พบสาขาวิชา | ${college.name}` };
  }

  return {
    title: `${program.name} | ${college.name}`,
    description: program.description,
  };
}

export default async function ProgramDetailPage({ params }: ProgramPageProps) {
  const { slug } = await params;
  const index = programs.findIndex((item) => item.slug === slug);
  const program = programs[index];

  if (!program) {
    notFound();
  }

  const teachers = program.teachers ?? [];
  // ระดับชาติ → ระดับภาค → สถานศึกษา และเฉพาะทีมที่ได้ชนะเลิศ/เหรียญทอง (ยกเว้นระดับชาติ/ภาค) เพื่อไม่ให้รายการยาวเกิน
  const levelRank = { national: 0, regional: 1, school: 2 } as const;
  const awards = getAchievementsForProgram(program.slug)
    .filter((item) => item.level !== "school" || item.medal === "gold")
    .sort((a, b) => levelRank[a.level] - levelRank[b.level]);
  // ข้อมูลชุดเดียวกับที่ AI ใช้ตอบ (แผ่นพับ/ภาพประชาสัมพันธ์ของแผนก) ไม่มีก็ใช้รายการอาชีพสั้น ๆ ใน college-data
  const showcase = getProgramShowcase(program.slug);
  const careerGroups = showcase?.careers.length ? showcase.careers : [{ sector: undefined, items: program.careers }];
  const previous = programs[(index - 1 + programs.length) % programs.length];
  const next = programs[(index + 1) % programs.length];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <nav aria-label="breadcrumb" className="text-sm text-foreground/60">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-accent">หน้าแรก</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/programs" className="hover:text-accent">สาขาวิชา</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-foreground/85">{program.name}</li>
        </ol>
      </nav>

      <ProgramPromo slug={program.slug} department={program.department} />

      <header className="relative mt-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand/50 via-surface to-brand-dark p-6 shadow-xl sm:p-10">
        <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <ProgramIcon
            slug={program.slug}
            emoji={program.emoji}
            size={64}
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-4xl ring-1 ring-white/15"
          />
          <div>
            <p className="text-sm font-semibold text-accent">{program.department}</p>
            <h1 className="mt-1 text-3xl font-extrabold text-brand-dark sm:text-4xl">{program.name}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-foreground/75">{program.description}</p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-foreground/60">ระดับที่เปิดสอน</span>
          {program.levels.map((level) => (
            <span key={level} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15">
              {level}
            </span>
          ))}
        </div>

        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link
            href="/admission"
            className="button-motion rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-dark shadow-md"
          >
            <AppIcon emoji="📝" spaced /> สมัครเรียนสาขานี้
          </Link>
          <a
            href="#teachers"
            className="button-motion rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            <AppIcon emoji="👩‍🏫" spaced /> ครูประจำแผนก ({teachers.length})
          </a>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="careers-heading" className="h-fit rounded-3xl border border-border-subtle bg-white p-6 sm:p-8">
          <h2 id="careers-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="💼" spaced /> จบแล้วทำงานอะไรได้บ้าง</h2>
          <div className="mt-4 space-y-5">
            {careerGroups.map((group, groupIndex) => (
              <div key={group.sector ?? groupIndex}>
                {group.sector && (
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-accent">{group.sector}</h3>
                )}
                <ul className="space-y-2.5">
                  {group.items.map((career) => (
                    <li key={career} className="flex items-start gap-3 text-sm leading-6 text-foreground/80">
                      <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[11px] font-bold text-accent">
                        ✓
                      </span>
                      {career}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <DepartmentAdmissionTable program={program} />
      </div>

      {showcase && (showcase.study.length > 0 || showcase.furtherStudy.length > 0) && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {showcase.study.length > 0 && (
            <section aria-labelledby="study-heading" className="h-fit rounded-3xl border border-border-subtle bg-white p-6 sm:p-8">
              <h2 id="study-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="📚" spaced /> เรียนอะไร ฝึกอะไรบ้าง</h2>
              <ul className="mt-4 space-y-3">
                {showcase.study.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6 text-foreground/80">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {showcase.furtherStudy.length > 0 && (
            <section aria-labelledby="further-heading" className="h-fit rounded-3xl border border-border-subtle bg-white p-6 sm:p-8">
              <h2 id="further-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="🎓" spaced /> เส้นทางศึกษาต่อ</h2>
              <ol className="mt-4 space-y-3">
                {showcase.furtherStudy.map((item, i) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6 text-foreground/80">
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-300/15 text-xs font-bold text-sky-300">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
      {showcase?.sourceNote && <p className="mt-3 text-xs text-foreground/50">* {showcase.sourceNote}</p>}

      {awards.length > 0 && (
        <section aria-labelledby="awards-heading" className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="awards-heading" className="text-2xl font-bold text-brand-dark"><AppIcon emoji="🏆" spaced /> ผลงานของแผนก</h2>
            <Link href="/achievements" className="text-sm font-semibold text-sky-300 hover:underline">
              ดูผลงานทั้งหมด →
            </Link>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {awards.map((item) => (
              <li key={item.id} className={`rounded-2xl border p-4 ${item.level === "national" ? "border-accent/50 bg-accent/10" : "border-border-subtle bg-surface/50"}`}>
                <p className="text-xs font-bold text-accent">
                  {MEDAL_EMOJI[item.medal]} {item.award} · {LEVEL_LABEL[item.level]}
                </p>
                <p className="mt-1 text-sm font-semibold leading-6 text-brand-dark">{item.skill}</p>
                <p className="mt-1 text-xs text-foreground/60">
                  {item.educationLevel ? `${item.educationLevel} · ` : ""}ปีการศึกษา {item.academicYear}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="teachers" aria-labelledby="teachers-heading" className="mt-12 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-accent">{program.department}</p>
            <h2 id="teachers-heading" className="mt-1 text-2xl font-bold text-brand-dark">ครูประจำแผนก</h2>
          </div>
          {teachers.length > 0 && (
            <p className="rounded-full bg-accent/10 px-3 py-1 text-sm font-semibold text-accent">{teachers.length} ท่าน</p>
          )}
        </div>
        <DepartmentTeachers department={program.department} teachers={teachers} />
      </section>

      <nav aria-label="สาขาอื่น" className="mt-14 grid gap-4 sm:grid-cols-2">
        <Link
          href={`/programs/${previous.slug}`}
          className="group rounded-2xl border border-border-subtle bg-surface/50 p-5 transition-colors hover:border-accent/40"
        >
          <span className="text-xs text-foreground/55">← สาขาก่อนหน้า</span>
          <span className="mt-1 block font-semibold text-brand-dark group-hover:text-accent">
            <span className="inline-flex items-center gap-1.5"><ProgramGlyph slug={previous.slug} emoji={previous.emoji} /> {previous.name}</span>
          </span>
        </Link>
        <Link
          href={`/programs/${next.slug}`}
          className="group rounded-2xl border border-border-subtle bg-surface/50 p-5 text-right transition-colors hover:border-accent/40"
        >
          <span className="text-xs text-foreground/55">สาขาถัดไป →</span>
          <span className="mt-1 block font-semibold text-brand-dark group-hover:text-accent">
            <span className="inline-flex items-center gap-1.5"><ProgramGlyph slug={next.slug} emoji={next.emoji} /> {next.name}</span>
          </span>
        </Link>
      </nav>
    </div>
  );
}
