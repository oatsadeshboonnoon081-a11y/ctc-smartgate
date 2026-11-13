"use client";

import { IconText } from "@/components/AppIcon";

export default function PrintButton({ label = "🖨️ พิมพ์ / บันทึก PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 print:hidden"
    >
      <IconText text={label} />
    </button>
  );
}
