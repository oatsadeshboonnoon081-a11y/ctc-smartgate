import Link from "next/link";
import ApplicationPrintSheet from "@/components/ApplicationPrintSheet";
import { notFound, redirect } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { isAuthenticated } from "@/lib/auth";
import { getApplicationById } from "@/lib/db";

// ห้าม cache/prerender — ต้องเช็ก cookie และดึงข้อมูลล่าสุดทุกครั้ง
export const dynamic = "force-dynamic";

export default async function AdminApplicationDetailPage(
  props: PageProps<"/admin/applications/[id]">,
) {
  if (!(await isAuthenticated())) {
    redirect("/admin/login");
  }

  const { id } = await props.params;
  const application = await getApplicationById(Number(id));
  if (!application) notFound();

  const a = application;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link href="/admin" className="text-sm font-semibold text-brand hover:underline">
          ← กลับไปรายชื่อผู้สมัคร
        </Link>
        <PrintButton />
      </div>

      <ApplicationPrintSheet application={a} />
    </div>
  );
}
