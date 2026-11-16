// ไอคอนเส้น (lucide-react) แทนอีโมจิทั้งเว็บ ให้ดูเป็นทางการและเป็นชุดเดียวกัน
// ใช้ได้ทั้ง server และ client component
// - <AppIcon emoji="🏆" /> (มีข้อความตามหลังใส่ spaced) แปลงอีโมจิเป็นไอคอน (ข้อมูลในไฟล์ lib ยังเก็บอีโมจิไว้ได้ ไม่ต้องแก้ข้อมูล)
// - <ProgramGlyph slug="automotive" /> ไอคอนประจำสาขา
// อีโมจิที่ยังไม่มีในตาราง จะแสดงอีโมจิเดิม — เพิ่มคู่ใหม่ใน EMOJI_ICONS
import { createElement } from "react";
import {
  Award,
  Backpack,
  BatteryCharging,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  Car,
  ChartColumn,
  CircleCheck,
  CircleHelp,
  CirclePlay,
  Clock,
  CodeXml,
  Cog,
  Compass,
  Cpu,
  DraftingCompass,
  Factory,
  FilePen,
  FileText,
  Flame,
  Gamepad2,
  Globe,
  GraduationCap,
  Hammer,
  Hand,
  HardHat,
  Headphones,
  Hourglass,
  House,
  Info,
  Landmark,
  Laptop,
  Lightbulb,
  Link,
  Lock,
  Mail,
  Map,
  MapPin,
  Medal,
  MessageCircle,
  Mic,
  Microscope,
  MonitorSmartphone,
  Music,
  Newspaper,
  Palette,
  PenLine,
  Pencil,
  Phone,
  Presentation,
  Printer,
  Rocket,
  RotateCcw,
  School,
  ShoppingBag,
  Sigma,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Sun,
  Target,
  ThumbsUp,
  Toolbox,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Turtle,
  User,
  UserRound,
  Users,
  Volume2,
  Wrench,
  Zap,
  ZoomIn,
  type LucideIcon,
} from "lucide-react";

const EMOJI_ICONS: Record<string, LucideIcon> = {
  // รางวัล
  "🏆": Trophy,
  "🥇": Medal,
  "🥈": Medal,
  "🏅": Medal,
  "🎖": Award,
  // การเรียน / สาขา
  "🎓": GraduationCap,
  "👩‍🎓": GraduationCap,
  "📚": BookOpen,
  "🧰": Toolbox,
  "💻": Laptop,
  "📊": ChartColumn,
  "📈": TrendingUp,
  "🖥": MonitorSmartphone,
  "🚗": Car,
  "🎨": Palette,
  "🔋": BatteryCharging,
  "⚙": Cog,
  "🛠": Hammer,
  "🔧": Wrench,
  "⚡": Zap,
  "🤖": Bot,
  "🦾": Cog,
  "📐": DraftingCompass,
  "🏗": HardHat,
  "🌞": Sun,
  "👩‍🏫": Users,
  "💼": Briefcase,
  "🏫": School,
  "🎒": Backpack,
  // แบบทดสอบ
  "🎮": Gamepad2,
  "✏": Pencil,
  "🛍": ShoppingBag,
  "➗": Sigma,
  "🔬": Microscope,
  "🏢": Building2,
  "🏭": Factory,
  "🏪": Store,
  "✋": Hand,
  "🧮": Calculator,
  "💡": Lightbulb,
  "🎤": Presentation,
  "📱": Smartphone,
  "🏠": House,
  "🤔": CircleHelp,
  // การนำทาง / การกระทำ
  "🧭": Compass,
  "📝": FilePen,
  "✍": PenLine,
  "🎯": Target,
  "🧑": UserRound,
  "👤": User,
  "🚀": Rocket,
  "✨": Sparkles,
  "🌟": Star,
  "🔍": ZoomIn,
  "🔄": RotateCcw,
  "🔗": Link,
  "🔒": Lock,
  "🖨": Printer,
  "🐢": Turtle,
  "📰": Newspaper,
  "🏛": Landmark,
  // สถานะ
  "✅": CircleCheck,
  "📄": FileText,
  "🔥": Flame,
  "ℹ": Info,
  "⚠": TriangleAlert,
  "📅": CalendarDays,
  "⏰": Clock,
  "🕒": Clock,
  "⏳": Hourglass,
  "⌛": Hourglass,
  // ติดต่อ
  "☎": Phone,
  "📞": Phone,
  "✉": Mail,
  "📠": Printer,
  "📘": ThumbsUp,
  "💬": MessageCircle,
  "▶": CirclePlay,
  "🎵": Music,
  "🌐": Globe,
  "📍": MapPin,
  "🗺": Map,
  // เสียง
  "🎙": Mic,
  "🎧": Headphones,
  "🔊": Volume2,
};

/** ไอคอนประจำสาขา (ตาม slug) — ใช้แทนอีโมจิของสาขา */
const PROGRAM_ICONS: Record<string, LucideIcon> = {
  "general-education": BookOpen,
  "basic-technical": Toolbox,
  "information-technology": CodeXml,
  accounting: Calculator,
  marketing: TrendingUp,
  "digital-business": MonitorSmartphone,
  automotive: Car,
  machinery: Cog,
  welding: Flame,
  "electrical-power": Zap,
  electronics: Cpu,
  architecture: DraftingCompass,
  civil: HardHat,
};

// ตัด variation selector (U+FE0F) ออก "⚙️" กับ "⚙" จะได้หาเจอเหมือนกัน
const normalize = (emoji: string) => emoji.replace(/️/g, "").trim();

export function iconForEmoji(emoji: string): LucideIcon | undefined {
  return EMOJI_ICONS[normalize(emoji)];
}

type IconProps = { className?: string; strokeWidth?: number };

// ไอคอนมาจากตาราง (ไม่ได้สร้าง component ใหม่ตอน render) จึงใช้ createElement ได้ปลอดภัย
function renderIcon(icon: LucideIcon, className: string, strokeWidth: number) {
  return createElement(icon, {
    "aria-hidden": true,
    focusable: "false",
    strokeWidth,
    className: `inline-block shrink-0 align-[-0.15em] ${className}`,
  });
}

/** แสดงไอคอนแทนอีโมจิ (ไอคอนตกแต่ง ซ่อนจาก screen reader) */
export default function AppIcon({
  emoji,
  className = "h-[1.1em] w-[1.1em]",
  strokeWidth = 2,
  spaced = false,
}: IconProps & {
  emoji: string;
  /** มีข้อความตามหลัง — เว้นระยะไว้ (ช่องว่างในข้อความหายเมื่ออยู่ใน flex) */
  spaced?: boolean;
}) {
  const icon = iconForEmoji(emoji);
  if (!icon) return <span aria-hidden="true">{emoji} </span>;
  return renderIcon(icon, spaced ? `${className} mr-[0.35em]` : className, strokeWidth);
}

/** ไอคอนประจำสาขา ไม่มีใน PROGRAM_ICONS ก็ใช้อีโมจิของสาขาแปลงแทน */
export function ProgramGlyph({ slug, emoji, className = "h-[1.1em] w-[1.1em]", strokeWidth = 1.75 }: IconProps & { slug: string; emoji?: string }) {
  const icon = PROGRAM_ICONS[slug];
  if (!icon) return emoji ? <AppIcon emoji={emoji} className={className} strokeWidth={strokeWidth} /> : null;
  return renderIcon(icon, className, strokeWidth);
}

const LEADING_EMOJI = /^(\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)\s*/u;

/** ข้อความที่ขึ้นต้นด้วยอีโมจิ เช่น "🔥 เปิดรับสมัคร" → ไอคอน + ข้อความ */
export function IconText({ text, className, iconClassName }: { text: string; className?: string; iconClassName?: string }) {
  const match = LEADING_EMOJI.exec(text);
  if (!match || !iconForEmoji(match[1])) return <>{text}</>;
  return (
    <span className={className ?? "inline-flex items-center gap-1.5"}>
      <AppIcon emoji={match[1]} className={iconClassName} />
      {text.slice(match[0].length)}
    </span>
  );
}
