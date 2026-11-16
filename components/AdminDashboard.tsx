import { admissionQuotaRows, getAdmissionQuotaTotals, programs, type AdmissionLevel } from "@/lib/college-data";
import type { ApplicationStats } from "@/lib/db";

/*
 * แดชบอร์ดสรุปผู้สมัคร (หน้า /admin) — render ฝั่ง server ล้วน
 * - ตัวเลขรวม: stat tile
 * - ผู้สมัคร vs จำนวนรับรายสาขา: แท่งแนวนอนสีเดียว (ฟ้า) + ป้ายสถานะมีไอคอน/ข้อความ (ไม่ใช้สีอย่างเดียว)
 * - รายวัน 14 วัน: แท่งแนวตั้งสีเดียว ชี้เพื่อดูตัวเลข (title) และมีตารางข้อมูลให้เปิดดู
 * สีแท่ง #7dd3fc ตรวจ contrast กับพื้น #152d4b แล้ว = 8.35 (เกณฑ์ ≥ 3)
 */

const LEVELS: AdmissionLevel[] = ["ปวช.", "ปวส."];
const THAI_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

function shortThaiDate(iso: string) {
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${THAI_MONTHS[month - 1]}`;
}

type Status = { icon: string; label: string; className: string } | null;

function quotaStatus(applied: number, quota: number): Status {
  if (quota <= 0) return null;
  const ratio = applied / quota;
  if (ratio >= 1) return { icon: "⛔", label: "เต็ม/เกินจำนวนรับ", className: "bg-orange-400/20 text-orange-200 ring-orange-300/40" };
  if (ratio >= 0.8) return { icon: "⚠️", label: "ใกล้เต็ม", className: "bg-accent/15 text-accent ring-accent/40" };
  return null;
}

function programRows(level: AdmissionLevel, stats: ApplicationStats) {
  return programs
    .map((program) => {
      const quota = admissionQuotaRows
        .filter((row) => row.level === level && row.programSlug === program.slug)
        .reduce((sum, row) => sum + row.regular + row.dual + row.m6Regular + row.m6Dual, 0);
      const applied = stats.byProgram[`${level}|${program.name}`] ?? 0;
      return { program, quota, applied };
    })
    .filter((row) => row.quota > 0 || row.applied > 0)
    .sort((a, b) => b.applied / Math.max(b.quota, 1) - a.applied / Math.max(a.quota, 1) || b.applied - a.applied);
}

export default function AdminDashboard({ stats }: { stats: ApplicationStats }) {
  const maxDaily = Math.max(1, ...stats.daily.map((day) => day.count));
  const last7 = stats.daily.slice(-7).reduce((sum, day) => sum + day.count, 0);

  return (
    <section aria-labelledby="dashboard-heading" className="mt-6 space-y-6">
      <h2 id="dashboard-heading" className="sr-only">สรุปภาพรวมผู้สมัคร</h2>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "ผู้สมัครทั้งหมด", value: stats.total },
          { label: "สมัครวันนี้", value: stats.today },
          ...LEVELS.map((level) => ({
            label: `${level} (จากที่รับ ${getAdmissionQuotaTotals(level).total.toLocaleString("th-TH")})`,
            value: stats.byLevel[level] ?? 0,
          })),
        ].map((tile) => (
            <div key={tile.label} className="rounded-2xl border border-border-subtle bg-surface/60 p-4">
              <dt className="text-xs font-semibold text-foreground/60">{tile.label}</dt>
              <dd className="mt-1 text-3xl font-extrabold text-brand-dark tabular-nums">{tile.value.toLocaleString("th-TH")}</dd>
            </div>
          ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          {LEVELS.map((level) => {
            const rows = programRows(level, stats);
            const applied = stats.byLevel[level] ?? 0;
            const quota = getAdmissionQuotaTotals(level).total;
            return (
              <figure key={level} className="rounded-2xl border border-border-subtle bg-surface/40 p-5">
                <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-bold text-brand-dark">ผู้สมัครเทียบจำนวนรับ · {level}</span>
                  <span className="text-xs text-foreground/60 tabular-nums">
                    รวม {applied.toLocaleString("th-TH")} / {quota.toLocaleString("th-TH")} คน
                  </span>
                </figcaption>
                <ul className="mt-4 space-y-3">
                  {rows.map(({ program, quota: programQuota, applied: programApplied }) => {
                    const ratio = programQuota > 0 ? Math.min(1, programApplied / programQuota) : 1;
                    const status = quotaStatus(programApplied, programQuota);
                    return (
                      <li key={program.slug} title={`${program.name}: สมัคร ${programApplied} จากที่รับ ${programQuota} คน`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="text-foreground/85">
                            <span aria-hidden="true">{program.emoji} </span>
                            {program.name}
                          </span>
                          <span className="flex items-center gap-2">
                            {status && (
                              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${status.className}`}>
                                <span aria-hidden="true">{status.icon} </span>
                                {status.label}
                              </span>
                            )}
                            <span className="text-xs text-foreground/70 tabular-nums">
                              {programApplied} / {programQuota || "—"}
                            </span>
                          </span>
                        </div>
                        {/* แท่ง: พื้นราง = จำนวนรับ, แท่งฟ้า = ผู้สมัคร (ปลายมน 4px) */}
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded bg-white/10" aria-hidden="true">
                          <div className="h-full rounded bg-[#7dd3fc]" style={{ width: `${Math.max(ratio * 100, programApplied > 0 ? 2 : 0)}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </figure>
            );
          })}
        </div>

        <figure className="h-fit rounded-2xl border border-border-subtle bg-surface/40 p-5">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-bold text-brand-dark">ผู้สมัครรายวัน · {stats.daily.length} วันล่าสุด</span>
            <span className="text-xs text-foreground/60">ชี้ที่แท่งเพื่อดูจำนวน</span>
          </figcaption>
          <div className="mt-5 flex h-44 items-end gap-[2px] border-b border-white/15" role="img" aria-label={`ผู้สมัครรายวัน ${stats.daily.length} วันล่าสุด รวม ${stats.daily.reduce((s, d) => s + d.count, 0)} คน`}>
            {stats.daily.map((day) => (
              <div
                key={day.date}
                title={`${shortThaiDate(day.date)}: ${day.count} คน`}
                className="group relative flex h-full flex-1 items-end"
              >
                <div
                  className="w-full rounded-t bg-[#7dd3fc] transition-opacity group-hover:opacity-80"
                  style={{ height: day.count > 0 ? `${Math.max((day.count / maxDaily) * 100, 3)}%` : "0" }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-foreground/55">
            <span>{shortThaiDate(stats.daily[0]?.date ?? "")}</span>
            <span>วันนี้</span>
          </div>
          <p className="mt-2 text-xs text-foreground/60">
            7 วันล่าสุด {last7.toLocaleString("th-TH")} คน · สูงสุด {Math.max(0, ...stats.daily.map((day) => day.count))} คน/วัน
          </p>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-xs font-semibold text-sky-300">ดูเป็นตาราง</summary>
            <table className="mt-2 w-full text-xs">
              <thead>
                <tr className="text-left text-foreground/60">
                  <th className="py-1 font-semibold">วันที่</th>
                  <th className="py-1 text-right font-semibold">ผู้สมัคร</th>
                </tr>
              </thead>
              <tbody>
                {[...stats.daily].reverse().map((day) => (
                  <tr key={day.date} className="border-t border-white/10">
                    <td className="py-1 text-foreground/80">{shortThaiDate(day.date)}</td>
                    <td className="py-1 text-right tabular-nums text-foreground/80">{day.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </figure>
      </div>
    </section>
  );
}
