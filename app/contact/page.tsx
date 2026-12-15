import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { college } from "@/lib/college-data";
import AppIcon from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `ติดต่อเรา | ${college.name}`,
};

type ContactItem = { emoji: string; label: string; value: string; href?: string };

const MAIN_CONTACTS: ContactItem[] = [
  { emoji: "📞", label: "โทรศัพท์", value: college.phone, href: `tel:${college.phone.replaceAll("-", "")}` },
  { emoji: "✉️", label: "อีเมล", value: college.email, href: `mailto:${college.email}` },
  { emoji: "📠", label: "โทรสาร", value: college.fax },
];

const SOCIAL_CONTACTS: ContactItem[] = [
  { emoji: "📘", label: "Facebook", value: college.facebook, href: college.facebookUrl },
  { emoji: "💬", label: "LINE OA", value: college.lineOA, href: college.lineUrl },
  { emoji: "▶️", label: "YouTube", value: college.youtube, href: college.youtubeUrl },
  { emoji: "🎵", label: "TikTok", value: college.tiktok, href: college.tiktokUrl },
  { emoji: "🌐", label: "เว็บไซต์ทางการ", value: college.officialWebsite, href: college.officialWebsite },
];

// ภาษาไทยไม่มีช่องว่างระหว่างคำ เบราว์เซอร์เคยตัด "เฟ|ซบุ๊ก" — แยกข้อความในวงเล็บเป็นก้อน ให้ขึ้นบรรทัดใหม่ทั้งก้อน
function splitParen(value: string) {
  const i = value.indexOf(" (");
  if (i < 0) return value;
  return (
    <>
      {value.slice(0, i)} <span className="inline-block">{value.slice(i + 1)}</span>
    </>
  );
}

function ContactValue({ item }: { item: ContactItem }) {
  if (!item.href) return <span className="break-words text-foreground/85">{splitParen(item.value)}</span>;
  const external = item.href.startsWith("http");
  return (
    <a
      href={item.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="break-words font-semibold text-sky-300 hover:underline"
    >
      {splitParen(item.value)}
    </a>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="ยินดีให้บริการ"
        title="ติดต่อเรา"
        description={`สอบถามข้อมูลเพิ่มเติมเกี่ยวกับ ${college.name} ผ่านช่องทางด้านล่าง หรือถามผู้ช่วย AI ที่ไอคอนแชทมุมขวาล่าง`}
      />

      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {MAIN_CONTACTS.map((item) => (
          <li key={item.label} className="rounded-2xl border border-border-subtle bg-white p-6 text-center shadow-sm">
            <span aria-hidden="true" className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-2xl">
              <AppIcon emoji={item.emoji} />
            </span>
            <p className="mt-3 text-xs font-semibold text-foreground/60">{item.label}</p>
            <p className="mt-1 text-base">
              <ContactValue item={item} />
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="address-heading" className="flex flex-col rounded-2xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
          <h2 id="address-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="📍" spaced /> ที่ตั้งวิทยาลัย</h2>
          <p className="mt-3 leading-7 text-foreground/80">{college.address}</p>
          <p className="mt-4 text-sm font-semibold text-foreground/60"><AppIcon emoji="🕒" spaced /> เวลาทำการ</p>
          <p className="mt-1 text-sm text-foreground/80">{college.officeHours}</p>
          <a
            href={college.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button-motion mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-light"
          >
            <AppIcon emoji="🗺️" spaced /> เปิดแผนที่ Google Maps ↗
          </a>
        </section>

        <section aria-labelledby="social-heading" className="rounded-2xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
          <h2 id="social-heading" className="text-lg font-bold text-brand-dark"><AppIcon emoji="🌐" spaced /> ช่องทางออนไลน์</h2>
          <dl className="mt-4 divide-y divide-border-subtle">
            {SOCIAL_CONTACTS.map((item) => (
              <div key={item.label} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:gap-4">
                <dt className="flex w-36 shrink-0 items-center gap-2 font-semibold text-brand-dark">
                  <AppIcon emoji={item.emoji} />
                  {item.label}
                </dt>
                <dd>
                  <ContactValue item={item} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
