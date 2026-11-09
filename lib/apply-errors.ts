// รหัส error ของการส่งใบสมัคร ใช้ร่วมกันระหว่าง /api/apply, หน้าใบสมัคร และฟอร์มฝั่ง client
export const APPLY_ERROR_MESSAGES = {
  missing: "กรุณากรอกข้อมูลให้ครบ อย่างน้อย ชื่อ-สกุล เลขบัตรประชาชน เบอร์โทรศัพท์ และสาขาวิชาลำดับ 1",
  closed: "สาขาที่เลือกไม่เปิดรับสมัครในระดับที่ระบุ กรุณาตรวจสอบสาขาที่เปิดรับอีกครั้ง",
  consent: "กรุณายืนยันว่าข้อมูลเป็นความจริง และยอมรับเงื่อนไขการสมัคร",
  server: "บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  invalid: "คำขอไม่ถูกต้อง",
} as const;

export type ApplyErrorCode = keyof typeof APPLY_ERROR_MESSAGES;

export function getApplyErrorMessage(code: unknown): string | undefined {
  return typeof code === "string" && Object.hasOwn(APPLY_ERROR_MESSAGES, code)
    ? APPLY_ERROR_MESSAGES[code as ApplyErrorCode]
    : undefined;
}
