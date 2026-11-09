"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const DISMISSED_KEY = "ctc-announcement-popup-dismissed-2026";

export default function WelcomePopup() {
  const [visible, setVisible] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (window.sessionStorage.getItem(DISMISSED_KEY)) return;

    const timer = window.setTimeout(() => setVisible(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  function dismiss() {
    window.sessionStorage.setItem(DISMISSED_KEY, "true");
    setVisible(false);
  }

  useEffect(() => {
    if (!visible) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    // โฟกัสปุ่มปิดโดยไม่ให้เบราว์เซอร์เลื่อนหน้า (autoFocus เคยทำให้หน้ากระโดดไปกลางเว็บ)
    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible]);

  if (!visible) return null;

  // render ใต้ <body> โดยตรง: ถ้าอยู่ใน #site-main ซึ่งมี transform/filter ระหว่างเอฟเฟกต์เปิดหน้า
  // position: fixed จะไปยึดกับ #site-main แทนหน้าจอ ป๊อปอัปจะไปลอยกลางเว็บและดึงหน้าเลื่อนตาม
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6 print:hidden"
      onClick={dismiss}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="ประกาศจากวิทยาลัย"
        className="welcome-popup w-full max-w-6xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl sm:rounded-3xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative mx-auto aspect-[1290/720] max-h-[calc(100dvh-8rem)] w-full overflow-hidden rounded-xl bg-surface sm:rounded-2xl">
          <Image
            src="/welcome-college-introduction.jpg"
            alt="ภาพแนะนำวิทยาลัยเทคนิคชัยภูมิและคณะผู้บริหาร"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 640px) 96vw, 90vw"
            className="object-contain"
          />
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={dismiss}
          className="mt-3 w-full rounded-full bg-gradient-to-r from-brand to-brand-light px-6 py-3 text-base font-bold text-white shadow-md transition-transform hover:scale-[1.01] sm:mt-4 sm:w-auto sm:min-w-48"
        >
          ปิดประกาศและเข้าเว็บไซต์
        </button>
      </section>
    </div>,
    document.body,
  );
}
