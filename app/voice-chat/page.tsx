import type { Metadata } from "next";
import { college } from "@/lib/college-data";
import VoiceChatPage from "@/components/VoiceChatPage";

export const metadata: Metadata = {
  title: `แชตด้วยเสียง | ${college.name}`,
  description: `พูดคุยสอบถามข้อมูล${college.name} พร้อมดูผลลัพธ์ที่เกี่ยวข้อง`,
};

export default function VoiceChatRoute() {
  return <VoiceChatPage />;
}
