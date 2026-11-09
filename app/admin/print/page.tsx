import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ApplicationPrintSheet from "@/components/ApplicationPrintSheet";
import PrintButton from "@/components/PrintButton";
import { isAuthenticated } from "@/lib/auth";
import { college } from "@/lib/college-data";
import { listApplications } from "@/lib/db";

export const metadata: Metadata = {
  title: `พิมพ์ใบสมัคร PDF | ${college.name}`,
};

export const dynamic = "force-dynamic";

export default async function AdminPrintApplicationsPage() {
  if (!(await isAuthenticated())) {
    redirect("/admin/login");
  }

  const applications = await listApplications();

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <Link href="/admin" className="text-sm font-semibold text-brand hover:underline">
            ← กลับไปรายชื่อผู้สมัคร
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-brand-dark">พิมพ์ใบสมัครเป็น PDF</h1>
          <p className="mt-1 text-sm text-foreground/65">
            {applications.length
              ? `เตรียมใบสมัคร ${applications.length} รายการ — เลือก “บันทึกเป็น PDF” ในหน้าต่างพิมพ์`
              : "ยังไม่มีข้อมูลผู้สมัคร"}
          </p>
        </div>
        {applications.length > 0 && <PrintButton label="⬇️ บันทึก PDF / พิมพ์ทั้งหมด" />}
      </div>

      {applications.length > 0 ? (
        <div className="space-y-6 print:space-y-0">
          {applications.map((application) => (
            <ApplicationPrintSheet key={application.id} application={application} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-white p-8 text-center text-foreground/60 print:hidden">
          ยังไม่มีใบสมัครให้พิมพ์
        </div>
      )}
    </main>
  );
}
