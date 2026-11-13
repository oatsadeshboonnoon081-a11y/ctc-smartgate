import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import HoverSound from "@/components/HoverSound";
import VoiceChatLauncher from "@/components/VoiceChatLauncher";
import NewYearBanner from "@/components/NewYearBanner";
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

// เปิดโหมด Lite ก่อนหน้าเว็บแสดงผล เมื่อเป็นเบราว์เซอร์เก่า (ไม่รองรับ aspect-ratio ≈ ก่อน Chrome 88),
// เครื่อง RAM น้อย/CPU น้อย, ตั้งค่าลดการเคลื่อนไหว หรือเปิดโหมดประหยัดข้อมูล
// หรือเน็ตช้า (2G) — ถ้ายังไม่เข้าเงื่อนไข จะวัดเฟรมเรต 2 วินาทีหลังโหลดเสร็จ ถ้าต่ำกว่า ~20 fps เปิด Lite ให้เอง
// (จำผลอัตโนมัติไว้แค่ใน sessionStorage) ผู้ใช้บังคับเองได้ด้วย ?lite=1 หรือ ?lite=0 (จำไว้ใน localStorage)
// เขียนแบบ ES5 ให้รันบนเครื่องเก่าได้
const LITE_MODE_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,s=null,m=location.search.match(/[?&]lite=(0|1)/);
try{if(m){localStorage.setItem('ctc-lite',m[1]);}s=localStorage.getItem('ctc-lite');}catch(e){}
var lite;if(s==='1'){lite=true;}else if(s==='0'){lite=false;}else{
var old=!(window.CSS&&CSS.supports&&CSS.supports('aspect-ratio','1 / 1'));
var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var c=n.connection||{};
lite=old||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||rm||c.saveData||/(^|-)2g$/.test(c.effectiveType||'');
if(!lite){try{lite=sessionStorage.getItem('ctc-lite-auto')==='1';}catch(e){}}}
if(lite){d.className+=' lite';}
if(!lite&&s===null&&window.requestAnimationFrame){window.addEventListener('load',function(){setTimeout(function(){
if(document.visibilityState&&document.visibilityState!=='visible'){return;}
var frames=0,start=0;function tick(t){if(!start){start=t;}frames++;if(t-start<2000){requestAnimationFrame(tick);return;}
if(document.visibilityState&&document.visibilityState!=='visible'){return;}
if(frames<40){d.className+=' lite';try{sessionStorage.setItem('ctc-lite-auto','1');}catch(e){}}}
requestAnimationFrame(tick);},1000);});}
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
        <NewYearBanner />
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
