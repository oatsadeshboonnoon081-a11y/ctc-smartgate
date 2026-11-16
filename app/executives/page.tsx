import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { college } from "@/lib/college-data";
import { executives } from "@/lib/organization-data";
import { personnelSummary, workUnits } from "@/lib/staff-directory";
import ScrollReveal from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: `คณะผู้บริหาร | ${college.name}`,
  description: `ทำความรู้จักคณะผู้บริหารและโครงสร้างบุคลากรของ${college.name}`,
};

function PersonCard({
  person,
  director = false,
}: {
  person: (typeof executives)[number];
  director?: boolean;
}) {
  return (
    <article
      className={`relative z-10 flex h-full flex-col items-center rounded-3xl border bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg ${
        director
          ? "border-brand/30 shadow-md ring-4 ring-brand/5"
          : "border-border-subtle"
      }`}
    >
      <div
        className={`relative mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-surface to-blue-100 ${
          director ? "h-40 w-40 sm:h-44 sm:w-44" : "h-36 w-full max-w-[190px]"
        }`}
      >
        {person.photo ? (
          <Image
            src={person.photo}
            alt={`รูป${person.name}`}
            fill
            sizes={director ? "176px" : "190px"}
            className="object-cover object-top"
          />
        ) : (
          <div
            aria-label={`รอเพิ่มรูปของ${person.name}`}
            className="flex h-full w-full flex-col items-center justify-center text-brand/55"
          >
            <svg viewBox="0 0 64 64" className="h-16 w-16" fill="currentColor" aria-hidden="true">
              <circle cx="32" cy="21" r="13" />
              <path d="M8 59c0-13 10-23 24-23s24 10 24 23v2H8z" />
            </svg>
            <span className="mt-2 text-xs font-medium">รอเพิ่มรูป</span>
          </div>
        )}
      </div>

      {director && (
        <span className="mb-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
          ผู้บริหารสูงสุด
        </span>
      )}
      <h2 className="text-base font-bold leading-relaxed text-brand-dark">{person.name}</h2>
      <p className="mt-1 min-h-12 text-sm leading-6 text-brand">{person.title}</p>

      <div className="mt-3 flex w-full flex-col items-center gap-1.5 border-t border-border-subtle pt-3 text-xs text-foreground/70">
        {person.phone && (
          <a className="hover:text-brand hover:underline" href={`tel:${person.phone.replaceAll("-", "")}`}>
            โทร. {person.phone}
          </a>
        )}
        {person.email && (
          <a className="break-all hover:text-brand hover:underline" href={`mailto:${person.email}`}>
            {person.email}
          </a>
        )}
      </div>
    </article>
  );
}

const DIVISIONS = [...new Set(workUnits.map((unit) => unit.division))];

export default function ExecutivesPage() {
  const [director, ...deputies] = executives;

  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-sky-400/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-[32rem] h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <ScrollReveal>
          <header className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold tracking-wide text-brand">รู้จักผู้บริหารและบุคลากร</p>
            <h1 className="mt-2 text-3xl font-bold text-brand-dark sm:text-4xl">
              คณะผู้บริหาร
            </h1>
            <p className="mt-3 text-sm leading-7 text-foreground/65 sm:text-base">
              {college.name} · ผังโครงสร้างบุคลากรและการบริหาร
            </p>
          </header>
        </ScrollReveal>

        <section aria-labelledby="executive-tree-title" className="mt-10 sm:mt-14">
          <h2 id="executive-tree-title" className="sr-only">ผังคณะผู้บริหาร</h2>
          <div className="mx-auto max-w-sm">
            <ScrollReveal>
              <PersonCard person={director} director />
            </ScrollReveal>
          </div>

          <ScrollReveal>
            <div aria-hidden="true" className="organization-tree-stem mx-auto h-10 w-px bg-brand/30" />
          </ScrollReveal>
          <div className="organization-tree-branch">
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
              {deputies.map((person, index) => (
                <ScrollReveal key={person.name} className="h-full" delay={index * 90}>
                  <PersonCard person={person} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="staff-tree-title" className="mx-auto mt-14 max-w-5xl sm:mt-20">
          <ScrollReveal>
            <div className="mx-auto max-w-sm rounded-2xl border border-brand/20 bg-white px-5 py-4 text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">ลำดับถัดไป</p>
              <h2 id="staff-tree-title" className="mt-1 text-lg font-bold text-brand-dark">
                หัวหน้างานแต่ละฝ่าย
              </h2>
            </div>
            <div aria-hidden="true" className="mx-auto h-8 w-px bg-brand/30" />
          </ScrollReveal>

          {/* หัวหน้างานตามคำสั่งปฏิบัติงานปีการศึกษา 2569 (lib/staff-directory.ts) — แทนกล่อง "รอข้อมูลเพิ่มเติม" เดิม */}
          <div className="grid gap-4 sm:grid-cols-2">
            {DIVISIONS.map((division, index) => (
              <ScrollReveal key={division} className="h-full" delay={index * 90}>
                <article className="h-full rounded-2xl border border-border-subtle bg-white p-5 shadow-sm">
                  <h3 className="font-bold text-brand-dark">{division}</h3>
                  <ul className="mt-3 divide-y divide-border-subtle text-sm">
                    {workUnits
                      .filter((unit) => unit.division === division)
                      .map((unit) => (
                        <li key={unit.name} className="py-2">
                          <p className="font-semibold text-brand">{unit.name}</p>
                          <p className="text-foreground/75">หัวหน้างาน {unit.head ?? "–"}</p>
                        </li>
                      ))}
                  </ul>
                </article>
              </ScrollReveal>
            ))}
          </div>
          <p className="mt-4 text-center text-xs leading-6 text-foreground/60">
            ตามคำสั่งปฏิบัติงานประจำปีการศึกษา 2569 · บุคลากรทั้งหมด {personnelSummary.total.toLocaleString("th-TH")} คน (ข้อมูล ณ {personnelSummary.asOf}) ·{" "}
            <Link href="/teachers" className="font-semibold text-sky-300 hover:underline">
              ดูครูทุกแผนก
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
