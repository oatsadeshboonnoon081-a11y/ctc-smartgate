"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Slide = {
  src: string;
  alt: string;
};

const AUTO_ADVANCE_MS = 5000;

export default function ImageSlideshow({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState<"next" | "previous">("next");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback(
    (i: number, nextDirection: "next" | "previous") => {
      setPreviousIndex(index);
      setDirection(nextDirection);
      setIndex(((i % slides.length) + slides.length) % slides.length);
    },
    [index, slides.length],
  );

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    timerRef.current = setInterval(() => {
      goTo(index + 1, "next");
    }, AUTO_ADVANCE_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [goTo, index, paused, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="ข่าวประชาสัมพันธ์"
      aria-roledescription="carousel"
      className={`promo-slideshow relative w-full overflow-hidden bg-surface${paused ? " promo-slideshow-paused" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[min(50vw,220px)] w-full overflow-hidden bg-surface sm:h-[min(34vw,420px)]">
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            role="group"
            aria-roledescription="สไลด์"
            aria-label={`${i + 1} จาก ${slides.length}`}
            className={`absolute inset-0 z-0 transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
              i === index
                ? "z-10 translate-x-0 scale-100 opacity-100"
                : `pointer-events-none scale-[0.98] opacity-0 ${
                    i === previousIndex
                      ? direction === "next"
                        ? "-translate-x-8"
                        : "translate-x-8"
                      : direction === "next"
                        ? "translate-x-8"
                        : "-translate-x-8"
                  }`
            }`}
            aria-hidden={i !== index}
          >
            <Image
              src={slide.src}
              alt=""
              fill
              sizes="100vw"
              // พื้นหลังเบลอของสไลด์แรกคือ element ใหญ่สุดบนจอ (LCP) — ใช้ไฟล์เดียวกับรูปหลัก จึงโหลดพร้อมกัน
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              className="scale-110 object-cover opacity-60 blur-2xl saturate-125 transition-transform duration-1000"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-950/20 via-white/10 to-blue-950/20" />
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              // สไลด์แรกคือรูปใหญ่สุดบนจอแรก (LCP) — Next 16 เลิกใช้ priority แนะนำ fetchPriority แทน
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              sizes="100vw"
              className={`promo-slide-image object-contain${i === index ? " promo-slide-image-active" : ""}`}
            />
          </div>
        ))}

        <button
          type="button"
          aria-label="ภาพก่อนหน้า"
          onClick={() => goTo(index - 1, "previous")}
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-3xl leading-none text-white shadow-sm backdrop-blur-sm transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5 sm:h-12 sm:w-12"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="ภาพถัดไป"
          onClick={() => goTo(index + 1, "next")}
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-3xl leading-none text-white shadow-sm backdrop-blur-sm transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:h-12 sm:w-12"
        >
          ›
        </button>

        <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center gap-2 bg-gradient-to-t from-black/25 to-transparent px-3 pb-3 pt-6 sm:pb-4">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`ไปที่ภาพที่ ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => goTo(i, i > index ? "next" : "previous")}
              className={`relative h-2.5 overflow-hidden rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                i === index ? "w-10 bg-white/40" : "w-2.5 bg-white/60 hover:bg-white/90"
              }`}
            >
              {i === index && (
                <span
                  key={index}
                  className="promo-slide-progress absolute inset-0 origin-left rounded-full bg-white"
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
