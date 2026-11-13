import { achievements } from "@/lib/achievements";
import { admissionRounds } from "@/lib/admission-rounds";
import { buildCollegeProfileSections } from "@/lib/college-profile";
import { programBrochures } from "@/lib/program-brochures";

// ข้อมูลของวิทยาลัยเทคนิคชัยภูมิ
// อ้างอิงจากเว็บไซต์จริงของวิทยาลัย https://www.ccollege.ac.th (สืบค้นเมื่อ 25 ก.ย. 2569)
// ส่วนที่เว็บไซต์จริงไม่ได้ระบุรายละเอียด (เช่น ปฏิทินรับสมัคร คุณสมบัติ/เอกสารที่ต้องใช้)
// ใช้ข้อมูลทั่วไปตามแนวทางของสำนักงานคณะกรรมการการอาชีวศึกษา (สอศ.) — มีหมายเหตุกำกับไว้ที่ `admission.note`
// อาจารย์ควรตรวจสอบและปรับให้ตรงกับประกาศรับสมัครฉบับล่าสุดของวิทยาลัยอีกครั้งก่อนใช้งานจริง
//
// ไฟล์นี้เป็นแหล่งข้อมูลเดียว (single source of truth) ที่ใช้ทั้งแสดงผลบนเว็บไซต์
// และเป็นบริบท (context) ให้ AI แชทบอทใช้ตอบคำถาม

// ภาพประชาสัมพันธ์/ป้ายโฆษณาการรับสมัครจริงของวิทยาลัย ใช้แสดงในสไลด์โชว์หน้าแรก
export const promoSlides = [
  {
    src: "/slides/ctc-executives.jpg",
    width: 1920,
    height: 768,
    alt: "วิทยาลัยเทคนิคชัยภูมิ Chaiyaphum Technical College คณะผู้บริหารไหว้ต้อนรับ",
  },
];

export const college = {
  name: "วิทยาลัยเทคนิคชัยภูมิ",
  englishName: "Chaiyaphum Technical College",
  tagline: "เรียนดี มีวินัย ใฝ่คุณธรรม เป็นผู้นำทางอาชีพ",
  about:
    "วิทยาลัยเทคนิคชัยภูมิ สังกัดสำนักงานคณะกรรมการการอาชีวศึกษา (สอศ.) กระทรวงศึกษาธิการ " +
    "ก่อตั้งเมื่อวันที่ 20 ธันวาคม 2481 ในชื่อ \"โรงเรียนช่างไม้ชัยภูมิ\" และได้รับการยกฐานะเป็นวิทยาลัยเทคนิคชัยภูมิในปี 2524 " +
    "ปัจจุบันเปิดสอนหลักสูตรประกาศนียบัตรวิชาชีพ (ปวช.) ประกาศนียบัตรวิชาชีพชั้นสูง (ปวส.) " +
    "และปริญญาตรีสายเทคโนโลยีหรือสายปฏิบัติการ (ทวิภาคี) รวมกว่า 30 สาขาวิชา บนพื้นที่ 115 ไร่ " +
    "มุ่งผลิตและพัฒนากำลังคนด้านวิชาชีพให้มีความรู้ ทักษะ และสมรรถนะตรงตามความต้องการของสถานประกอบการ",
  director: "ดร.กรรณิกา ยอดสง่า (ผู้อำนวยการ)",
  founded: "20 ธันวาคม 2481 (ยกฐานะเป็นวิทยาลัยในปี 2524)",
  colorMeaning: "สีประจำวิทยาลัย น้ำเงิน-ขาว สื่อถึงความอดทน ขยัน มีระเบียบวินัย และคุณธรรม",
  address: "260 หมู่ที่ 4 ถนนองค์การบริหารส่วนจังหวัดสาย 2 ตำบลในเมือง อำเภอเมือง จังหวัดชัยภูมิ 36000",
  phone: "044-812-076",
  fax: "044-811-536",
  email: "ccollege@ccollege.ac.th",
  facebook: "Chaiyaphum Technical College (เฟซบุ๊กแฟนเพจวิทยาลัยเทคนิคชัยภูมิ)",
  lineOA: "@CCOLLEGE",
  youtube: "วิทยาลัยเทคนิคชัยภูมิ",
  tiktok: "@tiktok.ctc",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("วิทยาลัยเทคนิคชัยภูมิ 260 หมู่ 4 ตำบลในเมือง อำเภอเมือง จังหวัดชัยภูมิ"),
  officeHours: "วันจันทร์-ศุกร์ เวลา 08.30-16.30 น. (ยกเว้นวันหยุดราชการ)",
  officialWebsite: "https://www.ccollege.ac.th",
};

export type DepartmentTeacher = {
  name: string;
  title: string;
  affiliation?: string;
  photo?: string;
  photoZoomedOut?: boolean;
  phone?: string;
  email?: string;
};

export type Program = {
  slug: string;
  name: string;
  emoji: string;
  levels: string[];
  department: string;
  description: string;
  careers: string[];
  keywords: string[];
  teachers?: DepartmentTeacher[];
};

// ครูที่เอกสารรายชื่อแผนก (แผนก.pdf) จัดไว้มากกว่าหนึ่งแผนก ใช้ข้อมูลชุดเดียวกันเพื่อไม่ให้ข้อมูลซ้ำแล้วไม่ตรงกัน
const sharedTeachers = {
  kongrit: { name: "นายคงฤทธิ์ สีชำนิ", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างยานยนต์ไฟฟ้า", photo: "/teachers/staff-image20.png" },
  chatchaiSeenu: { name: "นายชัชชัย สีหนู", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาช่างยานยนต์ไฟฟ้า", photo: "/teachers/staff-image28.png" },
  taweeporn: { name: "นายทวีพร เล้าศรี", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาตัวถังและสี", photo: "/teachers/staff-image26.png" },
  woraphon: { name: "นายวรพล ทรงอาจ", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาตัวถังและสี", photo: "/teachers/staff-image27.png" },
  kitti: { name: "นายกิตติ แผ่นเงิน", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image57.png" },
  manoon: { name: "นายมนูญ นาจวง", title: "ตำแหน่งครู วิทยฐานะเชี่ยวชาญ (คศ.4)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image106.png" },
  narongrit: { name: "นายณรงค์ฤทธิ์ เจริญภูมิ", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างโยธา", photo: "/teachers/staff-image93.png" },
} satisfies Record<string, DepartmentTeacher>;

// รายชื่อครูอ้างอิงจากเอกสารรายชื่อแผนก (แผนก.pdf)
const departmentTeacherRoster: Record<string, DepartmentTeacher[]> = {
  // แผนก.pdf ไม่มีหน้าของแผนกนี้ รายชื่อ 7 ท่านแรกอ้างอิงจากคณะกรรมการตัดสินใน
  // "ผลการแข่งขันทักษะ แผนกเทคโนโลยีสารสนเทศ ปีการศึกษา 2569" — ยังไม่มีข้อมูลตำแหน่ง/วิทยฐานะ
  // ว่าที่ ร.ต. ชัยยนต์ โนนวังชัย (ครูพิเศษ, รูป staff-image126.png) เอาออกชั่วคราว รอยืนยันว่าอยู่แผนกไหน
  "information-technology": [
    { name: "นายวชิรบดินทร์ ศุภธีรารักษ์", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/wachirabodin-supthararak.jpg" },
    { name: "นายอลงกรณ์ ภูคงคา", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/alongkorn-phukhongkha.png" },
    { name: "นางสาวกฤษณา แนววิเศษ", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/kritsana-naewwiset.png" },
    { name: "นายกัมปนาท หวะสุวรรณ", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/kampanat-wasuuwan.png" },
    { name: "นางสาวธารา พงษ์พานิชย์", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/thara-phongphanit-square.png" },
    { name: "นางสาวกานต์สินี มิลินคณาพัฒน์", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/kantsinee-milinkanaphat.png" },
    { name: "นายวัชรพงษ์ วิไลวรรณ", title: "ครูแผนกวิชาเทคโนโลยีสารสนเทศ", affiliation: "แผนกวิชาเทคโนโลยีสารสนเทศ", photo: "/teachers/watcharapong-wilaiwan.png" },
  ],
  accounting: [
    { name: "นางสาวชลลดา จันทรแดง", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาการบัญชี", photo: "/teachers/staff-image1.png" },
    { name: "นางศิริพร ปรมะ", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "งานสวัสดิการนักเรียนนักศึกษา", photo: "/teachers/staff-image127.png" },
    { name: "นางดอกแก้ว ลีโนนอด", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาการบัญชี", photo: "/teachers/staff-image3.png" },
    { name: "นางสาวศุภศิริ นาคคำ", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาการบัญชี", photo: "/teachers/staff-image4.png" },
    { name: "นายกิตติพงษ์ เขิมขันธ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาการบัญชี", photo: "/teachers/staff-image5.png" },
    { name: "นางณัฐพร สุวรรณชัย", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาการบัญชี", photo: "/teachers/staff-image6.png" },
    { name: "นางสาวโยษิตา เคนชมภู", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "คณะกรรมการงานแนะแนวอาชีพและการจัดหางาน", photo: "/teachers/staff-image128.png" },
    { name: "นางสาวธัญญาภัทร จิตต์กลาง", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาการบัญชี", photo: "/teachers/staff-image8.png" },
  ],
  marketing: [
    { name: "นางศุทธินี ดีวิเศษ", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาการตลาด", photo: "/teachers/staff-image9.png" },
    { name: "นางสาวสุทัศนีย์ จงกลนี", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาการตลาด", photo: "/teachers/staff-image10.png" },
    { name: "นายรัชภูมิ คุ้มบุ่งคล้า", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาการตลาด", photo: "/teachers/staff-image11.png" },
  ],
  "digital-business": [
    { name: "นางประภัสสร อนิลบล", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image12.png" },
    { name: "นางสาวรำไพ อมรเจริญกุล", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image13.png" },
    { name: "นางนันท์นภัส คำวชิรพิทักษ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image14.png" },
    { name: "นางอรวรรณ สิทธิสาร", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image15.png" },
    { name: "นายยอดเยี่ยม เหล่านนท์ชัย", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image16.png" },
    { name: "นางสาวยุพา จันคำ", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image17.png" },
    { name: "นางสาวมณีรัตน์ ประดับค่าย", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image18.png" },
    { name: "นายเจษฏา มาประเสริฐ", title: "ตำแหน่ง ครูอัตราจ้าง", affiliation: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล", photo: "/teachers/staff-image19.png" },
  ],
  automotive: [
    sharedTeachers.kongrit,
    { name: "นายบุญมี โคตรประทุม", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image21.png" },
    { name: "นายวินัย จันทร์ขามป้อม", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image22.png" },
    { name: "นายอาทิตย์ บุตรสุด", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image23.png" },
    { name: "นายประวิทย์ แว่นทิพย์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image24.png" },
    { name: "นายจักรพงษ์ ประสงค์คำ", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image25.png" },
    sharedTeachers.chatchaiSeenu,
    { name: "นายชัชชัย จุงอินทะ", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image29.png" },
    { name: "นายวิธวัฒน์ สารโภค", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image30.png" },
    { name: "นายศักดิ์สิทธิ์ บุญมาก", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image31.png" },
    { name: "นายมนูศักดิ์ สารผล", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image32.png" },
    { name: "นายเฉลิมวุฒิ อาจกมล", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image33.png" },
    { name: "นายณัฐวุฒิ ดื่มโชค", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image34.png" },
    { name: "นายสิทธิกร จอมคำสิงห์", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างยนต์", photo: "/teachers/staff-image35.png" },
    // ครูตัวถังและสีรถยนต์เดิม (รวมแผนกตามภาพรับสมัคร 2570) — ครูยานยนต์ไฟฟ้า (kongrit, chatchaiSeenu) อยู่ข้างบนแล้ว
    sharedTeachers.taweeporn,
    sharedTeachers.woraphon,
  ],
  machinery: [
    { name: "นางสาวอรุณรัตน์ เก่งกว่าสิงห์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image37.png" },
    { name: "นายอุทัย คตภูธร", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image38.png" },
    { name: "นายบรรพต มหาคาม", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image39.png" },
    { name: "นายสุพล หาญชนะ", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image40.png" },
    { name: "ว่าที่ ร.ต.ณัฐพล ใบลี", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image41.png" },
    { name: "นายภัทรพล พรมชัย", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image42.png" },
    { name: "นายบุรินทร์ อ่อนมี", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image43.png" },
    { name: "นายธนากร แดงบำรุง", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image44.png" },
    { name: "นางสาวปณิตา ภักพวง", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image45.png" },
    { name: "นายวีระชาติ สมน้อย", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image46.png" },
    { name: "นายฉัตรมงคล มาตรเมือง", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image47.png" },
    { name: "นายชัยชนะ ชิระบุตร", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image48.png" },
    { name: "นางสาวนรินทิพย์ ถาวงษ์กลาง", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image49.png" },
    { name: "นายภัทรพล ดวงชัยภูมิ", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image50.png" },
    { name: "นายฐาปนา เชิงสะอาด", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างกลโรงงาน", photo: "/teachers/staff-image51.png" },
  ],
  welding: [
    { name: "นายยุทธนา บรรเทิงใจ", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างเชื่อมโลหะ", photo: "/teachers/staff-image52.png" },
    { name: "นายกุลพัทธ์ วงศ์ชู", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาช่างเชื่อมโลหะ", photo: "/teachers/staff-image53.png" },
    { name: "นายอิทธิพัทธ์ วงษ์กาวี", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างเชื่อมโลหะ", photo: "/teachers/staff-image54.png" },
    { name: "นายกฤษดา อภัยนอก", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างเชื่อมโลหะ", photo: "/teachers/staff-image55.png" },
    { name: "นางสาวศิรินญา เมินขุนทด", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างเชื่อมโลหะ", photo: "/teachers/staff-image56.png" },
  ],
  "electrical-power": [
    sharedTeachers.kitti,
    { name: "นายวิสุทธิ์ บุญเสริม", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image58.png" },
    { name: "นายธนกฤต คเชนทร์รัตนกุล", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image59.png" },
    { name: "นางกรณิกา สีจุ้ย", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image60.png" },
    { name: "นายกิตติพร ทองขัติ", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image61.png" },
    { name: "นายสุทธิชัย สิงห์ลา", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image62.png" },
    { name: "นายพงศ์อมร หมื่นไธสง", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image63.png" },
    { name: "นายไพบูลย์ ตั้งจรูญถาวร", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image64.png" },
    { name: "นายกิตติพงษ์ เขิมขันธ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image65.png" },
    { name: "นายณฐปกรณ์ อิ่มเหว่า", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image67.png" },
    { name: "นายวิทยา หาญชาติ", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image68.png" },
    { name: "นายธีรภัค วงษ์คำ", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image69.png" },
    { name: "นายอาณุภาพ โซ่พิมาย", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image70.png" },
    { name: "นายอนุกรณ์ โพธิ์สม", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image71.png" },
    { name: "นางสาวธัญนันท์นิศา เนื่องอาชา", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image72.png" },
    { name: "นายจตุพร บุญเสริม", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image73.png" },
    { name: "นายศิรวิทย์ ดวงเงิน", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image74.png" },
    { name: "นายวุฒิ สุดท้วม", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image75.png" },
    { name: "นายณัฐนัย พวงเขียว", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image76.png" },
    { name: "นางสาวอติกานต์ อาปะมะกา", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image77.png" },
    { name: "นางสาวจุฑามาศ หลงสิม", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างไฟฟ้ากำลัง", photo: "/teachers/staff-image78.png" },
    // ครูแผนกเทคนิคพลังงานเดิม (รวมแผนกตามภาพรับสมัคร 2570) — sharedTeachers.kitti อยู่ข้างบนแล้ว
    sharedTeachers.manoon,
    { name: "นายสยาม โพธิ์เพ็ชร", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างเทคนิคพลังงาน", photo: "/teachers/staff-image107.png" },
    { name: "นายนิติ เติมพงษ์", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างเทคนิคพลังงาน", photo: "/teachers/staff-image108.png" },
  ],
  electronics: [
    { name: "นายกมลาสน์ คำวชิรพิทักษ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image79.png" },
    { name: "นายทิพยา สุวรรณชัย", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image80.png" },
    { name: "นายประภาส สุวรรณเพชร", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์" },
    { name: "ว่าที่ ร.ต.ยุรนันท์ ผมพันธ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image81.png" },
    { name: "นายอภิรักษ์ รักษากุล", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image82.png" },
    { name: "ว่าที่ ร.ต.ณรงค์ กันยาสาย", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image83.png" },
    { name: "นายวิสณุกร ดาวไสย์", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image84.png" },
    { name: "นายวัชราวุธ สอนชัยภูมิ", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image85.png" },
    { name: "นายณัฐดนัย ชมภูพาน", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image86.png" },
    { name: "นายไกรสิทธิ์ อาจไพวัลย์", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image87.png" },
    { name: "นางสาวสุดารัตน์ ทาภักดี", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image88.png" },
    { name: "นางสาวจริยา คัชเขียว", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างอิเล็กทรอนิกส์", photo: "/teachers/staff-image89.png" },
    { name: "นายอดุลวิทย์ กุดรังนอก", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาเมคคาทรอนิกส์และหุ่นยนต์", photo: "/teachers/staff-image90.png" },
    { name: "นายกาญจน์ เหลืองดอกไม้", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาเมคคาทรอนิกส์และหุ่นยนต์", photo: "/teachers/staff-image91.png" },
    { name: "นายศุภกร สลิดชัย", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาเมคคาทรอนิกส์และหุ่นยนต์", photo: "/teachers/staff-image92.png" },
  ],
  architecture: [
    { name: "นายชยางกูร ไชยกิตติ", title: "ตำแหน่งครู ผู้ทรงคุณวุฒิ (คศ.3)", affiliation: "แผนกวิชาช่างสถาปัตยกรรม", photo: "/teachers/staff-image97.png" },
    { name: "นายปฏิภาณ พลศิลา", title: "ตำแหน่ง ครูอัตราจ้าง", affiliation: "แผนกวิชาช่างสถาปัตยกรรม", photo: "/teachers/staff-image98.png" },
    { name: "นายปฏิภาน พลศิลา", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างสถาปัตยกรรม", photo: "/teachers/staff-image99.png" },
    { name: "นางสาวสุจิตราภรณ์ ศรีสวัสด", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างสถาปัตยกรรม", photo: "/teachers/staff-image100.png" },
  ],
  civil: [
    sharedTeachers.narongrit,
    { name: "นายอภิชัย มีศิลป์", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาช่างโยธา", photo: "/teachers/staff-image101.png" },
    { name: "นายยศวัฒน์ บุญมาปัด", title: "ตำแหน่ง พนักงานราชการ ครู", affiliation: "แผนกวิชาช่างโยธา", photo: "/teachers/staff-image102.png" },
    { name: "นายณัฐพล เทียนสันเทียะ", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างโยธา", photo: "/teachers/staff-image103.png" },
    { name: "นายสาคร วิเศษไสย์", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างโยธา", photo: "/teachers/staff-image104.png" },
    { name: "นายรชต งูทิพย์", title: "ตำแหน่ง ครู (คศ.1)", affiliation: "แผนกวิชาช่างก่อสร้าง", photo: "/teachers/staff-image94.png" },
    { name: "นายศานิตธร คงนาวัง", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างก่อสร้าง", photo: "/teachers/staff-image95.png" },
    { name: "นางสาวนิภาพร มูลตรีภักดี", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาช่างก่อสร้าง", photo: "/teachers/staff-image96.png" },
  ],
};

export type SupportDepartment = {
  slug: string;
  name: string;
  emoji: string;
  description: string;
  teachers: DepartmentTeacher[];
};

// แผนกที่สอนวิชาพื้นฐานให้ทุกสาขา ไม่ได้เปิดรับสมัครนักเรียนโดยตรง (อ้างอิงจาก แผนก.pdf หน้า 34-40)
export const supportDepartments: SupportDepartment[] = [
  {
    slug: "general-education",
    name: "แผนกวิชาสามัญสัมพันธ์",
    emoji: "📚",
    description: "สอนวิชาภาษาไทย ภาษาอังกฤษ คณิตศาสตร์ วิทยาศาสตร์ และสังคมศึกษา ให้ผู้เรียนทุกสาขา",
    teachers: [
      { name: "นางดารุณี คุ้มคง", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image129.png" },
      { name: "นายต่อเกียรติ ตอสกุล", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image130.png" },
      { name: "นางนิตยา แพงคำดี", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image131.png" },
      { name: "นางน้ำฝน นพคุณ", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image132.png" },
      { name: "นางเสาวภา ดิเรกโภค", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image133.png" },
      { name: "นางสาวเณตรนรินทร์ ชื่นใส", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image134.png" },
      { name: "นางนันท์มนัส ธีระวงศานนท์", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image135.png" },
      { name: "นางปัณฑิกา ไชยกิตติ", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image136.png" },
      { name: "นางอโณทัย นาอ้น", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image137.png" },
      { name: "นายอนุศาสน์ ปาทา", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image138.png" },
      { name: "นางจิรนันท์ โคกอ่อน", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image139.png" },
      { name: "นางอารีรัตน์ อารีวงษ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image140.png" },
      { name: "นายพุทธิศักดิ์ อุดมเศรษฐ์", title: "ตำแหน่งครู วิทยฐานะชำนาญการ (คศ.2)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image141.png" },
      { name: "นางสาวแพรวพรรณ สนั่นเมือง", title: "ตำแหน่ง ครู (คศ.1)", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image142.png" },
      { name: "นายพิสิษฐ์ แสนสุข", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image143.png" },
      { name: "นายปรีชา รัตนมงคล", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image144.png" },
      { name: "นางสาวประภาพร พิไลกุล", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image145.png" },
      { name: "นายณัฐวัฒน์ เข็มตรง", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image146.png" },
      { name: "นายกฤษณะ อ่องไธสง", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image147.png" },
      { name: "นางสาวกนกนาฎลดา ชาลีรินทร์", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาสามัญสัมพันธ์", photo: "/teachers/staff-image148.png" },
    ],
  },
  {
    slug: "basic-technical",
    name: "แผนกวิชาเทคนิคพื้นฐาน",
    emoji: "🧰",
    description: "สอนทักษะงานช่างพื้นฐาน เช่น งานฝึกฝีมือ เขียนแบบเทคนิค และความปลอดภัยในการทำงาน ให้ผู้เรียนสาขาช่างอุตสาหกรรม",
    teachers: [
      { name: "นายรณชัย กลางเอก", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคนิคพื้นฐาน", photo: "/teachers/staff-image149.png" },
      { name: "นายกฤษณชนม์ คำศรีสุข", title: "ตำแหน่งครู วิทยฐานะชำนาญการพิเศษ (คศ.3)", affiliation: "แผนกวิชาเทคนิคพื้นฐาน", photo: "/teachers/staff-image150.png" },
      { name: "นางสาวชลิตา พาชอบ", title: "ตำแหน่ง ครูผู้ช่วย", affiliation: "แผนกวิชาเทคนิคพื้นฐาน", photo: "/teachers/staff-image151.png" },
      { name: "นางสาวศันสนีย์ สืบสาย", title: "ตำแหน่ง ครูพิเศษ", affiliation: "แผนกวิชาเทคนิคพื้นฐาน", photo: "/teachers/staff-image152.png" },
    ],
  },
];

export const programs: Program[] = [
  {
    slug: "information-technology",
    name: "เทคโนโลยีสารสนเทศ",
    emoji: "💻",
    levels: ["ปวช.", "ปวส."],
    department: "แผนกวิชาเทคโนโลยีสารสนเทศ",
    description:
      "เรียนรู้การพัฒนาโปรแกรม เว็บไซต์ ระบบเครือข่าย และการประยุกต์ใช้ปัญญาประดิษฐ์ (AI) เพื่อแก้ปัญหาในงานจริง",
    careers: ["นักพัฒนาโปรแกรม", "ผู้ดูแลระบบเครือข่าย", "นักพัฒนาเว็บไซต์", "ผู้ประกอบการด้านไอที"],
    keywords: ["ไอที", "คอมพิวเตอร์", "เขียนโปรแกรม", "โปรแกรม", "เว็บไซต์", "ทำเว็บ", "เครือข่าย", "AI"],
    teachers: departmentTeacherRoster["information-technology"],
  },
  {
    slug: "accounting",
    name: "การบัญชี",
    emoji: "📊",
    levels: ["ปวช.", "ปวส.", "ปริญญาตรี (ทวิภาคี)"],
    department: "แผนกวิชาการบัญชี",
    description: "เรียนรู้หลักการบัญชี การจัดทำงบการเงิน ภาษีอากร และโปรแกรมบัญชีสำเร็จรูป",
    careers: ["เจ้าหน้าที่บัญชี", "ผู้ช่วยผู้สอบบัญชี", "ผู้ประกอบการ SME"],
    keywords: ["บัญชี", "ภาษี", "งบการเงิน"],
    teachers: departmentTeacherRoster.accounting,
  },
  {
    slug: "marketing",
    name: "การตลาด",
    emoji: "📈",
    levels: ["ปวช.", "ปวส."],
    department: "แผนกวิชาการตลาด",
    description: "เรียนรู้หลักการตลาด การขาย การตลาดดิจิทัล และการวางแผนส่งเสริมการตลาดยุคใหม่",
    careers: ["นักการตลาด", "เจ้าหน้าที่ฝ่ายขาย", "นักการตลาดออนไลน์"],
    keywords: ["การตลาด", "ขาย", "การตลาดดิจิทัล"],
    teachers: departmentTeacherRoster.marketing,
  },
  {
    slug: "digital-business",
    name: "เทคโนโลยีธุรกิจดิจิทัล",
    emoji: "🖥️",
    levels: ["ปวช.", "ปวส.", "ปวส. (ทวิภาคี)", "ปริญญาตรี (ทวิภาคี)"],
    department: "แผนกวิชาเทคโนโลยีธุรกิจดิจิทัล",
    description: "เรียนรู้การประยุกต์ใช้คอมพิวเตอร์และดิจิทัลเพื่องานธุรกิจ ระบบสารสนเทศ และการออกแบบสื่อดิจิทัล",
    careers: ["เจ้าหน้าที่ธุรการ/ไอที", "นักพัฒนาระบบธุรกิจดิจิทัล", "นักออกแบบกราฟิก"],
    keywords: ["ธุรกิจดิจิทัล", "คอมพิวเตอร์ธุรกิจ", "กราฟิก", "สื่อดิจิทัล"],
    teachers: departmentTeacherRoster["digital-business"],
  },
  {
    slug: "automotive",
    name: "ช่างยนต์",
    emoji: "🚗",
    levels: ["ปวช.", "ปวส."],
    department: "แผนกวิชาช่างยนต์",
    // รวมสาขาเทคนิคยานยนต์ไฟฟ้า (slug เดิม electric-vehicle) และเทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์ (slug เดิม auto-body-paint)
    // เข้าแผนกช่างยนต์ ตามภาพประชาสัมพันธ์รับสมัครปีการศึกษา 2570 (ผู้ดูแลยืนยัน 13 พ.ย. 2569 — เดิม 12 พ.ย. แยกตัวถังเป็นคนละแผนก)
    // ปวช. ช่างยนต์ / เทคนิคยานยนต์ไฟฟ้า / ตัวถังและสีรถยนต์ · ปวส. เทคนิคเครื่องกล / เทคนิคยานยนต์ไฟฟ้า / ตัวถังและสีรถยนต์ (ทวิภาคี)
    description: "เรียนรู้เครื่องยนต์ ระบบส่งกำลัง งานซ่อมบำรุงยานยนต์ เทคโนโลยียานยนต์ไฟฟ้า (EV) และแบตเตอรี่ รวมถึงงานเคาะตัวถัง เตรียมพื้นผิว และพ่นสีรถยนต์",
    careers: [
      "ช่างซ่อมรถยนต์",
      "ช่างเทคนิคศูนย์บริการรถยนต์",
      "ช่างเทคนิคยานยนต์ไฟฟ้า",
      "ช่างซ่อมบำรุงระบบแบตเตอรี่",
      "ช่างเคาะตัวถังรถยนต์",
      "ช่างพ่นสีรถยนต์",
      "เจ้าของศูนย์ซ่อมตัวถังและสี",
    ],
    keywords: ["ช่างยนต์", "ซ่อมรถ", "เครื่องยนต์", "รถยนต์", "ยานยนต์ไฟฟ้า", "รถไฟฟ้า", "EV", "แบตเตอรี่", "ตัวถัง", "พ่นสี", "สีรถ", "เคาะ", "เคาะพ่นสี"],
    teachers: departmentTeacherRoster.automotive,
  },
  {
    slug: "machinery",
    name: "ช่างกลโรงงาน",
    emoji: "⚙️",
    levels: ["ปวช.", "ปวช. (ทวิภาคี)", "ปวส.", "ปริญญาตรี (ทวิภาคี)"],
    department: "แผนกวิชาช่างกลโรงงาน",
    description: "เรียนรู้งานกลึง งานตัดโลหะด้วยเครื่อง CNC เทคนิคการผลิต และการออกแบบชิ้นงานอุตสาหกรรม",
    careers: ["ช่างเทคนิคโรงงานอุตสาหกรรม", "ผู้ควบคุมเครื่อง CNC", "นักออกแบบชิ้นส่วนเครื่องกล"],
    keywords: ["ช่างกล", "กลึง", "CNC", "เครื่องจักร"],
    teachers: departmentTeacherRoster.machinery,
  },
  {
    slug: "welding",
    name: "ช่างเชื่อมโลหะ",
    emoji: "🛠️",
    levels: ["ปวช.", "ปวส."],
    department: "แผนกวิชาช่างเชื่อมโลหะ",
    description: "เรียนรู้เทคนิคการเชื่อมโลหะมาตรฐานสากล เพื่อรองรับอุตสาหกรรมก่อสร้างและการผลิต",
    careers: ["ช่างเชื่อมมาตรฐานสากล", "ผู้ตรวจสอบงานเชื่อม"],
    keywords: ["ช่างเชื่อม", "เชื่อมโลหะ", "งานเชื่อม"],
    teachers: departmentTeacherRoster.welding,
  },
  {
    slug: "electrical-power",
    name: "ช่างไฟฟ้าและเทคนิคพลังงาน",
    emoji: "⚡",
    levels: ["ปวช.", "ปวส.", "ปริญญาตรี (ทวิภาคี)"],
    department: "แผนกวิชาช่างไฟฟ้าและเทคนิคพลังงาน",
    // รวมแผนกไฟฟ้ากำลังและแผนกเทคโนโลยีพลังงาน (slug เดิม energy-technology) เป็นแผนกเดียว ตามภาพประชาสัมพันธ์รับสมัครปีการศึกษา 2570
    // ปวช. ช่างไฟฟ้า / ปวส. ไฟฟ้า / ปวส. เทคนิคพลังงาน
    description: "เรียนรู้การติดตั้งระบบไฟฟ้า มอเตอร์ไฟฟ้า ระบบไฟฟ้ากำลัง พลังงานทดแทน ระบบผลิตไฟฟ้าจากพลังงานสะอาด และการอนุรักษ์พลังงานในอาคารและโรงงาน",
    careers: ["ช่างไฟฟ้า", "ช่างติดตั้งระบบโซลาร์เซลล์", "ช่างเทคนิคพลังงานทดแทน", "ผู้ตรวจสอบการใช้พลังงาน", "วิศวกรไฟฟ้า (ต่อยอดปริญญาตรี)"],
    keywords: ["ไฟฟ้า", "ช่างไฟ", "มอเตอร์", "โซลาร์เซลล์", "เทคนิคพลังงาน", "เทคโนโลยีพลังงาน", "พลังงาน", "พลังงานทดแทน", "พลังงานสะอาด"],
    teachers: departmentTeacherRoster["electrical-power"],
  },
  {
    slug: "electronics",
    name: "อิเล็กทรอนิกส์และเมคคาทรอนิกส์",
    emoji: "🤖",
    levels: ["ปวช.", "ปวส.", "ปริญญาตรี (ทวิภาคี)"],
    department: "แผนกวิชาอิเล็กทรอนิกส์และเมคคาทรอนิกส์",
    // รวมแผนกอิเล็กทรอนิกส์และแผนกเมคคาทรอนิกส์และหุ่นยนต์เป็นแผนกเดียว ตามภาพประชาสัมพันธ์รับสมัครปีการศึกษา 2570
    // ปวช. อิเล็กทรอนิกส์ / ปวส. เทคโนโลยีอิเล็กทรอนิกส์ / ปวช. และ ปวส. เมคคาทรอนิกส์และหุ่นยนต์
    description: "เรียนรู้วงจรอิเล็กทรอนิกส์ สมองกลฝังตัว (embedded system) ฝึกระบบอัตโนมัติ สร้างหุ่นยนต์และระบบควบคุมอัจฉริยะ ผสานเครื่องกล-ไฟฟ้า-คอมพิวเตอร์เข้าด้วยกัน",
    careers: ["ช่างซ่อมบำรุงอิเล็กทรอนิกส์", "นักพัฒนาสมองกลฝังตัว", "ช่างเทคนิคหุ่นยนต์อุตสาหกรรม", "ผู้ควบคุมระบบอัตโนมัติในโรงงาน", "นักพัฒนาระบบเมคคาทรอนิกส์"],
    keywords: ["อิเล็กทรอนิกส์", "วงจร", "embedded", "สมองกลฝังตัว", "เมคคาทรอนิกส์", "หุ่นยนต์", "ระบบอัตโนมัติ"],
    teachers: departmentTeacherRoster.electronics,
  },
  {
    slug: "architecture",
    name: "สถาปัตยกรรม",
    emoji: "📐",
    levels: ["ปวช.", "ปวส."],
    department: "แผนกวิชาสถาปัตยกรรม",
    description: "เรียนรู้การออกแบบอาคาร การเขียนแบบสถาปัตยกรรม และโปรแกรมออกแบบ 3 มิติ",
    careers: ["ช่างเขียนแบบสถาปัตยกรรม", "ผู้ช่วยสถาปนิก", "นักออกแบบตกแต่งภายใน"],
    keywords: ["สถาปัตยกรรม", "ออกแบบอาคาร", "เขียนแบบ", "ตกแต่งภายใน"],
    teachers: departmentTeacherRoster.architecture,
  },
  {
    slug: "civil",
    name: "โยธาและช่างก่อสร้าง",
    emoji: "🏗️",
    levels: ["ปวช.", "ปวส."],
    department: "แผนกวิชาโยธาและช่างก่อสร้าง",
    // รวมแผนกโยธาและแผนกก่อสร้างเป็นแผนกเดียว ตามภาพประชาสัมพันธ์รับสมัครปีการศึกษา 2570
    // ปวช. สาขาวิชาโยธา / ปวช. สาขาวิชาช่างก่อสร้าง / ปวส. สาขาวิชาโยธา
    description: "เรียนรู้ด้านงานสำรวจ ออกแบบ และก่อสร้าง ฝึกใช้โปรแกรมด้านโยธาและงานก่อสร้าง พร้อมสู่สายอาชีพในอุตสาหกรรมก่อสร้าง ทั้งงานอาคาร ถนน สะพาน และระบบสาธารณูปโภค",
    careers: ["ช่างโยธา", "ช่างสำรวจ", "ผู้ควบคุมงานก่อสร้าง", "ผู้ประมาณราคางานก่อสร้าง", "ผู้ช่วยวิศวกรโยธา"],
    keywords: ["โยธา", "ก่อสร้าง", "สำรวจ", "ประมาณราคา", "ถนน", "สะพาน", "โครงสร้าง"],
    teachers: departmentTeacherRoster.civil,
  },
];

const businessProgramSlugs = new Set(["information-technology", "accounting", "marketing", "digital-business"]);

export const programGroups = [
  {
    id: "industrial",
    name: "สายช่างอุตสาหกรรม",
    description: "เครื่องกล ไฟฟ้า อิเล็กทรอนิกส์ ก่อสร้าง และพลังงาน",
    programs: programs.filter((program) => !businessProgramSlugs.has(program.slug)),
  },
  {
    id: "business",
    name: "สายบริหารธุรกิจและเทคโนโลยีสารสนเทศ",
    description: "บัญชี การตลาด ธุรกิจดิจิทัล และไอที",
    programs: programs.filter((program) => businessProgramSlugs.has(program.slug)),
  },
];

const programAliases: Record<string, string[]> = {
  automotive: [
    "ซ่อมรถ", "เทคนิคเครื่องกล",
    "เทคนิคยานยนต์ไฟฟ้า", "ยานยนต์ไฟฟ้า", "รถev", "รถยนต์ไฟฟ้า",
    "ตัวถังและสี", "ตัวถังสี", "เทคนิคตัวถัง", "เทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์",
  ],
  machinery: ["เทคนิคการผลิต"],
  welding: ["เทคนิคโลหะ", "เทคนิคอุตสาหกรรม", "ช่างซ่อมบำรุง"],
  "electrical-power": ["ช่างไฟฟ้า", "ไฟฟ้ากำลัง", "เทคนิคพลังงาน", "เทคโนโลยีพลังงาน", "พลังงานทดแทน", "โซลาร์เซลล์"],
  electronics: ["เทคโนโลยีอิเล็กทรอนิกส์", "เมคคาทรอนิกส์", "เมคคาทรอนิกส์และหุ่นยนต์", "เมคา", "แมคคาทรอนิกส์"],
  architecture: ["เทคนิคสถาปัตยกรรม"],
  civil: ["ช่างโยธา", "ช่างก่อสร้าง", "ก่อสร้าง"],
  "information-technology": ["คอมพิวเตอร์เกม", "เกมและแอนิเมชัน", "เกมแอนิเมชัน"],
};

function normalizeSearchText(value: string) {
  return value.toLocaleLowerCase().replace(/\s+/g, "");
}

export function getRelevantPrograms(query: string): Program[] {
  const normalizedQuery = normalizeSearchText(query);
  const explicitMatches = programs.filter((program) =>
    [program.name, program.department, ...(programAliases[program.slug] ?? [])].some(
      (term) => normalizedQuery.includes(normalizeSearchText(term)),
    ),
  );
  if (explicitMatches.length > 0) return explicitMatches;

  return programs.filter((program) =>
    program.keywords.some((keyword) =>
      normalizedQuery.includes(normalizeSearchText(keyword)),
    ),
  );
}

export type AdmissionLevel = "ปวช." | "ปวส.";

export type AdmissionQuotaRow = {
  level: AdmissionLevel;
  programName: string;
  programSlug?: string;
  regular: number;
  dual: number;
  m6Regular: number;
  m6Dual: number;
};

export const admissionQuotaRows: AdmissionQuotaRow[] = [
  { level: "ปวช.", programName: "ช่างยนต์", programSlug: "automotive", regular: 80, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "เทคนิคยานยนต์ไฟฟ้า", programSlug: "automotive", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "เทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์", programSlug: "automotive", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "ช่างกลโรงงาน", programSlug: "machinery", regular: 80, dual: 20, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "ช่างเชื่อมโลหะ", programSlug: "welding", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "ช่างซ่อมบำรุง", programSlug: "welding", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "ช่างไฟฟ้า", programSlug: "electrical-power", regular: 120, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "อิเล็กทรอนิกส์", programSlug: "electronics", regular: 30, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "เมคคาทรอนิกส์และหุ่นยนต์", programSlug: "electronics", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "ช่างก่อสร้าง", programSlug: "civil", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "โยธา", programSlug: "civil", regular: 40, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "สถาปัตยกรรม", programSlug: "architecture", regular: 15, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "การบัญชี", programSlug: "accounting", regular: 40, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "การตลาด", programSlug: "marketing", regular: 30, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "เทคโนโลยีธุรกิจดิจิทัล", programSlug: "digital-business", regular: 40, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวช.", programName: "เทคโนโลยีสารสนเทศ", programSlug: "information-technology", regular: 20, dual: 0, m6Regular: 0, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคนิคเครื่องกล", programSlug: "automotive", regular: 30, dual: 15, m6Regular: 30, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคนิคยานยนต์ไฟฟ้า", programSlug: "automotive", regular: 15, dual: 0, m6Regular: 15, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์", programSlug: "automotive", regular: 0, dual: 15, m6Regular: 0, m6Dual: 15 },
  { level: "ปวส.", programName: "เทคนิคการผลิต", programSlug: "machinery", regular: 0, dual: 40, m6Regular: 60, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคนิคโลหะ", programSlug: "welding", regular: 0, dual: 15, m6Regular: 0, m6Dual: 15 },
  { level: "ปวส.", programName: "เทคนิคอุตสาหกรรม", programSlug: "welding", regular: 0, dual: 15, m6Regular: 0, m6Dual: 15 },
  { level: "ปวส.", programName: "ไฟฟ้า", programSlug: "electrical-power", regular: 40, dual: 15, m6Regular: 100, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคนิคพลังงาน", programSlug: "electrical-power", regular: 15, dual: 0, m6Regular: 15, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคโนโลยีอิเล็กทรอนิกส์", programSlug: "electronics", regular: 15, dual: 15, m6Regular: 15, m6Dual: 0 },
  { level: "ปวส.", programName: "เมคคาทรอนิกส์และหุ่นยนต์", programSlug: "electronics", regular: 0, dual: 15, m6Regular: 0, m6Dual: 15 },
  { level: "ปวส.", programName: "โยธา", programSlug: "civil", regular: 20, dual: 0, m6Regular: 40, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคนิคสถาปัตยกรรม", programSlug: "architecture", regular: 15, dual: 0, m6Regular: 15, m6Dual: 15 },
  { level: "ปวส.", programName: "การบัญชี", programSlug: "accounting", regular: 30, dual: 0, m6Regular: 40, m6Dual: 0 },
  { level: "ปวส.", programName: "การตลาด", programSlug: "marketing", regular: 30, dual: 0, m6Regular: 30, m6Dual: 15 },
  { level: "ปวส.", programName: "เทคโนโลยีสารสนเทศ", programSlug: "information-technology", regular: 15, dual: 0, m6Regular: 15, m6Dual: 0 },
  { level: "ปวส.", programName: "คอมพิวเตอร์เกมและแอนิเมชัน", programSlug: "information-technology", regular: 0, dual: 0, m6Regular: 15, m6Dual: 0 },
  { level: "ปวส.", programName: "เทคโนโลยีธุรกิจดิจิทัล", programSlug: "digital-business", regular: 15, dual: 15, m6Regular: 15, m6Dual: 15 },
];

export function getAdmissionQuotaTotals(level: AdmissionLevel) {
  return admissionQuotaRows
    .filter((row) => row.level === level)
    .reduce(
      (totals, row) => ({
        regular: totals.regular + row.regular,
        dual: totals.dual + row.dual,
        m6Regular: totals.m6Regular + row.m6Regular,
        m6Dual: totals.m6Dual + row.m6Dual,
        total: totals.total + row.regular + row.dual + row.m6Regular + row.m6Dual,
      }),
      { regular: 0, dual: 0, m6Regular: 0, m6Dual: 0, total: 0 },
    );
}

export function getProgramAdmissionRows(program: Program) {
  return admissionQuotaRows.filter((row) => row.programSlug === program.slug);
}

export function getProgramAdmissions(program: Program) {
  const rows = getProgramAdmissionRows(program);
  const levels: AdmissionLevel[] = ["ปวช.", "ปวส."];

  return levels
    .filter(
      (level) =>
        program.levels.some((programLevel) => programLevel.startsWith(level)) ||
        rows.some((row) => row.level === level),
    )
    .map((level) => {
      const levelRows = rows.filter((row) => row.level === level);
      return {
        level,
        quota: levelRows.length
          ? levelRows.reduce(
              (total, row) => total + row.regular + row.dual + row.m6Regular + row.m6Dual,
              0,
            )
          : undefined,
      };
    });
}

export function getOpenPrograms(level: AdmissionLevel) {
  return programs.filter((program) =>
    admissionQuotaRows.some((row) => row.programSlug === program.slug && row.level === level),
  );
}

export function isProgramOpenForLevel(programName: string, level: string) {
  if (level !== "ปวช." && level !== "ปวส.") return false;
  return getOpenPrograms(level).some((program) => program.name === programName);
}

export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
};

// ข่าวประชาสัมพันธ์อ้างอิงจากหน้าข่าวจริงของวิทยาลัย (www.ccollege.ac.th/news)
export const news: NewsItem[] = [
  {
    slug: "national-skill-champions-2569",
    title: "ตัวแทนวิทยาลัยเทคนิคชัยภูมิคว้ารางวัลชนะเลิศระดับชาติ 2 ทักษะ",
    date: "2569-07-17",
    excerpt:
      "นักเรียน นักศึกษา วิทยาลัยเทคนิคชัยภูมิ คว้ารางวัลชนะเลิศการแข่งขันทักษะวิชาชีพระดับชาติถึง 2 ทักษะ สร้างชื่อเสียงให้กับวิทยาลัยและจังหวัดชัยภูมิ",
  },
  {
    slug: "vocational-skill-competition-2569",
    title: "จัดการประชุมวิชาการองค์การนักวิชาชีพฯ และการแข่งขันทักษะวิชาชีพ ระดับสถานศึกษา ปีการศึกษา 2569",
    date: "2569-09-17",
    excerpt: "จัดการแข่งขันทักษะวิชาชีพระดับสถานศึกษา เพื่อคัดเลือกตัวแทนเข้าร่วมการแข่งขันในระดับที่สูงขึ้นต่อไป",
  },
  {
    slug: "grade-approval-meeting-1-2569",
    title: "วท.ชัยภูมิ ประชุมพิจารณาอนุมัติผลการเรียน ครั้งที่ 1 (15 สัปดาห์) ภาคเรียนที่ 1/2569",
    date: "2569-09-16",
    excerpt: "คณะกรรมการฝ่ายวิชาการประชุมพิจารณาอนุมัติผลการเรียนของนักเรียน นักศึกษา ประจำภาคเรียนที่ 1 ปีการศึกษา 2569",
  },
  {
    slug: "national-youth-day-41",
    title: "ร่วมกิจกรรมวันเยาวชนแห่งชาติ ครั้งที่ 41 พร้อมรับมอบเกียรติบัตร",
    date: "2569-09-11",
    excerpt: "คณะผู้บริหาร ครู และนักเรียนนักศึกษา เข้าร่วมกิจกรรมวันเยาวชนแห่งชาติ ครั้งที่ 41 และได้รับมอบเกียรติบัตรจากหน่วยงานที่เกี่ยวข้อง",
  },
];

export { admissionRounds, type AdmissionRound } from "@/lib/admission-rounds";

export const admission = {
  academicYear: "2570",
  note:
    "ข้อมูลสถานะและจำนวนรับรายสาขาอ้างอิงจากร่างประกาศรับสมัครรอบโควตา ปีการศึกษา 2570 ลงวันที่ 3 พฤศจิกายน 2569 จำนวนที่แสดงเป็นจำนวนตามประกาศ ไม่ใช่จำนวนที่นั่งคงเหลือ โปรดตรวจสอบประกาศฉบับล่าสุดกับวิทยาลัยก่อนสมัคร",
  quotaRound: {
    name: "รอบโควตา",
    period:
      "รอบที่ 1 ถึง 30 พ.ย. 2569 · รอบที่ 2 วันที่ 1–30 ธ.ค. 2569 · รอบที่ 3 วันที่ 4–29 ม.ค. 2570 (ตามร่างประกาศ)",
  },
  generalRound: {
    name: "รอบปกติ",
    period: "8 ก.พ. – 9 เม.ย. 2570 (ตามแบนเนอร์ประชาสัมพันธ์ของวิทยาลัย)",
  },
  qualifications: [
    "ปวช.: สำเร็จการศึกษาระดับมัธยมศึกษาตอนต้น (ม.3) หรือเทียบเท่า",
    "ปวส.: สำเร็จการศึกษาระดับมัธยมศึกษาตอนปลาย (ม.6), ปวช., หรือเทียบเท่าในสาขาที่เกี่ยวข้อง",
    "คุณสมบัติอื่น ๆ เป็นไปตามระเบียบการรับสมัครของวิทยาลัยในแต่ละปีการศึกษา",
  ],
  documents: [
    "ใบระเบียนแสดงผลการเรียน (ปพ.1) ฉบับจริงพร้อมสำเนา",
    "สำเนาทะเบียนบ้านของผู้สมัคร",
    "สำเนาบัตรประจำตัวประชาชนของผู้สมัคร",
    "รูปถ่ายขนาด 1 นิ้ว จำนวน 2 รูป",
    "เอกสารอื่น ๆ ตามที่ระบุในประกาศรับสมัครของวิทยาลัย",
  ],
  steps: [
    "ติดตามประกาศรับสมัครที่เว็บไซต์ ccollege.ac.th/join หรือเฟซบุ๊กของวิทยาลัย",
    "เตรียมเอกสารให้ครบถ้วนตามที่กำหนด",
    "สมัครออนไลน์ผ่านระบบรับสมัครของ สอศ. ที่ admission.vec.go.th (เลือกวิทยาลัยเทคนิคชัยภูมิ) หรือยื่นใบสมัครที่งานทะเบียนของวิทยาลัย",
    "รอประกาศรายชื่อผู้มีสิทธิ์รายงานตัว/สอบสัมภาษณ์",
    "รายงานตัวและมอบตัวตามวันเวลาที่วิทยาลัยกำหนด",
  ],
  contactForAdmission: `งานทะเบียน ${college.name} โทร. ${college.phone}`,
};

// ส่งรายละเอียดเฉพาะสาขาที่ตรงกับคำถาม เพื่อให้ AI มีข้อมูลตอบโดยไม่เพิ่ม prompt ยาวเกินจำเป็น
export function buildCollegeContext(query = ""): string {
  const normalizedQuery = normalizeSearchText(query);
  const relevantPrograms = getRelevantPrograms(query);
  const asksAboutPrograms = /สาขา|หลักสูตร|เรียน|อาชีพ|วิชา|แผนก|ทำงาน|งานอะไร|จบ|ต่อยอด/.test(normalizedQuery);
  const asksAboutTeachers = /ครู|อาจารย์|ผู้สอน/.test(normalizedQuery);
  // "รับ" กับ "กี่คน/ไหม" มักมีคำอื่นคั่น เช่น "การบัญชีรับ ปวช. กี่คน" — จับแบบมีช่องว่างคั่นได้ด้วย
  const asksAboutAdmission =
    /สมัคร|จำนวนรับ|เปิดรับ|ยังรับ|คุณสมบัติ|เอกสาร|โควตา|รายงานตัว|ค่าเทอม|ค่าใช้จ่าย|กี่คน|ที่นั่ง|ทวิภาคี/.test(normalizedQuery) ||
    /รับ.{0,20}(คน|ไหม|มั้ย|หรือเปล่า|หรือไม่|ปวช|ปวส|เยอะ|มาก|น้อย)|(ปวช|ปวส).{0,20}รับ/.test(normalizedQuery);
  const asksAboutNews = /ข่าว|ประกาศ|กิจกรรม|แข่งขัน|รางวัล/.test(normalizedQuery);
  const asksAboutContact = /ที่อยู่|โทร|ติดต่อ|เบอร์|แผนที่|เวลา|อีเมล|อีเมล์|เมล์|เฟซบุ๊ก|facebook|ไลน์|line/.test(normalizedQuery);
  const asksAboutCollege = /วิทยาลัย|ประวัติ|เกี่ยวกับ|ก่อตั้ง|ผู้อำนวยการ|ผอ\.|สีประจำ/.test(normalizedQuery);
  const sections = [
    `ข้อมูลวิทยาลัย: ${college.name} (${college.englishName}) — ${college.tagline}`,
  ];

  if (asksAboutCollege) {
    sections.push(
      `${college.about}\nผู้อำนวยการ: ${college.director}\nก่อตั้ง: ${college.founded}\nสีประจำวิทยาลัย: ${college.colorMeaning}`,
    );
  }

  const profileSections = buildCollegeProfileSections(normalizedQuery);
  sections.push(...profileSections);

  if (asksAboutContact) {
    sections.push(
      `ที่อยู่: ${college.address}\nโทร: ${college.phone} | อีเมล: ${college.email}\nFacebook: ${college.facebook} | LINE: ${college.lineOA}\nเวลาทำการ: ${college.officeHours}\nเว็บไซต์: ${college.officialWebsite}`,
    );
  }

  if (asksAboutPrograms) {
    if (relevantPrograms.length > 0) {
      sections.push(
        `สาขาที่ตรงกับคำถาม:\n${relevantPrograms
          .map(
            (program) =>
              `- ${program.name} (${program.levels.join("/")}): ${program.description} อาชีพที่เกี่ยวข้อง: ${program.careers.join(", ")}`,
          )
          .join("\n")}`,
      );
    } else {
      sections.push(
        `สาขาวิชาที่มีรายละเอียดในเว็บไซต์นี้ (${programs.length} รายการ ไม่ใช่จำนวนสาขาทั้งหมดของวิทยาลัย):\n${programs.map((program) => `- ${program.name} (${program.levels.join("/")})`).join("\n")}`,
      );
    }
  }

  // รายละเอียดจากแผ่นพับ/ภาพประชาสัมพันธ์ของแผนก (เรียนต่อ อาชีพ การเรียน ครูผู้ประสานงาน)
  // ส่งเฉพาะเมื่อถามถึงสาขาที่ระบุชัด และไม่เกิน 2 สาขา — ทั้งหมดรวมกันยาวเกินไปสำหรับโมเดลเล็ก
  // จำนวนรับ/สาขาที่เปิดรับ ใช้ตาราง admissionQuotaRows ไม่ใช้ curricula ของแผ่นพับ
  if ((asksAboutPrograms || asksAboutContact) && relevantPrograms.length > 0 && relevantPrograms.length <= 2) {
    for (const program of relevantPrograms) {
      const brochure = programBrochures[program.slug];
      if (!brochure) continue;
      const year = /^\d+$/.test(brochure.brochureYear)
        ? `ข้อมูลปี ${brochure.brochureYear}${brochure.brochureYear < admission.academicYear ? " ยังไม่มีฉบับใหม่กว่า" : ""}`
        : "เอกสารไม่ระบุปี";
      const lines = [`รายละเอียดของ${brochure.department} จากเอกสารประชาสัมพันธ์ของแผนก (${year}):`];
      if (brochure.studyAndPractice.length) {
        lines.push(`เรียนอะไร/จุดเด่น: ${brochure.studyAndPractice.join(" / ")}`);
      }
      if (brochure.requirements?.length) {
        lines.push(`คุณสมบัติผู้สมัครตามแผ่นพับของแผนก: ${brochure.requirements.join(" / ")}`);
      }
      if (brochure.furtherStudy.length) {
        lines.push(`เรียนต่อ: ${brochure.furtherStudy.join(" / ")}`);
      }
      if (brochure.careers.length) {
        lines.push(
          `อาชีพหลังเรียนจบ: ${brochure.careers.map((group) => `${group.sector}: ${group.items.join(", ")}`).join(" | ")}`,
        );
      }
      if (brochure.contacts?.length) {
        lines.push(
          `ติดต่อสอบถามแผนก: ${brochure.contacts.map((contact) => `${contact.name} โทร. ${contact.phone}`).join(", ")}`,
        );
      }
      sections.push(lines.join("\n"));
    }
  }

  const relevantSupportDepartments = supportDepartments.filter((department) =>
    normalizedQuery.includes(normalizeSearchText(department.name.replace("แผนกวิชา", ""))),
  );
  if (asksAboutTeachers && (relevantPrograms.length > 0 || relevantSupportDepartments.length > 0)) {
    const teachers = [
      ...relevantPrograms.flatMap((program) =>
        (program.teachers ?? []).map((teacher) => `${teacher.name} (${teacher.title})`),
      ),
      ...relevantSupportDepartments.flatMap((department) =>
        department.teachers.map((teacher) => `${teacher.name} (${teacher.title}, ${department.name})`),
      ),
    ];
    sections.push(
      teachers.length
        ? `ครู/อาจารย์ในสาขาที่ตรงกับคำถาม:\n${teachers.map((teacher) => `- ${teacher}`).join("\n")}`
        : "ไม่มีรายชื่อครู/อาจารย์ของสาขานี้ในข้อมูลเว็บไซต์ที่มี",
    );
  }

  if (asksAboutAdmission) {
    const relevantSlugs = new Set(relevantPrograms.map((program) => program.slug));
    const quotaRows = relevantPrograms.length
      ? admissionQuotaRows.filter((row) => row.programSlug && relevantSlugs.has(row.programSlug))
      : admissionQuotaRows;
    const admissionDetails = [
      `การรับสมัครปีการศึกษา ${admission.academicYear}`,
      admission.note,
      // บรรทัดละรอบ และย้ำรอบปกติแยก — คำว่า "ปกติ" ในตารางจำนวนรับ (หลักสูตรปกติ/ทวิภาคี) ทำให้โมเดลสับสน
      // เคยตอบรอบปกติเป็นวันของรอบโควตา 2
      `กำหนดการรับสมัครมีทั้งหมด ${admissionRounds.length} รอบ:\n${admissionRounds.map((round) => `- ${round.name}: ${round.label}`).join("\n")}`,
      `รอบปกติ (รอบทั่วไป ต่อจากรอบโควตาทั้ง 3 รอบ) เปิดรับวันที่ ${admissionRounds.find((round) => round.name === "รอบปกติ")?.label ?? "ติดตามประกาศ"}`,
    ];
    const asksRanking = /เยอะ|มากที่สุด|มากสุด|น้อยที่สุด|น้อยสุด|อันดับ|เรียงลำดับ/.test(normalizedQuery);
    if (asksRanking) {
      // โมเดลเล็กเทียบตัวเลขหลายแถวเองไม่แม่น — จัดอันดับให้เสร็จ
      const ranking = programs
        .map((program) => ({
          name: program.name,
          total: getProgramAdmissionRows(program).reduce(
            (sum, row) => sum + row.regular + row.dual + row.m6Regular + row.m6Dual,
            0,
          ),
        }))
        .filter((item) => item.total > 0)
        .sort((a, b) => b.total - a.total);
      const top = ranking[0];
      const bottom = ranking[ranking.length - 1];
      admissionDetails.push(
        `สาขาที่รับมากที่สุดคือ ${top.name} รวม ${top.total} คน; สาขาที่รับน้อยที่สุดคือ ${bottom.name} รวม ${bottom.total} คน`,
        `อันดับสาขาตามจำนวนรับรวมทุกระดับ (มาก → น้อย):\n${ranking
          .map((item, i) => `${i + 1}. ${item.name} ${item.total} คน`)
          .join("\n")}`,
      );
    }
    if (relevantPrograms.length === 0) {
      const vocationalTotals = getAdmissionQuotaTotals("ปวช.");
      const higherVocationalTotals = getAdmissionQuotaTotals("ปวส.");
      admissionDetails.push(
        `จำนวนรับรวมตามประกาศ: ปวช. ${vocationalTotals.total} คน, ปวส. ${higherVocationalTotals.total} คน, รวม ${vocationalTotals.total + higherVocationalTotals.total} คน`,
        `รวม ปวส. แยกตามประเภท: รับผู้จบ ปวช. ปกติ ${higherVocationalTotals.regular} คน/ทวิภาคี ${higherVocationalTotals.dual} คน; รับผู้จบ ม.6 ปกติ ${higherVocationalTotals.m6Regular} คน/ทวิภาคี ${higherVocationalTotals.m6Dual} คน`,
      );
    }
    if (asksRanking && relevantPrograms.length === 0) {
      // ถามอันดับ: ใช้ตารางอันดับข้างบนพอ — รายการย่อยเกือบ 40 แถวทำให้โมเดลหยิบตัวเลขผิดแถว
    } else if (quotaRows.length === 0) {
      admissionDetails.push(
        "ไม่พบรายการจำนวนรับของสาขานี้ในร่างประกาศที่มีข้อมูล จึงยังยืนยันไม่ได้ว่าเปิดหรือไม่เปิดรับ",
      );
    } else {
      // ถามยอดทั้งแผนก (ไม่ได้ถามประเภทการรับ): ส่งแค่บรรทัดยอดรวมทั้งแผนก ไม่ส่งตารางรายสาขา
      // โมเดลเล็กหยิบแถวที่ชื่อตรงคำถาม — เคยตอบ "แผนกช่างไฟฟ้า" เป็นยอดแถว ปวช. ช่างไฟฟ้าแถวเดียว (120 แทน 305)
      // ถามถึงสาขาย่อยที่ชื่อไม่ได้อยู่ในชื่อแผนก (เช่น "ยานยนต์ไฟฟ้าอยู่แผนกไหน") ยังต้องเห็นยอดรายสาขา
      // ตัดคำนำหน้า เทคนิค/เทคโนโลยี ออก: "เทคนิคยานยนต์ไฟฟ้า" → "ยานยนต์ไฟฟ้า"
      const mentionsSubBranch = relevantPrograms.some((program) =>
        getProgramAdmissionRows(program).some((row) => {
          const key = normalizeSearchText(row.programName).replace(/^(เทคโนโลยีอุตสาหกรรม|เทคโนโลยี|เทคนิค)/, "");
          return key.length >= 3 && !normalizeSearchText(program.name).includes(key) && normalizedQuery.includes(key);
        }),
      );
      const asksDepartmentTotal =
        relevantPrograms.length > 0 &&
        !mentionsSubBranch &&
        /แผนก|ทั้งหมด|รวม/.test(normalizedQuery) &&
        !/ทวิภาคี|ม\.?6|ม\.?3|ปกติ|สายตรง/.test(normalizedQuery);
      if (!asksDepartmentTotal) {
        // บอกแผนกของสาขาย่อยที่ชื่อไม่ตรงกับแผนก — เคยตอบว่ายานยนต์ไฟฟ้าอยู่ "แผนกเทคนิคยานยนต์ไฟฟ้า"
        const departmentOf = (row: AdmissionQuotaRow) => {
          const owner = relevantPrograms.find((program) => program.slug === row.programSlug);
          return owner && owner.name !== row.programName ? ` (อยู่ใน${owner.department})` : "";
        };
        admissionDetails.push(
          `จำนวนรับ${relevantPrograms.length ? "ของสาขาที่ตรงกับคำถาม" : "รายสาขา"}:\n${quotaRows
            .map((row) =>
              row.level === "ปวช."
                ? `- ปวช. ${row.programName}${departmentOf(row)}: ปกติ ${row.regular} คน, ทวิภาคี ${row.dual} คน, รวม ${row.regular + row.dual} คน`
                // เลี่ยงคำว่า "ผู้สมัครพื้นฐาน ปวช." — โมเดลมักอ่านเป็น "เปิดรับระดับ ปวช."
                : `- ปวส. ${row.programName}${departmentOf(row)}: รับผู้จบ ปวช. ปกติ ${row.regular} คน/ทวิภาคี ${row.dual} คน; รับผู้จบ ม.6 ปกติ ${row.m6Regular} คน/ทวิภาคี ${row.m6Dual} คน; รวม ${row.regular + row.dual + row.m6Regular + row.m6Dual} คน`,
            )
            .join("\n")}`,
        );
      }
      if (relevantPrograms.length > 0) {
        // บอกสถานะทุกระดับให้ชัด รวมถึงระดับที่ "ไม่เปิดรับ" เพื่อไม่ให้โมเดลเดาเอง
        const programTotals = relevantPrograms.map((program) => {
          const rows = getProgramAdmissionRows(program);
          const levelText = (["ปวช.", "ปวส."] as AdmissionLevel[])
            .map((level) => {
              const total = rows
                .filter((row) => row.level === level)
                .reduce((sum, row) => sum + row.regular + row.dual + row.m6Regular + row.m6Dual, 0);
              return total > 0 ? `ระดับ ${level} เปิดรับ ${total} คน` : `ระดับ ${level} ไม่เปิดรับในรอบนี้`;
            })
            .join(", ");
          const overallTotal = rows.reduce((sum, row) => sum + row.regular + row.dual + row.m6Regular + row.m6Dual, 0);
          // แผนกที่รวมหลายสาขา ระบุว่าเป็นยอดทั้งแผนกและไล่สาขาย่อย — เคยตอบ "แผนกช่างไฟฟ้า" เป็นยอดของแถว ปวช. ช่างไฟฟ้าแถวเดียว
          const branches = rows.length > 1
            ? ` (ทั้งแผนกมี ${rows.length} สาขา: ${rows
                // ถามยอดทั้งแผนก: ไม่ใส่ตัวเลขรายสาขา — "ช่างไฟฟ้า 120 คน" ทำให้ตอบแผนกช่างไฟฟ้าเป็น 120
                .map((row) =>
                  asksDepartmentTotal
                    ? `${row.level} ${row.programName}`
                    : `${row.level} ${row.programName} ${row.regular + row.dual + row.m6Regular + row.m6Dual} คน`,
                )
                .join(", ")})`
            : "";
          // ยอดรวมทุกระดับต้องมาก่อนตัวเลขอื่น — โมเดลเล็กหยิบตัวเลขแรกในบรรทัด
          // ชื่อเรียกอื่นของแผนก เช่น "แผนกช่างไฟฟ้า" = แผนกวิชาช่างไฟฟ้าและเทคนิคพลังงาน ทั้งแผนก (ไม่ใช่แค่ ปวช. ช่างไฟฟ้า)
          const aliases = asksDepartmentTotal && rows.length > 1 && programAliases[program.slug]?.length
            ? ` [ถ้าถามยอดของ "แผนก${programAliases[program.slug].join('" หรือ "แผนก')}" หมายถึงยอดทั้งแผนกนี้ ${overallTotal} คน]`
            : "";
          // ถามยอดทั้งแผนกที่มีหลายสาขา: ตัดยอดแยกระดับออกด้วย — ยังตอบ "แผนกช่างไฟฟ้า" เป็น "ปวช. 120 คน" อยู่
          const detail = asksDepartmentTotal && rows.length > 1 ? "" : `: ${levelText}`;
          return `ยอดรับรวมของสาขา ${program.name} (ยอดรับทั้ง${program.department}) รวมทุกระดับ ${overallTotal} คน${detail}${branches}${aliases}`;
        });
        admissionDetails.push(programTotals.join("\n"));
      }
    }
    admissionDetails.push(
      `คุณสมบัติทั่วไปตามแนวทาง (ยังไม่ใช่ข้อยืนยันจากประกาศฉบับล่าสุด): ${admission.qualifications.join(" / ")}`,
      `เอกสารทั่วไปตามแนวทาง (โปรดยืนยันกับประกาศฉบับล่าสุด): ${admission.documents.join(" / ")}`,
      `ขั้นตอนทั่วไป: ${admission.steps.join(" -> ")}`,
      `สอบถาม: ${admission.contactForAdmission}`,
    );
    if (/ทวิภาคี/.test(normalizedQuery)) {
      admissionDetails.push(
        "ทวิภาคีคือ: รูปแบบการเรียนที่เรียนทฤษฎีในวิทยาลัยสลับกับฝึกปฏิบัติงานจริงในสถานประกอบการ (บริษัท/โรงงาน) ตามข้อตกลงระหว่างวิทยาลัยกับสถานประกอบการ ได้ประสบการณ์ทำงานจริงระหว่างเรียน และได้วุฒิเหมือนหลักสูตรปกติ",
      );
    }
    if (/ค่าเทอม|ค่าใช้จ่าย|ค่าธรรมเนียม|ค่าบำรุง|ค่าลงทะเบียน/.test(normalizedQuery)) {
      // ไม่มีตัวเลขค่าใช้จ่ายในข้อมูล — บอกให้ชัด ไม่งั้นโมเดลเดาตัวเลขหรือตอบว่า "ไม่ได้ระบุในข้อความ"
      admissionDetails.push(
        `ค่าเทอม/ค่าใช้จ่าย: ยังไม่มีข้อมูลในเว็บไซต์ ให้สอบถามงานทะเบียน โทร. ${college.phone}`,
      );
    }
    sections.push(admissionDetails.join("\n"));
  }

  if (asksAboutNews) {
    sections.push(
      // เรียงใหม่ → เก่า และบอกว่าข่าวแรกคือล่าสุด ไม่งั้นโมเดลมักหยิบข่าวรางวัลที่เก่ากว่ามาตอบ "ข่าวล่าสุด"
      `ข่าวประชาสัมพันธ์ (เรียงจากใหม่ไปเก่า ข่าวแรกคือข่าวล่าสุด):\n${[...news]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((item) => `- [${item.date}] ${item.title}: ${item.excerpt}`)
        .join("\n")}`,
      // แยกระดับชาติกับระดับสถานศึกษาเป็นคนละหัวข้อ — ถ้าปนกัน โมเดลมักนับผลระดับสถานศึกษาเป็นรางวัลระดับชาติ
      `รางวัลระดับชาติ (มีทั้งหมด ${achievements.filter((item) => item.level === "national").length} รางวัลเท่านั้น):\n${achievements
        .filter((item) => item.level === "national")
        .map((item) => `- ปีการศึกษา ${item.academicYear}: ${item.skill} (${item.educationLevel}) — ${item.award}`)
        .join("\n")}`,
      `ผลการแข่งขันระดับสถานศึกษา (ภายในวิทยาลัย ไม่ใช่ระดับชาติ):\n${achievements
        .filter((item) => item.level === "school")
        .map((item) => `- ปีการศึกษา ${item.academicYear}: ${item.skill} (${item.educationLevel}) — ${item.award}`)
        .join("\n")}`,
      "ดูผลงานทั้งหมดได้ที่หน้า /achievements",
    );
  }

  if (
    !asksAboutPrograms &&
    !asksAboutTeachers &&
    !asksAboutAdmission &&
    !asksAboutNews &&
    !asksAboutContact &&
    !asksAboutCollege &&
    profileSections.length === 0
  ) {
    sections.push(college.about);
  }

  return sections.join("\n\n");
}
