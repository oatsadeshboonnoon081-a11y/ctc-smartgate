"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AppIcon from "@/components/AppIcon";

export default function VoiceChatLauncher() {
  const pathname = usePathname();
  // อยู่ในหน้าแชทเสียงแล้ว ไม่ต้องมีปุ่มลอยพาไปหน้าเดิม (และเคยบังปุ่ม "ส่ง")
  if (pathname === "/voice-chat") return null;

  return (
    <Link
      href="/voice-chat"
      aria-label="เปิดแชตด้วยเสียง"
      title="คุยด้วยเสียง"
      className="button-motion fixed right-20 bottom-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-dark to-brand text-2xl text-white shadow-xl shadow-brand/40 sm:right-22 sm:bottom-6"
    >
      <AppIcon emoji="🎙️" />
    </Link>
  );
}
