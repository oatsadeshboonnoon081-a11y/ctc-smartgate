"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import AppIcon, { ProgramGlyph } from "@/components/AppIcon";
import { requestSleepNow } from "@/components/SleepMode";

// กดโลโก้ค้างไว้เท่านี้ (ms) เพื่อเข้า Sleep mode ทันที — ใช้ตอนสาธิตบนแท็บเล็ต
const LOGO_HOLD_MS = 3000;

/*
 * เมนูใช้งานได้แม้ JavaScript ไม่ทำงาน (เครื่องเก่ามาก):
 * - จอใหญ่: เมนูย่อยเปิดด้วย CSS ตอน hover / focus (.nav-group ใน globals.css)
 * - มือถือ: ใช้ <details>/<summary> ที่เบราว์เซอร์เปิด-ปิดเองได้
 * JavaScript ใช้แค่ปิดเมนูหลังกดลิงก์ และไฮไลต์หน้าปัจจุบัน
 */

export type NavChild = { href: string; label: string; emoji?: string };

/** ลิงก์สาขา (/programs/<slug>) ใช้ไอคอนประจำสาขา ลิงก์อื่นแปลงอีโมจิเป็นไอคอน */
function NavChildIcon({ child }: { child: NavChild }) {
  const slug = /^\/programs\/([a-z0-9-]+)$/.exec(child.href)?.[1];
  return slug ? <ProgramGlyph slug={slug} emoji={child.emoji} /> : <AppIcon emoji={child.emoji ?? ""} />;
}
type NavItem = { href: string; label: string; children?: NavChild[]; allLabel?: string };

// รายชื่อสาขาส่งมาจาก layout (server) — ไม่ import lib/college-data ตรงๆ
// เพราะจะทำให้ข้อมูลทั้งไฟล์ (รายชื่อครู จำนวนรับ ฯลฯ) ถูกส่งไปเบราว์เซอร์ทุกหน้า
function buildNavItems(programLinks: NavChild[]): NavItem[] {
  return [
  { href: "/", label: "หน้าแรก" },
  {
    href: "/programs",
    label: "สาขาวิชา",
    allLabel: "ดูสาขาวิชาทั้งหมด",
    children: [{ href: "/quiz", label: "แบบทดสอบ: สาขาไหนเหมาะกับฉัน?", emoji: "🧭" }, ...programLinks],
  },
  {
    href: "/teachers",
    label: "บุคลากร",
    children: [
      { href: "/executives", label: "คณะผู้บริหาร", emoji: "🏛️" },
      { href: "/teachers", label: "ครูและบุคลากรทุกแผนก", emoji: "👩‍🏫" },
    ],
  },
  { href: "/admission", label: "การรับสมัคร" },
  {
    href: "/news",
    label: "ข่าวสาร",
    children: [
      { href: "/news", label: "ข่าวประชาสัมพันธ์", emoji: "📰" },
      { href: "/achievements", label: "ผลงานและรางวัล", emoji: "🏆" },
    ],
  },
  { href: "/contact", label: "ติดต่อเรา" },
  { href: "/voice-chat", label: "คุยด้วยเสียง" },
  ];
}

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  if (item.children?.some((child) => pathname.startsWith(child.href))) return true;
  return pathname.startsWith(item.href);
}

export default function Navbar({
  collegeName,
  collegeEnglishName,
  programLinks,
}: {
  collegeName: string;
  collegeEnglishName: string;
  programLinks: NavChild[];
}) {
  const pathname = usePathname();
  const NAV_ITEMS = buildNavItems(programLinks);
  const mobileRef = useRef<HTMLDetailsElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  // กดค้างจนเข้า Sleep mode แล้ว — ไม่ต้องพาไปหน้าแรกตอนปล่อยนิ้ว
  const heldRef = useRef(false);

  const startLogoHold = () => {
    heldRef.current = false;
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      heldRef.current = true;
      requestSleepNow();
    }, LOGO_HOLD_MS);
  };
  const cancelLogoHold = () => {
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = null;
  };

  // ปิดเมนูมือถือ และเมนูย่อยที่เปิดค้าง หลังกดลิงก์ (ถ้ามี JS)
  const closeMobile = () => {
    const root = mobileRef.current;
    if (!root) return;
    root.open = false;
    root.querySelectorAll("details").forEach((details) => {
      details.open = false;
    });
  };

  // หลังกดลิงก์ในเมนูย่อย ให้เอา focus ออก เมนูที่เปิดด้วย :focus-within จะได้ปิด
  const blurActive = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  return (
    <header className="new-year-header sticky top-0 z-40 border-b border-border-subtle bg-white/90 shadow-sm backdrop-blur-md print:hidden">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 select-none items-center gap-3 [-webkit-touch-callout:none]"
          onPointerDown={startLogoHold}
          onPointerUp={cancelLogoHold}
          onPointerLeave={cancelLogoHold}
          onPointerCancel={cancelLogoHold}
          // กดค้างบนแท็บเล็ตจะเปิดเมนูของเบราว์เซอร์ (บันทึกรูป/เปิดลิงก์) — ปิดไว้
          onContextMenu={(event) => event.preventDefault()}
          onClick={(event) => {
            if (heldRef.current) {
              event.preventDefault();
              heldRef.current = false;
            }
          }}
        >
          <Image
            src="/college-logo.png"
            alt={`ตราสัญลักษณ์ ${collegeName}`}
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 drop-shadow-sm"
            loading="eager"
            draggable={false}
          />
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-brand-dark sm:text-base">{collegeName}</span>
            <span className="block text-[11px] text-foreground/60 sm:text-xs">{collegeEnglishName}</span>
          </span>
        </Link>

        <nav aria-label="เมนูหลัก" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item);
            const linkClass = `nav-link flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors ${
              active ? "is-active" : ""
            }`;

            if (!item.children) {
              return (
                <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={linkClass}>
                  {item.label}
                </Link>
              );
            }

            return (
              <div key={item.href} className="nav-group relative">
                <Link href={item.href} className={linkClass}>
                  {item.label}
                  <span aria-hidden="true" className="nav-group__caret text-[9px]">▼</span>
                </Link>
                <div className="nav-group__panel absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2">
                  <ul
                    aria-label={`เมนูย่อย ${item.label}`}
                    className="nav-dropdown max-h-[32rem] w-72 overflow-y-auto rounded-2xl border border-border-subtle p-2 shadow-xl shadow-black/30"
                  >
                    {item.allLabel && (
                      <li>
                        <Link
                          href={item.href}
                          onClick={blurActive}
                          className="nav-dropdown__all mb-1 flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold"
                        >
                          {item.allLabel}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    )}
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          onClick={blurActive}
                          aria-current={pathname === child.href ? "page" : undefined}
                          className="nav-dropdown__item flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
                        >
                          {child.emoji && <span aria-hidden="true" className="text-base text-sky-300"><NavChildIcon child={child} /></span>}
                          <span>{child.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
          <Link
            href="/admission"
            className="apply-cta ml-2 inline-flex items-center whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-extrabold xl:text-base"
          >
            <AppIcon emoji="✨" spaced /> สมัครเรียน
          </Link>
        </nav>

        <details ref={mobileRef} className="mobile-nav lg:hidden">
          <summary
            aria-label="เมนู"
            className="mobile-nav__toggle flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-border-subtle text-brand-dark"
          >
            <svg viewBox="0 0 24 24" className="mobile-nav__icon-open h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <svg viewBox="0 0 24 24" className="mobile-nav__icon-close h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </summary>

          <nav aria-label="เมนูหลัก (มือถือ)" className="mobile-menu absolute left-0 right-0 top-full border-t border-border-subtle px-4 py-3">
            <ul>
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item);
                if (!item.children) {
                  return (
                    <li key={item.href} className="mb-1">
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        aria-current={active ? "page" : undefined}
                        className={`mobile-menu__link block rounded-lg px-3 py-2.5 text-sm font-medium ${active ? "is-active" : ""}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={item.href} className="mb-1">
                    <details className="mobile-submenu">
                      <summary
                        className={`mobile-menu__link flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${active ? "is-active" : ""}`}
                      >
                        {item.label}
                        <span aria-hidden="true" className="mobile-submenu__caret text-[10px]">▼</span>
                      </summary>
                      <ul className="ml-3 border-l border-border-subtle pl-2">
                        {item.allLabel && (
                          <li>
                            <Link href={item.href} onClick={closeMobile} className="mobile-menu__sub block rounded-lg px-3 py-2 text-sm font-semibold">
                              {item.allLabel}
                            </Link>
                          </li>
                        )}
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link href={child.href} onClick={closeMobile} className="mobile-menu__sub block rounded-lg px-3 py-2 text-sm">
                              {child.emoji && <span aria-hidden="true" className="mr-1.5 text-sky-300"><NavChildIcon child={child} /></span>}
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/admission"
                  onClick={closeMobile}
                  className="apply-cta mt-3 flex justify-center rounded-full px-3 py-3 text-base font-extrabold"
                >
                  <AppIcon emoji="✨" spaced /> สมัครเรียน
                </Link>
              </li>
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
