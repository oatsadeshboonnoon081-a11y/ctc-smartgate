// วันเปิด-ปิดรอบโควตา (เวลาไทย) — แยกไฟล์เล็กไว้ เพราะใช้ใน client component (นับถอยหลัง)
// ถ้าอยู่ใน college-data.ts ข้อมูลทั้งไฟล์จะถูกส่งไปเบราว์เซอร์ด้วย
// ตรงกับ admission.quotaRound.period ใน college-data.ts — รอบที่ 1 ในร่างประกาศไม่ระบุวันเริ่ม จึงไม่มี opens
// bannerName = ชื่อที่ขึ้นบนป้ายนับถอยหลังหน้าแรก ("<bannerName> เปิดอยู่ตอนนี้") — name ใช้ในข้อมูลให้ AI จึงแยกกัน
export type AdmissionRound = { name: string; bannerName: string; label: string; opens?: string; closes: string };

export const admissionRounds: AdmissionRound[] = [
  { name: "รอบโควตา 1", bannerName: "โควตารอบที่ 1", label: "ถึง 30 พ.ย. 2569", closes: "2026-11-30T23:59:59+07:00" },
  { name: "รอบโควตา 2", bannerName: "โควตารอบที่ 2", label: "1–30 ธ.ค. 2569", opens: "2026-12-01T00:00:00+07:00", closes: "2026-12-30T23:59:59+07:00" },
  { name: "รอบโควตา 3", bannerName: "โควตารอบที่ 3", label: "4–29 ม.ค. 2570", opens: "2027-01-04T00:00:00+07:00", closes: "2027-01-29T23:59:59+07:00" },
  { name: "รอบปกติ", bannerName: "รอบปกติ", label: "8 ก.พ. – 9 เม.ย. 2570", opens: "2027-02-08T00:00:00+07:00", closes: "2027-04-09T23:59:59+07:00" },
];
