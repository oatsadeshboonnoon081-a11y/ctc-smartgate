import Image from "next/image";
import Link from "next/link";
import LiteModeToggle from "@/components/LiteModeToggle";
import { college } from "@/lib/college-data";
import AppIcon, { IconText } from "@/components/AppIcon";

const FOOTER_LINKS = [
  { href: "/programs", label: "สาขาวิชาที่เปิดสอน" },
  { href: "/admission", label: "การรับสมัคร" },
  { href: "/teachers", label: "ครูและบุคลากร" },
  { href: "/executives", label: "คณะผู้บริหาร" },
  { href: "/news", label: "ข่าวประชาสัมพันธ์" },
  { href: "/achievements", label: "ผลงานและรางวัล" },
  { href: "/quiz", label: "แบบทดสอบหาสาขา" },
  { href: "/contact", label: "ติดต่อเรา" },
  { href: "/voice-chat", label: "คุยด้วยเสียง" },
  { href: "/admin", label: "🔒 สำหรับเจ้าหน้าที่" },
];

export default function Footer() {
  return (
    <footer className="new-year-footer mt-16 border-t border-border-subtle bg-brand-dark text-white print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/college-logo.png"
              alt={`ตราสัญลักษณ์ ${college.name}`}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0"
            />
            <p className="text-lg font-semibold">{college.name}</p>
          </div>
          <p className="mt-1 text-sm text-white/70">{college.englishName}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/80"><AppIcon emoji="📍" /> {college.address}</p>
          <LiteModeToggle />
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/60">
            <AppIcon emoji="🔗" spaced /> ลิงก์ด่วน
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/80 hover:text-accent">
                  <IconText text={link.label} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/60">
            <AppIcon emoji="📞" spaced /> ติดต่อวิทยาลัย
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>
              <AppIcon emoji="📞" />{" "}
              <a href={`tel:${college.phone.replaceAll("-", "")}`} className="hover:text-accent">
                {college.phone}
              </a>
            </li>
            <li>
              <AppIcon emoji="✉️" />{" "}
              <a href={`mailto:${college.email}`} className="hover:text-accent">
                {college.email}
              </a>
            </li>
            <li>
              <AppIcon emoji="📘" />{" "}
              <a href={college.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                {college.facebook}
              </a>
            </li>
            <li>
              <AppIcon emoji="💬" spaced />{" "}
              <a href={college.lineUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                Line OA: {college.lineOA}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60 sm:px-6">
        © {new Date().getFullYear()} {college.name}
      </div>
    </footer>
  );
}
