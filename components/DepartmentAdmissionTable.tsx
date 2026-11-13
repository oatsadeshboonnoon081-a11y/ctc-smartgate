import {
  getProgramAdmissionRows,
  getProgramAdmissions,
  type Program,
} from "@/lib/college-data";
import AppIcon from "@/components/AppIcon";

function formatNumber(value: number) {
  return value.toLocaleString("th-TH");
}

export default function DepartmentAdmissionTable({ program }: { program: Program }) {
  const rows = getProgramAdmissionRows(program);
  const admissions = getProgramAdmissions(program);

  return (
    <section
      aria-labelledby="admission-quota-heading"
      className="rounded-3xl border border-border-subtle bg-white p-6 sm:p-8"
    >
      <h2 id="admission-quota-heading" className="text-lg font-bold text-brand-dark">
        <AppIcon emoji="📊" spaced /> จำนวนรับสมัครรอบโควตา ปีการศึกษา 2570
      </h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-foreground/70">
          ไม่เปิดรับในปัจจุบันตามร่างประกาศรับสมัครปีการศึกษา 2570
        </p>
      ) : (
        <>
          <div className="mt-3 space-y-4">
            {admissions.map(({ level }) => {
              const levelRows = rows.filter((row) => row.level === level);
              if (!levelRows.length) {
                return (
                  <p key={level} className="text-sm text-foreground/70">
                    {level}: ไม่เปิดรับในปัจจุบัน
                  </p>
                );
              }

              const isHigherVocational = level === "ปวส.";
              const total = levelRows.reduce(
                (sum, row) => sum + row.regular + row.dual + row.m6Regular + row.m6Dual,
                0,
              );

              return (
                <div key={level}>
                  <h3 className="font-semibold text-brand-dark">{level} · เปิดรับ {formatNumber(total)} คน</h3>
                  {/* มือถือ: การ์ดต่อสาขา ไม่ต้องเลื่อนซ้ายขวา */}
                  <ul className="mt-2 space-y-2 sm:hidden">
                    {levelRows.map((row) => {
                      const rowTotal = row.regular + row.dual + row.m6Regular + row.m6Dual;
                      const cells = isHigherVocational
                        ? [
                            { label: "จบ ปวช. · ปกติ", value: row.regular },
                            { label: "จบ ปวช. · ทวิภาคี", value: row.dual },
                            { label: "จบ ม.6 · ปกติ", value: row.m6Regular },
                            { label: "จบ ม.6 · ทวิภาคี", value: row.m6Dual },
                          ]
                        : [
                            { label: "ปกติ", value: row.regular },
                            { label: "ทวิภาคี", value: row.dual },
                          ];
                      return (
                        <li key={row.programName} className="rounded-xl border border-border-subtle bg-surface/60 p-4">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="font-semibold leading-6 text-brand-dark">{row.programName}</p>
                            <p className="shrink-0 text-sm font-bold tabular-nums text-accent">
                              รวม {formatNumber(rowTotal)} คน
                            </p>
                          </div>
                          <dl className="mt-3 grid grid-cols-2 gap-2">
                            {cells.map((cell) => (
                              <div
                                key={cell.label}
                                className={`rounded-lg px-3 py-2 ${cell.value ? "bg-white/5" : "bg-white/[0.02] opacity-55"}`}
                              >
                                <dt className="text-xs text-foreground/60">{cell.label}</dt>
                                <dd className="mt-0.5 text-lg font-bold tabular-nums text-brand-dark">
                                  {cell.value ? formatNumber(cell.value) : "–"}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </li>
                      );
                    })}
                  </ul>
                  {/* แท็บเล็ต/คอม: ตารางเต็ม */}
                  <div className="mt-2 hidden overflow-x-auto rounded-xl border border-border-subtle sm:block">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-surface text-xs font-semibold text-foreground/75">
                        <tr>
                          <th scope="col" className="px-4 py-3">สาขาวิชา</th>
                          <th scope="col" className="px-3 py-3 text-right">{isHigherVocational ? "ปวช. ปกติ" : "ปกติ"}</th>
                          <th scope="col" className="px-3 py-3 text-right">{isHigherVocational ? "ปวช. ทวิภาคี" : "ทวิภาคี"}</th>
                          {isHigherVocational && (
                            <>
                              <th scope="col" className="px-3 py-3 text-right">ม.6 ปกติ</th>
                              <th scope="col" className="px-3 py-3 text-right">ม.6 ทวิภาคี</th>
                            </>
                          )}
                          <th scope="col" className="px-4 py-3 text-right">รวม</th>
                        </tr>
                      </thead>
                      <tbody>
                        {levelRows.map((row) => {
                          const rowTotal = row.regular + row.dual + row.m6Regular + row.m6Dual;
                          return (
                            <tr key={row.programName} className="border-t border-border-subtle">
                              <th scope="row" className="px-4 py-3 font-medium text-brand-dark">{row.programName}</th>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(row.regular)}</td>
                              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(row.dual)}</td>
                              {isHigherVocational && (
                                <>
                                  <td className="px-3 py-3 text-right tabular-nums">{formatNumber(row.m6Regular)}</td>
                                  <td className="px-3 py-3 text-right tabular-nums">{formatNumber(row.m6Dual)}</td>
                                </>
                              )}
                              <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatNumber(rowTotal)} คน</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      <p className="mt-4 text-xs leading-5 text-foreground/60">
        ที่มา: ร่างประกาศรับสมัครรอบโควตา ปีการศึกษา 2570 ลงวันที่ 3 พฤศจิกายน 2569
        จำนวนเป็นยอดตามประกาศ ไม่ใช่จำนวนที่นั่งคงเหลือ
      </p>
    </section>
  );
}
