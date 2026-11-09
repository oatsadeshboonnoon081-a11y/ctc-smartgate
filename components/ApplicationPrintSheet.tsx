import type { ApplicationRow } from "@/lib/db";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-3 gap-2 border-b border-border-subtle py-1.5 text-sm last:border-0 print:border-gray-300">
      <dt className="text-foreground/60 print:text-gray-600">{label}</dt>
      <dd className="col-span-2 break-words font-medium text-brand-dark print:text-black">{value || "—"}</dd>
    </div>
  );
}

export default function ApplicationPrintSheet({ application }: { application: ApplicationRow }) {
  const a = application;

  return (
    <article className="application-print-sheet rounded-2xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
      <header className="border-b-2 border-brand pb-4 text-center print:border-black">
        <p className="text-sm font-semibold text-brand print:text-black">วิทยาลัยเทคนิคชัยภูมิ</p>
        <h1 className="mt-1 text-2xl font-bold text-brand-dark print:text-black">ใบสมัครเข้าศึกษาต่อ</h1>
        <p className="mt-1 text-xs text-foreground/60 print:text-gray-700">
          ใบสมัครเลขที่ {a.id} · วันที่สมัคร {a.createdAt}
        </p>
      </header>

      <section className="mt-4">
        <h2 className="mb-1 font-bold text-brand-dark print:text-black">ประวัติผู้สมัคร</h2>
        <dl>
          <Row label="ระดับที่สมัคร" value={a.level} />
          <Row label="ชื่อ-สกุล" value={`${a.prefix} ${a.firstName} ${a.lastName}`} />
          <Row label="เกิดวันที่" value={`${a.birthDay} ${a.birthMonth} พ.ศ. ${a.birthYear}`} />
          <Row label="เลขบัตรประชาชน" value={a.idCard} />
          <Row label="อายุ" value={a.age ? `${a.age} ปี` : ""} />
          <Row label="โทรศัพท์" value={a.phone} />
          <Row label="ชื่อ-สกุล บิดา" value={a.fatherName} />
          <Row label="อาชีพบิดา" value={a.fatherOccupation} />
          <Row label="ชื่อ-สกุล มารดา" value={a.motherName} />
          <Row label="อาชีพมารดา" value={a.motherOccupation} />
          <Row
            label="ภูมิลำเนา"
            value={`${a.houseNo} หมู่ ${a.moo} ${a.soi} ${a.road} ต.${a.tambon} อ.${a.amphoe} จ.${a.province} ${a.zip}`}
          />
        </dl>
      </section>

      <section className="mt-4">
        <h2 className="mb-1 font-bold text-brand-dark print:text-black">ประวัติการศึกษา</h2>
        <dl>
          <Row label="โรงเรียน/วิทยาลัยเดิม" value={a.school} />
          <Row label="ชั้น/ระดับ" value={a.grade} />
          <Row label="โปรแกรม/สาขาวิชาเดิม" value={a.oldProgram} />
          <Row
            label="ที่อยู่โรงเรียน"
            value={[a.schoolAmphoe, a.schoolProvince, a.schoolZip].filter(Boolean).join(" ")}
          />
          <Row label="โทรศัพท์โรงเรียน" value={a.schoolPhone} />
          <Row label="เกรดเฉลี่ยสะสม 5 ภาคเรียน" value={a.gpa} />
          <Row label="ความสามารถพิเศษ" value={a.talent} />
        </dl>
      </section>

      <section className="mt-4">
        <h2 className="mb-1 font-bold text-brand-dark print:text-black">เอกสารหลักฐานและสาขาวิชาที่สมัคร</h2>
        <dl>
          <Row label="สำเนาทะเบียนบ้าน" value={a.hasHouseRegCopy ? "มี" : "ไม่มี"} />
          <Row label="สำเนาบัตรประชาชน" value={a.hasIdCardCopy ? "มี" : "ไม่มี"} />
          <Row label="สาขาลำดับ 1" value={a.program1} />
          <Row label="สาขาลำดับ 2 (สำรอง)" value={a.program2} />
        </dl>
      </section>

      <section className="mt-4">
        <h2 className="mb-1 font-bold text-brand-dark print:text-black">ผู้รับรอง</h2>
        <dl>
          <Row label="ชื่อครูประจำชั้น/ผู้รับรอง" value={a.teacherName} />
          <Row label="เบอร์ติดต่อ" value={a.teacherPhone} />
        </dl>
      </section>

      <footer className="mt-8 grid grid-cols-2 gap-8 pt-6 text-center text-sm print:text-black">
        <p>ลงชื่อ ................................................<br />ผู้สมัคร</p>
        <p>ลงชื่อ ................................................<br />ผู้รับสมัคร</p>
      </footer>
    </article>
  );
}
