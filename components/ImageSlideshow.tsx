"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Slide = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** คลิกสไลด์กลางแล้วไปหน้านี้ (เช่น หน้าสาขา) */
  href?: string;
};

const AUTO_ADVANCE_MS = 5000;
// ขนาดย่อของสไลด์ข้าง และส่วนของสไลด์ข้างที่ซ่อนอยู่หลังสไลด์กลาง (0–1) — ปรับตรงนี้ถ้าอยากให้โผล่มากหรือน้อยลง
const SIDE_SCALE = 0.82;
const SIDE_TUCK = 0.3;

/** วนซ้ำสไลด์ให้มีอย่างน้อย 4 ใบ ทั้งซ้ายและขวาจะมีรูปโผล่เสมอ (แม้มีแค่ 2 รูป) และวนต่อเนื่องไม่สะดุด */
function buildTrack(slides: Slide[]) {
  if (slides.length <= 1) return slides.map((slide, i) => ({ slide, real: i, key: `${i}` }));
  const track: { slide: Slide; real: number; key: string }[] = [];
  for (let copy = 0; track.length < 4; copy++) {
    slides.forEach((slide, i) => track.push({ slide, real: i, key: `${copy}-${i}` }));
  }
  return track;
}

export default function ImageSlideshow({ slides }: { slides: Slide[] }) {
  const track = useMemo(() => buildTrack(slides), [slides]);
  const count = track.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // ปัดซ้าย/ขวาบนมือถือ (บนมือถือซ่อนปุ่มลูกศร)
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const goTo = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  /** ไปที่รูปจริงลำดับ real — เลือกสำเนาที่อยู่ใกล้ที่สุด สไลด์จะได้เลื่อนสั้นที่สุด */
  const goToReal = useCallback(
    (real: number) => {
      let best = index;
      let bestDistance = Infinity;
      track.forEach((item, i) => {
        if (item.real !== real) return;
        const raw = Math.abs(i - index);
        const distance = Math.min(raw, count - raw);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      setIndex(best);
    },
    [count, index, track],
  );

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    timerRef.current = setInterval(() => goTo(index + 1), AUTO_ADVANCE_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [goTo, index, paused, slides.length]);

  if (slides.length === 0) return null;
  const current = track[index];
  const currentAspect = current.slide.width / current.slide.height;

  return (
    <div
      role="region"
      aria-label="ข่าวประชาสัมพันธ์"
      aria-roledescription="carousel"
      className={`promo-slideshow relative w-full overflow-hidden bg-surface py-3 sm:py-5${paused ? " promo-slideshow-paused" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        touchRef.current = { x: touch.clientX, y: touch.clientY };
        setPaused(true);
      }}
      onTouchEnd={(event) => {
        const start = touchRef.current;
        touchRef.current = null;
        setPaused(false);
        if (!start) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.x;
        // ปัดแนวนอนอย่างน้อย 40px และมากกว่าแนวตั้ง (ไม่ไปขวางการเลื่อนหน้าขึ้นลง)
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(touch.clientY - start.y)) goTo(index + (dx < 0 ? 1 : -1));
      }}
    >
      {/* พื้นหลังเบลอจากรูปปัจจุบัน — เผื่อจอกว้างมากจนสไลด์ข้างปิดไม่ถึงขอบ */}
      <Image
        key={current.slide.src}
        src={current.slide.src}
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        className="scale-110 object-cover opacity-50 blur-2xl saturate-125"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-blue-950/40 via-transparent to-blue-950/40" />

      {/* เวที: ทุกสไลด์สูงเท่ากัน (--h) กว้างตามสัดส่วนรูปจริง ไม่ครอปรูป สไลด์ข้างเลื่อนออกไปซ้าย/ขวาและซ้อนอยู่ด้านหลัง
          --h คำนวณให้รูปกว้างสุด (5:2) กว้างไม่เกิน 86% ของจอ และไม่เกิน 1050px */}
      <div className="relative h-(--h) w-full [--h:min(34.4vw,420px)]">
        {track.map((item, i) => {
          // ตำแหน่งเทียบกับสไลด์ปัจจุบัน: 0 = กลาง, -1 = ซ้าย, 1 = ขวา, อื่น ๆ = ซ่อนอยู่หลังสไลด์กลาง
          let offset = (((i - index) % count) + count) % count;
          if (offset > count / 2) offset -= count;
          const isActive = offset === 0;
          const isSide = Math.abs(offset) === 1;
          const aspect = item.slide.width / item.slide.height;
          // ระยะจากกึ่งกลางจอถึงกึ่งกลางสไลด์ข้าง (หน่วยเป็นเท่าของ --h): ครึ่งสไลด์กลาง + ครึ่งสไลด์ข้าง − ส่วนที่ซ่อน
          const sideShift = currentAspect / 2 + aspect * SIDE_SCALE * (0.5 - SIDE_TUCK);
          const transform = isActive
            ? "translateX(-50%) scale(1)"
            : isSide
              ? `translateX(calc(-50% + var(--h) * ${(offset * sideShift).toFixed(4)})) scale(${SIDE_SCALE})`
              : `translateX(calc(-50% + var(--h) * ${(Math.sign(offset) * currentAspect * 0.25).toFixed(4)})) scale(0.7)`;

          return (
            <div
              key={item.key}
              role="group"
              aria-roledescription="สไลด์"
              aria-label={`${item.real + 1} จาก ${slides.length}`}
              aria-hidden={!isActive}
              onClick={isSide ? () => goTo(index + offset) : undefined}
              style={{ transform, aspectRatio: `${item.slide.width} / ${item.slide.height}`, zIndex: isActive ? 10 : isSide ? 5 : 0 }}
              className={`absolute left-1/2 top-0 h-full overflow-hidden rounded-xl shadow-2xl shadow-black/40 transition-[transform,opacity] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform sm:rounded-2xl ${
                isActive || isSide ? "opacity-100" : "pointer-events-none opacity-0"
              } ${isSide ? "group cursor-pointer" : ""}`}
            >
              <Image
                src={item.slide.src}
                alt={isActive ? item.slide.alt : ""}
                fill
                // สไลด์แรกคือรูปใหญ่สุดบนจอแรก (LCP) — Next 16 เลิกใช้ priority แนะนำ fetchPriority แทน
                loading={item.real === 0 || isSide ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                sizes="(min-width: 1221px) 1050px, 86vw"
                className={`promo-slide-image object-cover${isActive ? " promo-slide-image-active" : ""}`}
              />
              {isActive && item.slide.href && (
                <Link
                  href={item.slide.href}
                  aria-label={`${item.slide.alt} — ดูรายละเอียด`}
                  className="absolute inset-0 z-10 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white"
                />
              )}
              {/* สไลด์ข้างหรี่ลงให้สไลด์กลางเด่น */}
              <div
                className={`pointer-events-none absolute inset-0 bg-blue-950 transition-opacity duration-1000 ${
                  isActive ? "opacity-0" : "opacity-55 group-hover:opacity-35"
                }`}
              />
            </div>
          );
        })}

        <div className="absolute bottom-1.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/35 px-2 py-1 backdrop-blur-sm sm:bottom-3 sm:gap-2 sm:px-2.5 sm:py-1.5">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`ไปที่ภาพที่ ${i + 1}`}
              aria-current={i === current.real ? "true" : undefined}
              onClick={() => goToReal(i)}
              className={`relative h-1.5 overflow-hidden sm:h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                i === current.real ? "w-5 bg-white/40 sm:w-10" : "w-1.5 bg-white/60 hover:bg-white/90 sm:w-2"
              }`}
            >
              {i === current.real && (
                <span
                  key={index}
                  className="promo-slide-progress absolute inset-0 origin-left rounded-full bg-white"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="ภาพก่อนหน้า"
            onClick={() => goTo(index - 1)}
            className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-3xl leading-none text-white shadow-sm backdrop-blur-sm transition-colors hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5 sm:flex sm:h-12 sm:w-12"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="ภาพถัดไป"
            onClick={() => goTo(index + 1)}
            className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-3xl leading-none text-white shadow-sm backdrop-blur-sm transition-colors hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:flex sm:h-12 sm:w-12"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}
