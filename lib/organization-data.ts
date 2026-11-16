export type Executive = {
  name: string;
  title: string;
  phone?: string;
  email?: string;
  photo?: string;
};

export const executives: Executive[] = [
  {
    name: "ดร.กรรณิกา ยอดสง่า",
    title: "ผู้อำนวยการวิทยาลัยเทคนิคชัยภูมิ",
    phone: "093-3203755",
    email: "director@ccollege.ac.th",
    photo: "/executives/director.jpg",
  },
  {
    name: "ดร.นวลผ่อง ยิ่งพันธ์",
    title: "รองผู้อำนวยการ ฝ่ายยุทธศาสตร์และแผนงาน",
    email: "deputy.plan@ccollege.ac.th",
    photo: "/executives/deputy-plan.jpg",
  },
  {
    name: "นายวินัย บัวกลาง",
    title: "รองผู้อำนวยการ ฝ่ายวิชาการ",
    phone: "080-3519361",
    email: "deputy.academic@ccollege.ac.th",
    photo: "/executives/deputy-academic.jpg",
  },
  {
    // ฝ่ายและเบอร์ตามรายชื่อบุคลากรที่ผู้ดูแลยืนยัน (16 พ.ย. 2569) — เว็บวิทยาลัยเขียนฝ่ายบริหารทรัพยากร เบอร์ 083-0261596
    // เอาอีเมล deputy.management@ccollege.ac.th (อีเมลประจำฝ่ายบริหารทรัพยากร) ออก เพราะไม่ใช่ฝ่ายนี้แล้ว
    name: "นายปรีชา อารีวงษ์",
    title: "รองผู้อำนวยการ ฝ่ายพัฒนากิจการนักเรียนนักศึกษา",
    phone: "083-0261593",
    photo: "/executives/deputy-management.jpg",
  },
  {
    name: "นางอังคณา เบ็ญจศิล",
    title: "รองผู้อำนวยการ ฝ่ายพัฒนากิจการนักเรียนนักศึกษา",
    phone: "095-4251224",
    email: "deputy.activity@ccollege.ac.th",
    photo: "/executives/deputy-activity.jpg",
  },
];
