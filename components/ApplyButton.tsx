import { ADMISSION_APPLY_URL } from "@/lib/links";
import AppIcon from "@/components/AppIcon";

// ปุ่มสมัครเรียนแบบเด่น — สีทองไล่เฉด มีแสงเรือง + ประกายวิ่งผ่าน (ดู .apply-cta ใน globals.css)
// เปิดระบบรับสมัครของ สอศ. ในแท็บใหม่ เพื่อให้เว็บวิทยาลัยยังเปิดค้างไว้
const SIZES = {
  md: "gap-2 px-6 py-3 text-base",
  lg: "gap-3 px-8 py-4 text-lg sm:text-xl",
} as const;

export default function ApplyButton({
  label = "สมัครเรียนออนไลน์",
  size = "md",
  className = "",
}: {
  label?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <a
      href={ADMISSION_APPLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`apply-cta inline-flex items-center justify-center rounded-full font-extrabold ${SIZES[size]} ${className}`}
    >
      <span aria-hidden="true"><AppIcon emoji="📝" /></span>
      <span>{label}</span>
      <span aria-hidden="true" className="apply-cta__arrow">↗</span>
      <span className="sr-only">(เปิดระบบรับสมัครของ สอศ. ในแท็บใหม่)</span>
    </a>
  );
}
