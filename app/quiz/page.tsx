import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ProgramIcon from "@/components/ProgramIcon";
import ApplyButton from "@/components/ApplyButton";
import { college } from "@/lib/college-data";
import {
  LEVEL_QUESTION,
  QUIZ_QUESTIONS,
  isQuizComplete,
  readQuizAnswers,
  scoreQuiz,
  type QuizAnswers,
} from "@/lib/program-quiz";
import AppIcon, { IconText } from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `แบบทดสอบ: สาขาไหนเหมาะกับฉัน | ${college.name}`,
  description: "ตอบคำถาม 7 ข้อ เพื่อดูว่าสาขาวิชาไหนของวิทยาลัยเทคนิคชัยภูมิเหมาะกับความสนใจของคุณ",
};

// ฟอร์ม GET ธรรมดา — server คิดคะแนนจาก ?q1=..&level=.. จึงใช้ได้แม้เครื่องที่ไม่มี JavaScript
export default async function QuizPage({ searchParams }: PageProps<"/quiz">) {
  const params = await searchParams;
  const answers = readQuizAnswers(params);
  const submitted = Object.keys(params).length > 0;
  const complete = isQuizComplete(answers);

  if (complete) return <QuizResults answers={answers} />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="ใช้เวลาประมาณ 1 นาที"
        title="สาขาไหนเหมาะกับฉัน?"
        description="ตอบคำถาม 7 ข้อตามความรู้สึกจริง ไม่มีคำตอบถูกหรือผิด แล้วเราจะแนะนำสาขาที่ตรงกับความสนใจของคุณ"
      />

      {submitted && (
        <p role="alert" className="mt-8 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-center text-sm font-semibold text-accent">
          <AppIcon emoji="⚠️" spaced /> ยังตอบไม่ครบทุกข้อ กรุณาเลือกคำตอบในข้อที่ยังว่างอยู่
        </p>
      )}

      <form method="get" action="/quiz" className="mt-10 space-y-6">
        {QUIZ_QUESTIONS.map((question, index) => (
          <QuestionCard
            key={question.id}
            number={index + 1}
            name={question.id}
            title={question.title}
            missing={submitted && !answers[question.id]}
            selected={answers[question.id]}
            options={question.options.map((option) => ({ value: option.id, emoji: option.emoji, label: option.label }))}
          />
        ))}
        <QuestionCard
          number={QUIZ_QUESTIONS.length + 1}
          name={LEVEL_QUESTION.id}
          title={LEVEL_QUESTION.title}
          missing={submitted && !answers.level}
          selected={answers.level}
          options={LEVEL_QUESTION.options.map((option) => ({ value: option.id, emoji: option.emoji, label: option.label }))}
        />

        <div className="text-center">
          <button
            type="submit"
            className="button-motion rounded-full bg-accent px-8 py-3.5 text-base font-bold text-[#10233e] shadow-lg shadow-accent/20"
          >
            <AppIcon emoji="✨" spaced /> ดูสาขาที่เหมาะกับฉัน
          </button>
        </div>
      </form>
    </div>
  );
}

function QuestionCard({
  number,
  name,
  title,
  options,
  selected,
  missing,
}: {
  number: number;
  name: string;
  title: string;
  options: { value: string; emoji: string; label: string }[];
  selected?: string;
  missing: boolean;
}) {
  return (
    <fieldset className={`rounded-2xl border bg-surface/50 p-5 sm:p-6 ${missing ? "border-accent/70" : "border-border-subtle"}`}>
      <legend className="sr-only">{title}</legend>
      <p className="flex items-start gap-3 text-base font-bold text-brand-dark sm:text-lg">
        <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm text-[#10233e]">
          {number}
        </span>
        <span className="pt-0.5">{title}</span>
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.value} className="quiz-option block cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={selected === option.value}
              required
              className="quiz-option__input"
            />
            <span className="quiz-option__body flex items-center gap-3 rounded-xl border border-border-subtle px-4 py-3 text-sm leading-6 text-foreground/85">
              <span aria-hidden="true" className="text-2xl text-sky-300"><AppIcon emoji={option.emoji} /></span>
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function QuizResults({ answers }: { answers: QuizAnswers }) {
  const results = scoreQuiz(answers);
  const level = answers.level === "any" ? null : answers.level;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="ผลแบบทดสอบของคุณ"
        title="สาขาที่เหมาะกับคุณ"
        description={
          level
            ? `เรียงตามความเหมาะสม โดยแสดงสาขาที่เปิดรับระดับ ${level} ปีการศึกษา 2570 ก่อน`
            : "เรียงตามความเหมาะสมกับคำตอบของคุณ"
        }
      />

      <ol className="mt-10 space-y-5">
        {results.map((result, index) => (
          <li
            key={result.program.slug}
            className={`rounded-3xl border bg-surface/50 p-6 sm:p-8 ${index === 0 ? "border-accent/60 shadow-lg shadow-accent/10" : "border-border-subtle"}`}
          >
            <div className="flex flex-wrap items-start gap-4">
              <ProgramIcon
                slug={result.program.slug}
                emoji={result.program.emoji}
                size={56}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-3xl"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold tracking-wide text-accent">
                  {index === 0 ? <IconText text="🏆 เหมาะที่สุด" /> : `อันดับ ${index + 1}`}
                </p>
                <h2 className="mt-1 text-xl font-bold text-brand-dark sm:text-2xl">{result.program.name}</h2>
                <p className="mt-1 text-xs text-foreground/55">{result.program.department}</p>
              </div>
              <p className="text-right">
                <span className="block text-3xl font-extrabold text-accent tabular-nums">{result.match}%</span>
                <span className="text-xs text-foreground/55">ความเหมาะสม</span>
              </p>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <div className="h-full rounded-full bg-gradient-to-r from-accent to-sky-300" style={{ width: `${result.match}%` }} />
            </div>

            <p className="mt-4 text-sm leading-7 text-foreground/80">{result.program.description}</p>

            {result.reasons.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-foreground/60">ทำไมถึงเหมาะกับคุณ</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {[...new Set(result.reasons)].map((reason) => (
                    <li key={reason} className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
                      ✓ {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-4 text-xs text-foreground/60">
              <AppIcon emoji="💼" spaced /> อาชีพในอนาคต: {result.program.careers.join(" · ")}
            </p>

            {!result.openForLevel && (
              <p className="mt-4 rounded-xl bg-white/5 px-4 py-2 text-xs text-foreground/70">
                <AppIcon emoji="ℹ️" spaced /> สาขานี้ไม่เปิดรับระดับ {level} ในรอบโควตาปีการศึกษา 2570 (เปิดสอน: {result.program.levels.join(", ")})
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/programs/${result.program.slug}`}
                className="button-motion rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                ดูรายละเอียดสาขา →
              </Link>
              {result.openForLevel && (
                <ApplyButton label="สมัครสาขานี้" />
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-foreground/60">
          ผลนี้เป็นคำแนะนำเบื้องต้นจากความสนใจ ควรศึกษารายละเอียดสาขาและปรึกษาครูแนะแนวประกอบด้วย
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/quiz" className="button-motion rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            <AppIcon emoji="🔄" spaced /> ทำแบบทดสอบใหม่
          </Link>
          <Link href="/programs" className="button-motion rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            ดูสาขาทั้งหมด
          </Link>
        </div>
      </div>
    </div>
  );
}
