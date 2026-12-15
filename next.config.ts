import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["voip-event-fraser-advertise.trycloudflare.com"],
  output: process.env.VERCEL || process.env.RENDER ? undefined : "standalone",
  async redirects() {
    return [
      // แผนกที่รวมกันแล้ว — ลิงก์/QR เดิมพาไปหน้าแผนกใหม่
      // แผนกก่อสร้างรวมเข้ากับแผนกโยธาแล้ว (แผนกวิชาโยธาและช่างก่อสร้าง)
      { source: "/programs/construction", destination: "/programs/civil", permanent: true },
      // แผนกเมคคาทรอนิกส์และหุ่นยนต์รวมเข้ากับแผนกอิเล็กทรอนิกส์แล้ว (แผนกวิชาอิเล็กทรอนิกส์และเมคคาทรอนิกส์)
      { source: "/programs/mechatronics", destination: "/programs/electronics", permanent: true },
      // แผนกเทคโนโลยีพลังงานรวมเข้ากับแผนกไฟฟ้าแล้ว (แผนกวิชาช่างไฟฟ้าและเทคนิคพลังงาน)
      { source: "/programs/energy-technology", destination: "/programs/electrical-power", permanent: true },
      // สาขายานยนต์ไฟฟ้า และตัวถังและสีรถยนต์ รวมเข้าแผนกช่างยนต์แล้ว (ภาพรับสมัคร 2570)
      { source: "/programs/electric-vehicle", destination: "/programs/automotive", permanent: true },
      { source: "/programs/auto-body-paint", destination: "/programs/automotive", permanent: true },
    ];
  },
};

export default nextConfig;
