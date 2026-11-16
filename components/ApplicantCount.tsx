import Link from "next/link";
import { GraduationCap, School, Users } from "lucide-react";
import { applicantReports, reportTotal } from "@/lib/applicant-report";

// ยอดผู้สมัครเรียนบนหน้าแรก — ตัวเลขจากรายงานระบบรับสมัคร สอศ. ที่ผู้ดูแลส่งมา (lib/applicant-report.ts)
// ระดับที่ยังไม่มีรายงานแสดง "–" และคำว่า "รออัปเดตข้อมูล"

const LEVELS = [
  { key: "ปวช.", icon: School, title: "ระดับ ปวช.", description: "ประกาศนียบัตรวิชาชีพ", bar: "bg-sky-300" },
  { key: "ปวส.", icon: GraduationCap, title: "ระดับ ปวส.", description: "ประกาศนียบัตรวิชาชีพชั้นสูง", bar: "bg-emerald-300" },
] as const;

const format = (value: number | null) => (value === null ? "–" : value.toLocaleString("th-TH"));

export default function ApplicantCount() {
  const levels = LEVELS.map((level) => {
    const report = applicantReports[level.key];
    return { ...level, report, value: reportTotal(report) };
  });
  const reported = levels.filter((level) => level.value !== null);
  const total = reported.length ? reported.reduce((sum, level) => sum + (level.value ?? 0), 0) : null;
  const partial = reported.length > 0 && reported.length < levels.length;
  // วันที่ของข้อมูล — ถ้าทุกระดับวันเดียวกันแสดงครั้งเดียว
  const dates = [...new Set(reported.map((level) => level.report?.asOf))];
  const asOfText = dates.length === 1 ? `ข้อมูล ณ ${dates[0]}` : reported.map((level) => `${level.key} ณ ${level.report?.asOf}`).join(" · ");

  return (
    <section aria-labelledby="applicant-count-title" className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
      <div className="rounded-3xl border border-white/90 bg-white/80 p-4 shadow-sm shadow-brand-dark/5 backdrop-blur sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id="applicant-count-title" className="flex items-center gap-2.5 text-base font-bold text-brand-dark sm:text-lg">
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            ยอดผู้สมัครเรียน ปีการศึกษา 2570
          </h2>
          {reported.length > 0 && <p className="text-xs text-foreground/60">{asOfText} · จากระบบรับสมัคร สอศ.</p>}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-4">
          {/* ยอดรวม — เด่นที่สุด */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 px-2 py-4 text-center sm:py-5">
            <Users aria-hidden="true" className="h-5 w-5 text-accent sm:h-6 sm:w-6" strokeWidth={2} />
            <p className="mt-1.5 text-xs font-bold text-brand-dark sm:text-sm">ผู้สมัครทั้งหมด</p>
            <p className="mt-1 text-4xl font-extrabold leading-none tabular-nums text-accent sm:text-6xl">{format(total)}</p>
            <p className="mt-1.5 text-[11px] text-foreground/60 sm:text-xs">
              คน · {partial ? `เฉพาะ ${reported.map((level) => level.key).join(" ")} (ระดับอื่นรออัปเดต)` : "รวม ปวช. และ ปวส."}
            </p>
          </div>

          {levels.map((level) => {
            const Icon = level.icon;
            const share = level.value !== null && total ? Math.round((level.value / total) * 100) : 0;
            return (
              <div key={level.key} className="flex flex-col items-center justify-center rounded-2xl bg-surface px-2 py-4 text-center sm:py-5">
                <Icon aria-hidden="true" className="h-5 w-5 text-brand sm:h-6 sm:w-6" strokeWidth={2} />
                <p className="mt-1.5 text-xs font-bold text-brand-dark sm:text-sm">{level.title}</p>
                <p className="mt-1 text-4xl font-extrabold leading-none tabular-nums text-brand-dark sm:text-6xl">{format(level.value)}</p>
                {level.value === null ? (
                  <p className="mt-1.5 text-[11px] text-foreground/60 sm:text-xs">รออัปเดตข้อมูล</p>
                ) : (
                  <>
                    <p className="mt-1.5 hidden text-xs text-foreground/60 sm:block">คน · {level.description}</p>
                    <p className="mt-1.5 text-[11px] text-foreground/60 sm:hidden">คน</p>
                  </>
                )}
                {/* สัดส่วนจากยอดรวม */}
                <div
                  className="mt-3 h-1.5 w-full max-w-36 overflow-hidden rounded-full bg-white/10"
                  role="img"
                  aria-label={`${share}% ของผู้สมัครทั้งหมด`}
                >
                  <div className={`h-full rounded-full ${level.bar}`} style={{ width: `${share}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-center sm:justify-end">
          <Link
            href="/admission/apply"
            className="button-motion rounded-full bg-accent px-5 py-2 text-sm font-bold text-[#10233e] shadow-md shadow-accent/20"
          >
            สมัครเรียนออนไลน์ →
          </Link>
        </div>
      </div>
    </section>
  );
}
