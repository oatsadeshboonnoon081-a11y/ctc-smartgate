"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useState } from "react";
import AppIcon from "@/components/AppIcon";

// แชท AI ทั้งก้อน (~44KB) โหลดเมื่อผู้ใช้กดปุ่มครั้งแรกเท่านั้น — หน้าเว็บทั่วไปจึงเบาลง
// ชี้/โฟกัสปุ่มเพื่อเริ่มโหลดล่วงหน้า กดแล้วจะเปิดได้เร็วขึ้น
const loadChatWidget = () => import("@/components/ChatWidget");
const ChatWidget = dynamic(loadChatWidget, {
  ssr: false,
  loading: () => <ChatButton label="กำลังเปิดแชท..." icon="⏳" />,
});

function ChatButton({ label, icon, onClick, onPrefetch }: { label: string; icon: string; onClick?: () => void; onPrefetch?: () => void }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6 print:hidden">
      <button
        type="button"
        onClick={onClick}
        onPointerEnter={onPrefetch}
        onFocus={onPrefetch}
        aria-label={label}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-light text-2xl text-white shadow-xl shadow-brand/40 transition-transform hover:scale-105"
      >
        <AppIcon emoji={icon} />
      </button>
    </div>
  );
}

export default function ChatWidgetLoader() {
  const [active, setActive] = useState(false);
  const pathname = usePathname();

  // หน้าแชทเสียงมีช่องคุยของตัวเองอยู่แล้ว — ปุ่มลอยเคยบังปุ่ม "ส่ง" ของหน้านั้น
  if (pathname === "/voice-chat") return null;
  if (active) return <ChatWidget defaultOpen />;

  return (
    <ChatButton
      label="เปิดแชทบอทถามข้อมูลวิทยาลัย"
      icon="💬"
      onClick={() => setActive(true)}
      onPrefetch={() => void loadChatWidget()}
    />
  );
}
