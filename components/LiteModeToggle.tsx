"use client";

import { useSyncExternalStore } from "react";
import AppIcon from "@/components/AppIcon";

// ปุ่มสลับโหมด Lite (ปิดเอฟเฟกต์) สำหรับเครื่องเก่า — สคริปต์ใน layout เลือกค่าเริ่มต้นให้แล้ว
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getLite = () => document.documentElement.classList.contains("lite");

export default function LiteModeToggle() {
  // ฝั่ง server ไม่รู้ค่า จึงยังไม่แสดงปุ่มจนกว่าจะอยู่บนเบราว์เซอร์
  const lite = useSyncExternalStore<boolean | null>(subscribe, getLite, () => null);

  if (lite === null) return null;

  const toggle = () => {
    const next = !lite;
    try {
      localStorage.setItem("ctc-lite", next ? "1" : "0");
    } catch {
      // บางเบราว์เซอร์ปิด localStorage — ยังสลับได้ในหน้านี้
    }
    document.documentElement.classList.toggle("lite", next);
    listeners.forEach((listener) => listener());
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={lite}
      className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/80 hover:border-accent/50 hover:text-accent"
    >
      <AppIcon emoji={lite ? "🐢" : "✨"} />
      {lite ? "โหมดประหยัด (เครื่องเก่า): เปิดอยู่" : "เปิดโหมดประหยัดสำหรับเครื่องเก่า"}
    </button>
  );
}
