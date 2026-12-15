import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import HoverSound from "@/components/HoverSound";
import VoiceChatLauncher from "@/components/VoiceChatLauncher";
import SiteMotion from "@/components/SiteMotion";
import SleepMode from "@/components/SleepMode";
import { college, programs } from "@/lib/college-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ลิงก์สาธารณะถาวรของเว็บ (Tailscale Funnel) — ใช้สร้าง URL เต็มของรูปตัวอย่างเวลาแชร์ลิงก์ใน LINE/Facebook
// หน้าเว็บส่วนใหญ่สร้างไว้ตอน build จึงกำหนดเป็นค่าคงที่ (env ตอนรันใช้กับหน้าที่สร้างไว้แล้วไม่ได้)
const SITE_URL = "https://ctc-smartgate.tailb04455.ts.net";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${college.name} | ${college.englishName}`,
  description: college.tagline,
  openGraph: {
    title: `${college.name} | ${college.englishName}`,
    description: college.tagline,
    images: ["/college-logo.png"],
  },
};

// เปิดโหมดเต็มรูปแบบ (100%) เป็นค่าเริ่มต้น — ปิดการลดระดับเป็น Lite อัตโนมัติ
// ผู้ใช้ยังเลือกเปิด/ปิดโหมด Lite เองได้ผ่านปุ่มท้ายหน้า หรือ ?lite=1 / ?lite=0 (จำไว้ใน localStorage)
const LITE_MODE_SCRIPT = `(function(){try{var d=document.documentElement,s=null,m=location.search.match(/[?&]lite=(0|1)/);
try{if(m){localStorage.setItem('ctc-lite',m[1]);}s=localStorage.getItem('ctc-lite');sessionStorage.removeItem('ctc-lite-auto');}catch(e){}
if(s==='1'){d.className+=' lite';}
}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LITE_MODE_SCRIPT }} />
        {/* เครื่องที่รัน JavaScript ไม่ได้: ซ่อนปุ่มที่ต้องใช้ JS (แชท AI, คุยด้วยเสียง) */}
        <noscript dangerouslySetInnerHTML={{ __html: "<style>.js-only{display:none!important}</style>" }} />
      </head>
      <body className="new-year-theme flex min-h-full flex-col">
        <div className="new-year-snowfall print:hidden" aria-hidden="true" />
        <HoverSound />
        <Navbar
          collegeName={college.name}
          collegeEnglishName={college.englishName}
          programLinks={programs.map((program) => ({
            href: `/programs/${program.slug}`,
            label: program.name,
            emoji: program.emoji,
          }))}
        />
        <SiteMotion />
        <main id="site-main" className="new-year-main flex-1">
          {children}
        </main>
        <Footer />
        <div className="js-only">
          <VoiceChatLauncher />
          <ChatWidgetLoader />
          <SleepMode />
        </div>
      </body>
    </html>
  );
}
