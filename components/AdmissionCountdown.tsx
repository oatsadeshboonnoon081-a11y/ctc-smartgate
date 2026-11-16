"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { admissionRounds, type AdmissionRound } from "@/lib/admission-rounds";
import ApplyButton from "@/components/ApplyButton";
import { IconText } from "@/components/AppIcon";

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

// นับเต็มวันแบบเดียวกับตัวนับถอยหลังบนหน้าแรก (เดิมปัดขึ้น: หน้าแรกขึ้น 14 วัน หน้ารับสมัครขึ้น 15 วัน)
function daysUntil(iso: string, now: number) {
  return Math.max(0, Math.floor((Date.parse(iso) - now) / DAY));
}

const STATUS_LABEL: Record<Status, string> = {
  open: "กำลังเปิดรับ",
  upcoming: "ยังไม่เปิด",
  closed: "ปิดรับแล้ว",
};

// นาฬิกานับถอยหลังเดินทุกวินาที (ใช้เฉพาะกล่องใหญ่หน้าแรก)
function subscribeSeconds(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}
const getNowSeconds = () => Math.floor(Date.now() / 1000) * 1000;

function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

function TimeBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="countdown-box flex min-w-0 flex-1 flex-col items-center rounded-2xl px-1 py-3 sm:px-3 sm:py-4">
      <span className="text-3xl font-extrabold leading-none tabular-nums text-[#10233e] sm:text-5xl lg:text-6xl">{value}</span>
      <span className="mt-1.5 text-[11px] font-bold text-[#10233e]/75 sm:text-sm">{label}</span>
    </div>
  );
}

export function AdmissionCountdownBanner() {
  const now = useSyncExternalStore(subscribeSeconds, getNowSeconds, getServerNow);
  const current = now === null ? null : admissionRounds.find((round) => roundStatus(round, now) !== "closed");
  const status = current && now !== null ? roundStatus(current, now) : null;
  const target = current && status ? (status === "open" ? current.closes : (current.opens as string)) : null;
  const left = target && now !== null ? splitDuration(Date.parse(target) - now) : null;
  const lastDay = status === "open" && left !== null && left.days === 0;

  let eyebrow: string;
  let title: string;
  // ชื่อรอบที่เน้นด้วยสีทองหน้าหัวข้อ (เฉพาะตอนมีรอบที่เปิด/กำลังจะเปิด)
  let titleLead: string | null = null;
  // คำอธิบายตัวเล็กเหนือตัวเลขนับถอยหลัง
  let timerLabel: string | null = null;
  if (now === null) {
    eyebrow = "📅 กำหนดการรับสมัคร";
    title = "เปิดรับสมัครนักเรียน นักศึกษาใหม่ ปีการศึกษา 2570";
  } else if (!current || !status) {
    eyebrow = "📅 กำหนดการรับสมัคร";
    title = "การรับสมัครปีการศึกษา 2570 ปิดรับแล้ว";
  } else if (status === "open") {
    eyebrow = lastDay ? "⏰ วันสุดท้ายแล้ว! รีบสมัครเลย" : "🔥 รับสมัครนักเรียน นักศึกษาใหม่ ปีการศึกษา 2570";
    titleLead = current.bannerName;
    title = "เปิดรับสมัครอยู่ตอนนี้";
    timerLabel = "ปิดรับสมัครใน";
  } else {
    eyebrow = "📅 เร็ว ๆ นี้";
    titleLead = current.bannerName;
    title = "จะเปิดรับสมัครใน";
  }

  return (
    <section aria-labelledby="countdown-title" className="countdown-hero relative overflow-hidden rounded-3xl border-2 border-accent/70 p-5 sm:p-8 lg:p-10">
      <div className="relative grid items-center gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
        <div>
          <p className="text-sm font-extrabold tracking-wide text-accent sm:text-base"><IconText text={eyebrow} /></p>
          <h2 id="countdown-title" className="mt-1 text-2xl font-extrabold leading-snug text-brand-dark [text-wrap:balance] sm:text-3xl lg:text-4xl">
            {/* ภาษาไทยไม่มีช่องว่างระหว่างคำ — ห่อเป็นก้อน ให้ขึ้นบรรทัดใหม่ได้แค่ระหว่างชื่อรอบกับข้อความ (เคยตัดเป็น "เปิด | รับสมัคร") */}
            {titleLead && <span className="inline-block text-accent">{titleLead}</span>}
            {titleLead && " "}
            <span className={titleLead ? "inline-block" : undefined}>{title}</span>
          </h2>

          {left && timerLabel && (
            <p className="mt-4 text-sm font-semibold text-foreground/70">{timerLabel}</p>
          )}
          {left ? (
            <div role="timer" aria-live="off" aria-label={timerLabel ?? undefined} className={`${timerLabel ? "mt-2" : "mt-5"} flex items-stretch gap-1.5 sm:gap-3`}>
              <TimeBox value={String(left.days)} label="วัน" />
              <span aria-hidden="true" className="self-center text-2xl font-extrabold text-accent sm:text-4xl">:</span>
              <TimeBox value={pad(left.hours)} label="ชั่วโมง" />
              <span aria-hidden="true" className="self-center text-2xl font-extrabold text-accent sm:text-4xl">:</span>
              <TimeBox value={pad(left.minutes)} label="นาที" />
              <span aria-hidden="true" className="self-center text-2xl font-extrabold text-accent sm:text-4xl">:</span>
              <TimeBox value={pad(left.seconds)} label="วินาที" />
            </div>
          ) : (
            <p className="mt-4 text-base leading-7 text-foreground/80">
              {admissionRounds.map((round) => `${round.name} ${round.label}`).join(" · ")}
            </p>
          )}

          {current && (
            <p className="mt-4 text-sm text-foreground/70">
              {current.bannerName} · {current.label} (ตามร่างประกาศ)
            </p>
          )}
        </div>

        <div className="flex flex-col items-stretch gap-3 sm:items-center lg:items-stretch">
          <ApplyButton size="lg" label="สมัครเรียนเลย" className="w-full sm:w-auto lg:w-full" />
          <Link
            href="/admission"
            className="button-motion rounded-full border border-white/25 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-white/10"
          >
            ดูกำหนดการและเอกสารที่ต้องใช้ →
          </Link>
        </div>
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
            {days !== null && (
              <p className="mt-2 text-sm font-semibold text-accent">{days === 0 ? "วันสุดท้าย รีบสมัครเลย!" : `เหลืออีก ${days} วัน`}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
