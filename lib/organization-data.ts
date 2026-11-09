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
    name: "นายปรีชา อาวรณ์",
    title: "รองผู้อำนวยการ ฝ่ายบริหารทรัพยากร",
    phone: "083-0261596",
    email: "deputy.management@ccollege.ac.th",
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

export const organizationPlaceholders = [
  { title: "กลุ่มงาน / หน่วยงาน", icon: "🏢" },
  { title: "หัวหน้าแผนก / ผู้รับผิดชอบ", icon: "👤" },
  { title: "บุคลากรในสังกัด", icon: "👥" },
];
