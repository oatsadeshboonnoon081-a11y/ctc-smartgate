import type { Metadata } from "next";
import Link from "next/link";
import AchievementImage from "@/components/AchievementImage";
import PageHeader from "@/components/PageHeader";
import {
  MEDAL_EMOJI,
  MEDAL_LABEL,
  achievements,
  getAchievementStats,
  groupBySkill,
  type Achievement,
} from "@/lib/achievements";
import { college, programs } from "@/lib/college-data";
import AppIcon, { ProgramGlyph } from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `ผลงานและรางวัล | ${college.name}`,
  description: `รางวัลการแข่งขันทักษะวิชาชีพของผู้เรียน${college.name} ทั้งระดับชาติ ระดับภาค และระดับสถานศึกษา`,
};

const programBySlug = new Map(programs.map((program) => [program.slug, program]));

const MEDAL_STYLE: Record<Achievement["medal"], string> = {
  gold: "bg-accent text-[#10233e]",
  silver: "bg-slate-200 text-slate-800",
  bronze: "bg-orange-300 text-orange-950",
};

export default function AchievementsPage() {
  const stats = getAchievementStats();
  const national = achievements.filter((item) => item.level === "national");
  const regional = achievements.filter((item) => item.level === "regional");
  const schoolGroups = groupBySkill(achievements.filter((item) => item.level === "school"));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="ความภาคภูมิใจของวิทยาลัย"
        title="ผลงานและรางวัล"
        description="ฝีมือของผู้เรียนที่ผ่านการฝึกฝนจริง จากเวทีระดับสถานศึกษา สู่การแข่งขันทักษะวิชาชีพระดับชาติ"
      />

      <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
        {[
          { label: "เหรียญทองระดับชาติ", value: stats.nationalGold, emoji: "🏆" },
          { label: "เหรียญทอง ระดับสถานศึกษา", value: stats.schoolGold, emoji: "🥇" },
          { label: "เหรียญเงิน ระดับสถานศึกษา", value: stats.schoolSilver, emoji: "🥈" },
          { label: "สมาชิกทีมที่ได้รับเหรียญ", value: stats.students, emoji: "👩‍🎓", suffix: "คน" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border-subtle bg-surface/60 p-4 text-center sm:p-6">
            <dt className="text-xs font-semibold text-foreground/60 sm:text-sm">
              <AppIcon emoji={stat.emoji} className="mr-1 h-[1.1em] w-[1.1em]" />
              {stat.label}
            </dt>
            <dd className="mt-1 text-3xl font-extrabold text-accent tabular-nums sm:text-4xl">
              {stat.value}
              {stat.suffix && <span className="ml-1 text-sm font-semibold text-foreground/60">{stat.suffix}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="national-heading" className="mt-14">
        <h2 id="national-heading" className="flex items-center gap-3 text-xl font-bold text-brand-dark sm:text-2xl">
          <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-accent" />
          <AppIcon emoji="🏆" spaced /> รางวัลระดับชาติ
        </h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {national.map((item) => {
            const program = item.programSlug ? programBySlug.get(item.programSlug) : undefined;
            return (
              <li key={item.id} className="overflow-hidden rounded-3xl border border-accent/40 bg-surface/50 shadow-lg shadow-accent/5">
                {item.image && (
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                    <AchievementImage src={item.image.src} alt={item.image.alt} caption={item.image.caption} />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${MEDAL_STYLE[item.medal]}`}>
                      {MEDAL_EMOJI[item.medal]} {item.award}
                    </span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-foreground/80">
                      {item.educationLevel ? `${item.educationLevel} · ` : ""}ประเภททีม · ปีการศึกษา {item.academicYear}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold leading-snug text-brand-dark">{item.skill}</h3>
                  <p className="mt-1 text-xs leading-5 text-foreground/60">{item.event}</p>
                  {item.note && <p className="mt-2 text-sm leading-6 text-foreground/75">{item.note}</p>}
                  {program && (
                    <Link href={`/programs/${program.slug}`} className="mt-2 inline-block text-sm font-semibold text-sky-300 hover:underline">
                      <span className="inline-flex items-center gap-1.5"><ProgramGlyph slug={program.slug} emoji={program.emoji} /> {program.department} →</span>
                    </Link>
                  )}
                  {item.image && <p className="mt-3 text-xs text-foreground/50"><AppIcon emoji="🔍" spaced /> คลิกที่ภาพเพื่อขยาย</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {regional.length > 0 && (
        <section aria-labelledby="regional-heading" className="mt-16">
          <h2 id="regional-heading" className="flex items-center gap-3 text-xl font-bold text-brand-dark sm:text-2xl">
            <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-amber-300" />
            <AppIcon emoji="🏅" spaced /> รางวัลระดับภาค
          </h2>
          <p className="mt-2 text-sm text-foreground/65">{regional[0].event} · ปีการศึกษา {regional[0].academicYear}</p>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {regional.map((item) => {
              const program = item.programSlug ? programBySlug.get(item.programSlug) : undefined;
              return (
                <li key={item.id} className="rounded-2xl border border-border-subtle bg-white p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${MEDAL_STYLE[item.medal]}`}>
                      {MEDAL_EMOJI[item.medal]} {item.award}
                    </span>
                    <span className="text-xs font-semibold text-foreground/70">{item.educationLevel}</span>
                  </div>
                  <h3 className="mt-3 font-bold leading-snug text-brand-dark">{item.skill}</h3>
                  {program && (
                    <Link href={`/programs/${program.slug}`} className="mt-2 inline-block text-sm font-semibold text-sky-300 hover:underline">
                      <span className="inline-flex items-center gap-1.5"><ProgramGlyph slug={program.slug} emoji={program.emoji} /> {program.department} →</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="school-heading" className="mt-16">
        <h2 id="school-heading" className="flex items-center gap-3 text-xl font-bold text-brand-dark sm:text-2xl">
          <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-sky-300" />
          <AppIcon emoji="🎖️" spaced /> การแข่งขันทักษะ ระดับสถานศึกษา ปีการศึกษา 2569
        </h2>
        <p className="mt-2 text-sm text-foreground/65">
          แผนกวิชาเทคโนโลยีสารสนเทศ · ทีมที่ได้รางวัลมีสิทธิ์เป็นตัวแทนแข่งขันในระดับที่สูงขึ้น
        </p>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {schoolGroups.map((group) => {
            const first = group.items[0];
            return (
              <article key={group.skill} className="rounded-2xl border border-border-subtle bg-white p-5 sm:p-6">
                <p className="text-xs font-semibold text-accent">
                  {first.category} · {first.educationLevel}
                </p>
                <h3 className="mt-1 font-bold leading-snug text-brand-dark">{group.skill}</h3>
                <ul className="mt-4 space-y-2">
                  {group.items.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-4 py-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-brand-dark">
                        <span aria-hidden="true" className="text-lg">{MEDAL_EMOJI[item.medal]}</span>
                        {item.award}
                      </span>
                      <span className="flex items-center gap-2 text-xs text-foreground/70">
                        {item.teamSize && <span>ทีม {item.teamSize} คน</span>}
                        {item.score !== undefined && <span>· {item.score} คะแนน</span>}
                        <span className={`rounded-full px-2 py-0.5 font-bold ${MEDAL_STYLE[item.medal]}`}>{MEDAL_LABEL[item.medal]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-xs leading-6 text-foreground/55">
          ที่มา: แบบรายงานผลการแข่งขัน แผนกวิชาเทคโนโลยีสารสนเทศ ปีการศึกษา 2569 · เว็บไซต์ไม่แสดงรายชื่อผู้เข้าแข่งขันเพื่อคุ้มครองข้อมูลส่วนบุคคลของผู้เรียน
        </p>
      </section>

      <div className="mt-14 flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-br from-brand to-brand-light p-8 text-center text-white shadow-lg sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-lg font-bold">อยากเป็นเจ้าของรางวัลต่อไป?</p>
          <p className="mt-1 text-sm text-white/85">เริ่มจากหาสาขาที่ใช่ แล้วมาฝึกฝีมือกับครูผู้เชี่ยวชาญของเรา</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/quiz" className="button-motion rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-dark shadow-md">
            <AppIcon emoji="🧭" spaced /> ทำแบบทดสอบหาสาขา
          </Link>
          <Link href="/admission" className="button-motion rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            <AppIcon emoji="📝" spaced /> สมัครเรียน
          </Link>
        </div>
      </div>
    </div>
  );
}
