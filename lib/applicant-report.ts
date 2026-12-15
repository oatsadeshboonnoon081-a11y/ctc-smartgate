// ยอดผู้สมัครเรียน ปีการศึกษา 2570 จากรายงาน "รายชื่อผู้สมัครเรียน" ของระบบรับสมัคร สอศ.
// เก็บเฉพาะจำนวน — ห้ามเก็บชื่อ เลขบัตรประชาชน หรือเบอร์โทรของผู้สมัครไว้ในเว็บ
// ยอดรวมและยอดรายแผนกนับผู้สมัครไม่ซ้ำภายในกลุ่ม ส่วนยอดรายสาขาอาจนับซ้ำข้ามสาขาได้
// อัปเดต: ได้รายงานใหม่ให้แก้ asOf, uniqueApplicants, byDepartment และ byProgram ของระดับนั้น
// แสดงบนหน้าแรก (components/ApplicantCount.tsx) และให้ AI ตอบเมื่อถามว่ามีคนสมัครกี่คนแล้ว (lib/college-data.ts)

export type ApplicantReport = {
  /** วันที่ของข้อมูลตามหัวรายงาน */
  asOf: string;
  /** จำนวนผู้สมัครไม่ซ้ำในระดับนี้ */
  uniqueApplicants: number;
  /** จำนวนผู้สมัครไม่ซ้ำต่อแผนก */
  byDepartment: { departmentSlug: string; count: number }[];
  /** จำนวนผู้สมัครไม่ซ้ำต่อสาขาที่เลือกอันดับ 1 */
  byProgram: { program: string; departmentSlug: string; count: number }[];
};

export const applicantReports: Record<"ปวช." | "ปวส.", ApplicantReport | null> = {
  "ปวช.": {
    asOf: "3 ธ.ค. 2569",
    uniqueApplicants: 114,
    byDepartment: [
      { departmentSlug: "accounting", count: 15 },
      { departmentSlug: "architecture", count: 1 },
      { departmentSlug: "automotive", count: 19 },
      { departmentSlug: "civil", count: 10 },
      { departmentSlug: "digital-business", count: 13 },
      { departmentSlug: "electrical-power", count: 22 },
      { departmentSlug: "electronics", count: 7 },
      { departmentSlug: "information-technology", count: 3 },
      { departmentSlug: "machinery", count: 18 },
      { departmentSlug: "marketing", count: 4 },
      { departmentSlug: "welding", count: 2 },
    ],
    byProgram: [
      { program: "เทคโนโลยีธุรกิจดิจิทัล", departmentSlug: "digital-business", count: 13 },
      { program: "เทคโนโลยีสารสนเทศ", departmentSlug: "information-technology", count: 3 },
      { program: "เมคคาทรอนิกส์และหุ่นยนต์", departmentSlug: "electronics", count: 3 },
      { program: "อิเล็กทรอนิกส์", departmentSlug: "electronics", count: 4 },
      { program: "โยธา", departmentSlug: "civil", count: 10 },
      { program: "สถาปัตยกรรม", departmentSlug: "architecture", count: 1 },
      { program: "การตลาด", departmentSlug: "marketing", count: 4 },
      { program: "การบัญชี", departmentSlug: "accounting", count: 15 },
      { program: "ช่างไฟฟ้า", departmentSlug: "electrical-power", count: 22 },
      { program: "ช่างกลโรงงาน", departmentSlug: "machinery", count: 18 },
      { program: "ช่างเชื่อมโลหะ", departmentSlug: "welding", count: 2 },
      { program: "ช่างยนต์", departmentSlug: "automotive", count: 16 },
      { program: "ตัวถังและสีรถยนต์", departmentSlug: "automotive", count: 1 },
      { program: "ยานยนต์ไฟฟ้า", departmentSlug: "automotive", count: 2 },
    ],
  },
  "ปวส.": {
    asOf: "3 ธ.ค. 2569",
    uniqueApplicants: 239,
    byDepartment: [
      { departmentSlug: "accounting", count: 18 },
      { departmentSlug: "architecture", count: 3 },
      { departmentSlug: "automotive", count: 33 },
      { departmentSlug: "civil", count: 16 },
      { departmentSlug: "digital-business", count: 27 },
      { departmentSlug: "electrical-power", count: 67 },
      { departmentSlug: "electronics", count: 8 },
      { departmentSlug: "information-technology", count: 9 },
      { departmentSlug: "machinery", count: 47 },
      { departmentSlug: "marketing", count: 11 },
      { departmentSlug: "welding", count: 1 },
    ],
    byProgram: [
      { program: "เทคโนโลยีธุรกิจดิจิทัล", departmentSlug: "digital-business", count: 27 },
      { program: "เทคโนโลยีสารสนเทศ", departmentSlug: "information-technology", count: 6 },
      { program: "คอมพิวเตอร์เกมและแอนิเมชัน", departmentSlug: "information-technology", count: 3 },
      { program: "เทคโนโลยีอิเล็กทรอนิกส์", departmentSlug: "electronics", count: 7 },
      { program: "เมคคาทรอนิกส์และหุ่นยนต์", departmentSlug: "electronics", count: 1 },
      { program: "เทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์", departmentSlug: "automotive", count: 3 },
      { program: "เทคนิคเครื่องกล", departmentSlug: "automotive", count: 28 },
      { program: "เทคนิคโลหะ", departmentSlug: "welding", count: 1 },
      { program: "เทคนิคการผลิต", departmentSlug: "machinery", count: 47 },
      { program: "เทคนิคพลังงาน", departmentSlug: "electrical-power", count: 3 },
      { program: "เทคนิคยานยนต์ไฟฟ้า", departmentSlug: "automotive", count: 2 },
      { program: "เทคนิคสถาปัตยกรรม", departmentSlug: "architecture", count: 3 },
      { program: "โยธา", departmentSlug: "civil", count: 16 },
      { program: "ไฟฟ้า", departmentSlug: "electrical-power", count: 64 },
      { program: "การตลาด", departmentSlug: "marketing", count: 11 },
      { program: "การบัญชี", departmentSlug: "accounting", count: 18 },
    ],
  },
};

export function reportTotal(report: ApplicantReport | null): number | null {
  return report?.uniqueApplicants ?? null;
}

export function reportTotalsByDepartment(): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const report of Object.values(applicantReports)) {
    for (const row of report?.byDepartment ?? []) {
      totals[row.departmentSlug] = (totals[row.departmentSlug] ?? 0) + row.count;
    }
  }
  return totals;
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
  return `ยอดผู้สมัครเรียนปีการศึกษา 2570 ตามรายงานจากระบบรับสมัคร สอศ. (ไม่ใช่จำนวนที่นั่งคงเหลือ) ยอดรวมของแต่ละระดับนับผู้สมัครไม่ซ้ำ ส่วนยอดรายสาขานับผู้สมัครที่เลือกสาขานั้นเป็นอันดับ 1 ผู้สมัครที่สมัครหลายสาขาอาจถูกนับในยอดรายสาขามากกว่าหนึ่งสาขา:\n${lines.join("\n")}`;
}
