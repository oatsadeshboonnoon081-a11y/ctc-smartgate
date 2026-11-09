"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { admissionRounds, type AdmissionRound } from "@/lib/admission-rounds";
import { ADMISSION_APPLY_URL } from "@/lib/links";

/*
 * นับถอยหลังรอบรับสมัคร — หน้าเว็บสร้างไว้ล่วงหน้า (static) จึงต้องคำนวณ "วันนี้" ฝั่งเบราว์เซอร์
 * ก่อน JavaScript ทำงาน / เครื่องที่รัน JS ไม่ได้: แสดงวันที่ของแต่ละรอบแทนจำนวนวันที่เหลือ
 */

const DAY = 24 * 60 * 60 * 1000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}
// ปัดเป็นนาที เพื่อให้ค่าคงที่ระหว่างการ render ในนาทีเดียวกัน (useSyncExternalStore ต้องการค่าเดิม)
const getNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerNow = () => null;

type Status = "open" | "upcoming" | "closed";

function roundStatus(round: AdmissionRound, now: number): Status {
  if (now > Date.parse(round.closes)) return "closed";
  if (round.opens && now < Date.parse(round.opens)) return "upcoming";
  return "open";
}

function daysUntil(iso: string, now: number) {
  return Math.max(0, Math.ceil((Date.parse(iso) - now) / DAY));
}

const STATUS_LABEL: Record<Status, string> = {
  open: "กำลังเปิดรับ",
  upcoming: "ยังไม่เปิด",
  closed: "ปิดรับแล้ว",
};

export function AdmissionCountdownBanner() {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);
  const current = now === null ? null : admissionRounds.find((round) => roundStatus(round, now) !== "closed");
  const status = current && now !== null ? roundStatus(current, now) : null;

  let headline: React.ReactNode;
  if (now === null) {
    headline = (
      <>
        <span className="block text-lg font-bold text-brand-dark sm:text-xl">เปิดรับสมัครรอบโควตา ปีการศึกษา 2570</span>
        <span className="mt-1 block text-sm text-foreground/70">
          {admissionRounds.map((round) => `${round.name} ${round.label}`).join(" · ")}
        </span>
      </>
    );
  } else if (!current || !status) {
    headline = (
      <>
        <span className="block text-lg font-bold text-brand-dark sm:text-xl">รอบโควตาปีการศึกษา 2570 ปิดรับแล้ว</span>
        <span className="mt-1 block text-sm text-foreground/70">ติดตามประกาศรอบทั่วไปจากวิทยาลัย</span>
      </>
    );
  } else {
    const target = status === "open" ? current.closes : (current.opens as string);
    const days = daysUntil(target, now);
    headline = (
      <span className="flex items-center gap-4">
        <span className="countdown-number flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-accent text-[#10233e] sm:h-20 sm:w-20">
          <span className="text-2xl font-extrabold leading-none tabular-nums sm:text-3xl">{days}</span>
          <span className="mt-0.5 text-[10px] font-bold">วัน</span>
        </span>
        <span>
          <span className="block text-xs font-bold tracking-wide text-accent">
            {status === "open" ? (days <= 1 ? "⏰ วันสุดท้าย!" : "🔥 เปิดรับสมัครอยู่ตอนนี้") : "📅 เร็ว ๆ นี้"}
          </span>
          <span className="mt-1 block text-lg font-bold text-brand-dark sm:text-xl">
            {status === "open" ? `${current.name} ปิดรับในอีก ${days} วัน` : `${current.name} จะเปิดในอีก ${days} วัน`}
          </span>
          <span className="block text-sm text-foreground/70">
            {current.name} · {current.label} (ตามร่างประกาศ)
          </span>
        </span>
      </span>
    );
  }

  return (
    <section
      aria-label="กำหนดการรับสมัคร"
      className="flex flex-col gap-4 rounded-2xl border border-accent/30 bg-gradient-to-r from-accent/10 via-surface/60 to-surface/30 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div aria-live="polite">{headline}</div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a
          href={ADMISSION_APPLY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="button-motion rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-[#10233e]"
        >
          📝 สมัครเรียน ↗
        </a>
        <Link href="/admission" className="button-motion rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
          ดูกำหนดการ
        </Link>
      </div>
    </section>
  );
}

export function AdmissionTimeline() {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);

  return (
    <ol className="admission-timeline grid gap-4 sm:grid-cols-3">
      {admissionRounds.map((round, index) => {
        const status = now === null ? null : roundStatus(round, now);
        const days = now !== null && status === "open" ? daysUntil(round.closes, now) : null;
        return (
          <li
            key={round.name}
            className={`relative rounded-2xl border p-5 ${
              status === "open" ? "border-accent/70 bg-accent/10" : "border-border-subtle bg-surface/50"
            } ${status === "closed" ? "opacity-60" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  status === "open" ? "bg-accent text-[#10233e]" : "bg-white/10 text-foreground/80"
                }`}
              >
                {status === "closed" ? "✓" : index + 1}
              </span>
              {status && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    status === "open" ? "bg-accent text-[#10233e]" : "bg-white/10 text-foreground/70"
                  }`}
                >
                  {STATUS_LABEL[status]}
                </span>
              )}
            </div>
            <p className="mt-3 font-bold text-brand-dark">{round.name}</p>
            <p className="mt-1 text-sm text-foreground/75">{round.label}</p>
            {days !== null && <p className="mt-2 text-sm font-semibold text-accent">เหลืออีก {days} วัน</p>}
          </li>
        );
      })}
    </ol>
  );
}
