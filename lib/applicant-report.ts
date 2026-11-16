// ยอดผู้สมัครเรียน ปีการศึกษา 2570 จากรายงาน "รายชื่อผู้สมัครเรียน" ของระบบรับสมัคร สอศ. (ผู้ดูแลส่งมาเป็น PDF)
// เก็บเฉพาะจำนวนรายสาขา — ห้ามเก็บชื่อ เลขบัตรประชาชน หรือเบอร์โทรของผู้สมัครไว้ในเว็บ
// อัปเดต: ได้รายงานใหม่ให้แก้ asOf และ byProgram ของระดับนั้น (ยอดรวมคำนวณเอง) ระดับที่ยังไม่มีรายงานให้เป็น null
// แสดงบนหน้าแรก (components/ApplicantCount.tsx) และให้ AI ตอบเมื่อถามว่ามีคนสมัครกี่คนแล้ว (lib/college-data.ts)

export type ApplicantReport = {
  /** วันที่ของข้อมูลตามหัวรายงาน */
  asOf: string;
  /** ชื่อสาขาและประเภทตามรายงาน เช่น "ไฟฟ้า (ทวิภาคี รับผู้จบ ปวช.)" */
  byProgram: { program: string; count: number }[];
};

export const applicantReports: Record<"ปวช." | "ปวส.", ApplicantReport | null> = {
  // รายงานลงวันที่ 13 พ.ย. 2569 (ชื่อไฟล์ระบุ 17.25 น. ส่วนหัวรายงานเขียน 05:24)
  "ปวช.": {
    asOf: "13 พ.ย. 2569",
    byProgram: [{ program: "การบัญชี (ปกติ รับผู้จบ ม.3)", count: 1 }],
  },
  // รายงานลงวันที่ 13 พ.ย. 2569 (ชื่อไฟล์ระบุ 17.25 น. ส่วนหัวรายงานเขียน 05:24)
  "ปวส.": {
    asOf: "13 พ.ย. 2569",
    byProgram: [
      { program: "เทคนิคการผลิต (ทวิภาคี รับผู้จบ ปวช.)", count: 20 },
      { program: "ไฟฟ้า (ทวิภาคี รับผู้จบ ปวช.)", count: 7 },
      { program: "คอมพิวเตอร์เกมและแอนิเมชัน (ปกติ รับผู้จบ ปวช.)", count: 1 },
      { program: "เทคนิคเครื่องกล (ปกติ รับผู้จบ ม.6)", count: 1 },
      { program: "เทคนิคยานยนต์ไฟฟ้า (ปกติ รับผู้จบ ม.6)", count: 1 },
    ],
  },
};

export function reportTotal(report: ApplicantReport | null): number | null {
  return report ? report.byProgram.reduce((sum, row) => sum + row.count, 0) : null;
}

/** สรุปเป็นข้อความสำหรับ AI */
export function describeApplicantReports(): string {
  const lines = (Object.entries(applicantReports) as [string, ApplicantReport | null][]).map(([level, report]) =>
    report
      ? `- ${level}: ${reportTotal(report)} คน (ข้อมูล ณ ${report.asOf}) แยกตามสาขา: ${report.byProgram
          .map((row) => `${row.program} ${row.count} คน`)
          .join(", ")}`
      : `- ${level}: ยังไม่มีข้อมูลยอดผู้สมัคร`,
  );
  return `ยอดผู้สมัครเรียนปีการศึกษา 2570 ตามรายงานจากระบบรับสมัคร สอศ. (เป็นยอดผู้สมัคร ไม่ใช่จำนวนที่นั่งคงเหลือ):\n${lines.join("\n")}`;
}
