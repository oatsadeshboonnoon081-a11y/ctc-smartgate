"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const REVEAL_SELECTORS = [
  "h1",
  "h2",
  "article",
  "form",
  "table",
  "section > ul > li",
  "section > ol > li",
  '[class*="rounded-2xl"][class*="bg-white"]',
  '[class*="rounded-3xl"][class*="bg-white"]',
].join(", ");

export default function SiteMotion() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const progress = progressRef.current;
    if (!progress) return;

    const updateProgress = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const amount =
        scrollableHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
          : 0;
      progress.style.transform = `scaleX(${amount})`;
    };

    // อัปเดตไม่เกินเฟรมละครั้ง และไม่ทำเลยในโหมด Lite (ซ่อนแถบไว้แล้ว)
    if (document.documentElement.classList.contains("lite")) return;
    let frame = 0;
    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateProgress();
      });
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [pathname]);

  // ระหว่างเลื่อนหน้า ใส่ html.is-scrolling เพื่อหยุดเอฟเฟกต์ตกแต่งชั่วคราว (หิมะ ดาว ไฟประดับ ฯลฯ)
  // ให้การ์ดจอเหลือแรงไว้เลื่อนหน้า — หยุดเลื่อน 180ms แล้วเล่นต่อ (ดู globals.css)
  // วัดแล้ว (CPU ช้าลง 4 เท่า): เลื่อนหน้าแรกได้ ~100 → ~127 fps
  useEffect(() => {
    const root = document.documentElement;
    let idleTimer = 0;
    const onScroll = () => {
      if (!root.classList.contains("is-scrolling")) root.classList.add("is-scrolling");
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => root.classList.remove("is-scrolling"), 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idleTimer);
      root.classList.remove("is-scrolling");
    };
  }, []);

  useEffect(() => {
    const main = document.querySelector<HTMLElement>("#site-main");
    if (!main || pathname.startsWith("/admin/print")) return;
    const lite = document.documentElement.classList.contains("lite");

    if (!lite) {
      main.classList.remove("site-page-enter");
      void main.offsetWidth;
      main.classList.add("site-page-enter");
    }

    const pageTransition = window.setTimeout(() => {
      main.classList.remove("site-page-enter");
    }, 500);

    const motionItems = Array.from(
      main.querySelectorAll<HTMLElement>(REVEAL_SELECTORS),
    ).filter(
      (element) =>
        !element.closest(
          ".scroll-reveal, .college-journey, [data-site-motion='off']",
        ),
    );
    // การ์ดพื้นขาวถูกแปลงเป็นธีมเข้มด้วย CSS ล้วนใน globals.css แล้ว (ใช้ได้แม้ไม่มี JavaScript)

    const cleanup = () => {
      window.clearTimeout(pageTransition);
      main.classList.remove("site-page-enter");
    };

    if (
      document.documentElement.classList.contains("lite") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return cleanup;
    }

    if (typeof IntersectionObserver === "undefined") {
      return cleanup;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove("site-motion-pending");
          entry.target.classList.add("site-motion-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    motionItems.forEach((element, index) => {
      element.classList.add("site-motion-item", "site-motion-pending");
      element.style.setProperty(
        "--site-motion-delay",
        `${(index % 5) * 55}ms`,
      );
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      cleanup();
      for (const element of motionItems) {
        element.classList.remove(
          "site-motion-item",
          "site-motion-pending",
          "site-motion-visible",
        );
        element.style.removeProperty("--site-motion-delay");
      }
    };
  }, [pathname]);

  return (
    <div
      ref={progressRef}
      className="site-scroll-progress"
      aria-hidden="true"
    />
  );
}
