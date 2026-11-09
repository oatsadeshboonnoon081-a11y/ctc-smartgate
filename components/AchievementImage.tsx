"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

type AchievementImageProps = {
  src: string;
  alt: string;
  caption: string;
};

export default function AchievementImage({
  src,
  alt,
  caption,
}: AchievementImageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`ดูภาพขนาดใหญ่: ${alt}`}
        title="คลิกเพื่อดูภาพขนาดใหญ่"
        className="group relative block h-full w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, 320px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </button>
      {isOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-label={caption}
                className="relative w-full max-w-6xl rounded-2xl bg-white p-3 shadow-2xl sm:p-5"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="ปิดภาพ"
                  className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/75 text-2xl leading-none text-white transition-colors hover:bg-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  &times;
                </button>
                <div className="relative h-[75vh] max-h-[900px] min-h-48 w-full">
                  <Image
                    src={src}
                    alt={alt}
                    fill
                    sizes="92vw"
                    className="object-contain"
                  />
                </div>
                <p className="pt-3 text-center text-sm font-medium text-foreground/70">
                  {caption}
                </p>
              </section>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
