import { redirect } from "next/navigation";
import { ADMISSION_APPLY_URL } from "@/lib/links";

// การสมัครเรียนใช้ระบบรับสมัครของ สอศ. — ลิงก์เก่าที่ชี้มาหน้านี้จะถูกพาไปที่ระบบนั้น
// (ฟอร์มสมัครเดิมยังอยู่ที่ components/ApplicationForm.tsx ถ้าต้องการกลับมาใช้)
export default function ApplyPage() {
  redirect(ADMISSION_APPLY_URL);
}
