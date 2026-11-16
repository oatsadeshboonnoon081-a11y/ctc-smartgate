import Link from "next/link";

// หน้า 404 ภาษาไทย — เดิมเป็นหน้าเริ่มต้นของ Next.js "This page could not be found."
const SUGGESTIONS = [
  { href: "/programs", label: "สาขาวิชาที่เปิดสอน" },
  { href: "/admission", label: "การรับสมัคร" },
  { href: "/news", label: "ข่าวประชาสัมพันธ์" },
  { href: "/contact", label: "ติดต่อเรา" },
];

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-6xl font-extrabold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-bold text-brand-dark sm:text-3xl">ไม่พบหน้าที่คุณต้องการ</h1>
      <p className="mt-3 text-sm leading-7 text-foreground/70">
        หน้านี้อาจถูกย้ายหรือพิมพ์ที่อยู่ผิด ลองกลับไปหน้าแรก หรือเลือกหัวข้อด้านล่าง
        <br />
        หรือถาม &quot;น้องเทคนิค&quot; ผู้ช่วย AI ที่ไอคอนแชทมุมขวาล่างได้เลย
      </p>
      <Link
        href="/"
        className="button-motion mt-6 rounded-full bg-accent px-6 py-3 text-sm font-bold text-[#10233e] shadow-md shadow-accent/20"
      >
        กลับหน้าแรก
      </Link>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="inline-block rounded-full border border-border-subtle px-4 py-2 text-sm text-foreground/80 hover:border-accent/50 hover:text-accent"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
