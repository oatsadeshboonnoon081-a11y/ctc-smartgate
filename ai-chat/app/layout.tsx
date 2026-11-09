import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "แชตกับน้องเทคนิค | วิทยาลัยเทคนิคชัยภูมิ",
  description: "สอบถามข้อมูลวิทยาลัยเทคนิคชัยภูมิกับผู้ช่วย AI",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
