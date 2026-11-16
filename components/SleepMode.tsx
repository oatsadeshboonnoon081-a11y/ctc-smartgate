"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SleepSlide } from "@/app/api/sleep-slides/route";
import { isThaiSpeechActive } from "@/lib/thai-tts";

// Sleep mode (โหมดพักหน้าจอ): ไม่มีการแตะ/ขยับเมาส์/กดแป้นพิมพ์ครบ 5 นาที → ขึ้นรูปรับสมัครของแต่ละแผนกเลื่อนวนเต็มจอ
// แตะหน้าจอ ขยับเมาส์ หรือกดปุ่มใดก็ได้ เพื่อกลับมาใช้งานต่อ
// ทดสอบเร็ว ๆ ได้ด้วย ?sleep=<วินาที> เช่น ?sleep=10 (จำไว้จนปิดแท็บ)
// สั่งเข้าโหมดทันที: เปิดลิงก์ ?sleep=now หรือกดโลโก้บนแถบเมนูค้างไว้ 3 วินาที (components/Navbar.tsx)
export const SLEEP_NOW_EVENT = "ctc-sleep-now";

/** สั่งเข้า Sleep mode ทันที (เรียกจาก component อื่นได้) */
export function requestSleepNow() {
  window.dispatchEvent(new Event(SLEEP_NOW_EVENT));
}

const IDLE_MS = 5 * 60 * 1000;
const SLIDE_MS = 7000;
const CHECK_MS = 1000;
// ต้องขยับเมาส์เกินระยะนี้ (px) ถึงจะนับว่าตื่น — กันเมาส์สั่นเล็กน้อย
const WAKE_MOVE_PX = 12;
const FADE_OUT_MS = 450;

// ไม่นับ "scroll" — เบราว์เซอร์ยิงเองได้ตอนหน้าจอเปลี่ยนขนาด (เช่น กด F11) การเลื่อนจริงมี wheel/touch/คีย์บอร์ดอยู่แล้ว
// pointermove ของเมาส์นับแยก (ด้านล่าง) เฉพาะที่ขยับจริงเกิน WAKE_MOVE_PX
const ACTIVITY_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

function readIdleMs() {
  try {
    const match = window.location.search.match(/[?&]sleep=(\d+)/);
    if (match) sessionStorage.setItem("ctc-sleep-seconds", match[1]);
    const saved = Number(sessionStorage.getItem("ctc-sleep-seconds"));
    if (saved >= 5) return saved * 1000;
  } catch {
    // sessionStorage ใช้ไม่ได้ (โหมดส่วนตัว ฯลฯ) — ใช้ค่าปกติ
  }
  return IDLE_MS;
}

export default function SleepMode() {
  const pathname = usePathname();
  const disabled = pathname.startsWith("/admin");
  const [asleep, setAsleep] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [slides, setSlides] = useState<SleepSlide[]>([]);
  const lastActivityRef = useRef(0);
  const asleepRef = useRef(false);

  const fallAsleep = useCallback(() => {
    if (asleepRef.current) return;
    asleepRef.current = true;
    setLeaving(false);
    setAsleep(true);
    // โหลดรายการรูปใหม่ทุกครั้งที่เข้าโหมด — รูปที่เพิ่งวางในโฟลเดอร์จะขึ้นด้วย
    fetch("/api/sleep-slides", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: SleepSlide[]) => {
        if (Array.isArray(data) && data.length > 0) setSlides(data);
      })
      .catch(() => {
        // โหลดไม่ได้ — ใช้รายการเดิม (ถ้ามี) หรือแสดงแค่โลโก้กับนาฬิกา
      });
  }, []);

  const wake = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (!asleepRef.current) return;
    asleepRef.current = false;
    // ค่อย ๆ จางหาย และยังรับการแตะไว้ระหว่างนั้น จะได้ไม่กดโดนปุ่มที่อยู่ข้างใต้
    setLeaving(true);
    window.setTimeout(() => {
      if (!asleepRef.current) setAsleep(false);
    }, FADE_OUT_MS);
  }, []);

  // จับเวลาว่าง
  useEffect(() => {
    if (disabled) return;
    const idleMs = readIdleMs();
    lastActivityRef.current = Date.now();
    const onActivity = () => {
      if (!asleepRef.current) lastActivityRef.current = Date.now();
    };
    // เมาส์ค้างอยู่บนหน้าเว็บ (เช่น เต็มจอ F11) เซนเซอร์สั่นนิดเดียว หรือเบราว์เซอร์ยิง pointermove เอง
    // ตอนของใต้เมาส์ขยับ (สไลด์/แอนิเมชัน) — ถ้านับหมด ตัวจับเวลาจะถูกรีเซ็ตตลอดและไม่เคยหลับ
    let lastMouse: { x: number; y: number } | null = null;
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return onActivity();
      if (!lastMouse) {
        lastMouse = { x: event.clientX, y: event.clientY };
        return;
      }
      if (Math.abs(event.clientX - lastMouse.x) + Math.abs(event.clientY - lastMouse.y) > WAKE_MOVE_PX) {
        lastMouse = { x: event.clientX, y: event.clientY };
        onActivity();
      }
    };
    ACTIVITY_EVENTS.forEach((type) => window.addEventListener(type, onActivity, { capture: true, passive: true }));
    window.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
    const timer = window.setInterval(() => {
      if (asleepRef.current) return;
      // AI กำลังพูดอยู่ ถือว่ายังใช้งาน
      if (isThaiSpeechActive()) {
        lastActivityRef.current = Date.now();
        return;
      }
      if (Date.now() - lastActivityRef.current >= idleMs) fallAsleep();
    }, CHECK_MS);
    window.addEventListener(SLEEP_NOW_EVENT, fallAsleep);

    // ?sleep=now — เข้าโหมดทันที แล้วลบออกจากลิงก์ รีเฟรชหน้าจะได้ไม่หลับซ้ำ
    const url = new URL(window.location.href);
    if (url.searchParams.get("sleep") === "now") {
      url.searchParams.delete("sleep");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      fallAsleep();
    }

    return () => {
      ACTIVITY_EVENTS.forEach((type) => window.removeEventListener(type, onActivity, { capture: true }));
      window.removeEventListener("pointermove", onPointerMove, { capture: true });
      window.removeEventListener(SLEEP_NOW_EVENT, fallAsleep);
      window.clearInterval(timer);
    };
  }, [disabled, fallAsleep]);

  // เปลี่ยนไปหน้าแอดมินระหว่างหลับ — ปิดโหมด
  useEffect(() => {
    if (disabled && asleepRef.current) wake();
  }, [disabled, wake]);

  if (!asleep) return null;
  return <SleepScreen slides={slides} leaving={leaving} onWake={wake} />;
}

function SleepScreen({ slides, leaving, onWake }: { slides: SleepSlide[]; leaving: boolean; onWake: () => void }) {
  // นับจำนวนครั้งที่เลื่อน (ไม่วนกลับ 0) — ใช้เป็น key ให้แอนิเมชันเล่นใหม่ทุกครั้ง
  const [step, setStep] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const count = slides.length;
  const index = count > 0 ? step % count : 0;
  const previous = step > 0 && count > 1 ? (step - 1) % count : null;

  // เลื่อนรูปไปเรื่อย ๆ
  useEffect(() => {
    if (count < 2) return;
    const timer = window.setInterval(() => setStep((current) => current + 1), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [count]);

  // นาฬิกา
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // ตื่นเมื่อกดปุ่ม หรือขยับเมาส์เกินระยะที่กำหนด
  useEffect(() => {
    let origin: { x: number; y: number } | null = null;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!origin) {
        origin = { x: event.clientX, y: event.clientY };
        return;
      }
      if (Math.abs(event.clientX - origin.x) + Math.abs(event.clientY - origin.y) > WAKE_MOVE_PX) onWake();
    };
    const onKey = () => onWake();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onKey, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onKey);
    };
  }, [onWake]);

  // ซ่อนแถบเลื่อนของหน้าเว็บข้างหลังระหว่างหลับ
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, []);

  const current = count > 0 ? slides[index] : null;
  const next = count > 1 ? slides[(index + 1) % count] : null;
  const prev = previous !== null ? slides[previous] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="โหมดพักหน้าจอ แตะหน้าจอเพื่อใช้งานต่อ"
      onPointerDown={(event) => {
        event.preventDefault();
        onWake();
      }}
      onClick={(event) => event.preventDefault()}
      className={`sleep-mode fixed left-0 top-0 z-[1000] h-full w-full cursor-none select-none overflow-hidden bg-slate-950 text-white ${
        leaving ? "sleep-mode-leaving" : ""
      }`}
    >
      {prev && <SlideLayer key={`slide-${step - 1}`} slide={prev} className="sleep-slide-out" />}
      {current && <SlideLayer key={`slide-${step}`} slide={current} className={step === 0 ? "sleep-slide-first" : "sleep-slide-in"} eager />}
      {/* โหลดรูปถัดไปรอไว้ เลื่อนแล้วจะไม่กะพริบ */}
      {next && (
        <div className="hidden" aria-hidden="true">
          <Image src={next.src} alt="" width={next.width} height={next.height} sizes="100vw" loading="eager" />
        </div>
      )}

      {/* รูปเต็มจอ — นาฬิกาและป้ายบอกให้แตะเป็นป้ายเล็กโปร่งแสงลอยอยู่มุมจอ ไม่มีแถบทึบบังโปสเตอร์
          (ชื่อแผนกและโลโก้มีอยู่บนโปสเตอร์แล้ว ชื่อแผนกยังอยู่ใน alt ของรูปสำหรับโปรแกรมอ่านหน้าจอ) */}
      <div className="pointer-events-none absolute right-3 top-3 rounded-2xl bg-slate-950/45 px-3 py-1.5 text-right leading-tight backdrop-blur-sm sm:right-5 sm:top-5 sm:px-4 sm:py-2">
        <p className="text-xl font-bold tabular-nums sm:text-3xl">
          {now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
        </p>
        <p className="text-[11px] text-white/75 sm:text-xs">
          {now.toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex flex-col items-center sm:bottom-5">
        {count > 1 && (
          <div className="flex justify-center gap-1.5 rounded-full bg-slate-950/35 px-2.5 py-1.5" aria-hidden="true">
            {slides.map((slide, i) => (
              <span
                key={slide.slug}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === index ?"w-6 bg-white" : "w-1.5 bg-white/40"}`}
              />
            ))}
          </div>
        )}
        <p className="sleep-hint mt-2 inline-block rounded-full border border-white/25 bg-slate-950/45 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm sm:text-sm">
          👆 แตะหน้าจอเพื่อเริ่มใช้งาน
        </p>
      </div>
    </div>
  );
}

function SlideLayer({ slide, className, eager = false }: { slide: SleepSlide; className: string; eager?: boolean }) {
  return (
    <div className={`sleep-slide absolute left-0 top-0 h-full w-full overflow-hidden ${className}`}>
      {/* พื้นหลังเบลอจากรูปเดียวกัน เติมขอบจอเวลาสัดส่วนรูปไม่ตรงจอ */}
      <Image src={slide.src} alt="" fill sizes="100vw" loading={eager ? "eager" : "lazy"} className="sleep-slide-backdrop object-cover" />
      {/* เต็มจอ — รูปรับสมัครเป็น 16:9 เท่าจอ จึงเต็มพอดี จอสัดส่วนอื่นจะเห็นพื้นหลังเบลอที่ขอบแทนการตัดรูป */}
      <div className="absolute inset-0">
        <Image
          src={slide.src}
          alt={`เปิดรับสมัคร ${slide.department}`}
          fill
          sizes="100vw"
          loading={eager ? "eager" : "lazy"}
          className="sleep-slide-image object-contain drop-shadow-2xl"
        />
      </div>
    </div>
  );
}
