import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { college, news } from "@/lib/college-data";

export const metadata: Metadata = {
  title: `ข่าวประชาสัมพันธ์ | ${college.name}`,
};

const THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

// วันที่ในข้อมูลเป็นปี พ.ศ. รูปแบบ YYYY-MM-DD
function formatThaiDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return { day: String(day), monthYear: `${THAI_MONTHS[month - 1]} ${year}`, full: `${day} ${THAI_MONTHS[month - 1]} ${year}` };
}

export default function NewsPage() {
  const sorted = [...news].sort((a, b) => b.date.localeCompare(a.date));
  const [latest, ...rest] = sorted;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="ข่าวสารและกิจกรรม"
        title="ข่าวประชาสัมพันธ์"
        description={`ติดตามข่าวสาร กิจกรรม และความสำเร็จล่าสุดของ ${college.name}`}
      />

      {latest && <NewsCard item={latest} featured />}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {rest.map((item) => (
          <NewsCard key={item.slug} item={item} />
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-foreground/60">
        ดูข่าวทั้งหมดได้ที่{" "}
        <a href={`${college.officialWebsite}/news`} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-300 hover:underline">
          เว็บไซต์ทางการของวิทยาลัย ↗
        </a>
      </p>
    </div>
  );
}

function NewsCard({ item, featured = false }: { item: (typeof news)[number]; featured?: boolean }) {
  const date = formatThaiDate(item.date);
  return (
    <article
      className={`flex gap-5 rounded-2xl border border-border-subtle bg-white p-6 shadow-sm ${featured ? "mt-10 sm:p-8" : ""}`}
    >
      {typeof date === "object" && (
        <time
          dateTime={item.date}
          className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/25"
        >
          <span className="text-2xl font-extrabold leading-none">{date.day}</span>
          <span className="mt-1 text-[10px] font-semibold">{date.monthYear}</span>
        </time>
      )}
      <div className="min-w-0">
        {featured && (
          <p className="mb-2 inline-flex rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-[#10233e]">ล่าสุด</p>
        )}
        <h2 className={`font-bold leading-snug text-brand-dark ${featured ? "text-xl sm:text-2xl" : "text-base sm:text-lg"}`}>
          {item.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/75">{item.excerpt}</p>
      </div>
    </article>
  );
}
