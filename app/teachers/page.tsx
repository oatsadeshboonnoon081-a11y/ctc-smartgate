import type { Metadata } from "next";
import Link from "next/link";
import DepartmentTeachers from "@/components/DepartmentTeachers";
import PageHeader from "@/components/PageHeader";
import ProgramIcon from "@/components/ProgramIcon";
import { college, programGroups, supportDepartments, type DepartmentTeacher } from "@/lib/college-data";
import AppIcon, { ProgramGlyph } from "@/components/AppIcon";

export const metadata: Metadata = {
  title: `ครูและบุคลากร | ${college.name}`,
  description: `รายชื่อครูและบุคลากรทุกแผนกวิชาของ${college.name}`,
};

type DepartmentSection = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  teachers: DepartmentTeacher[];
  href?: string;
};

const sectionGroups: { id: string; name: string; sections: DepartmentSection[] }[] = [
  ...programGroups.map((group) => ({
    id: group.id,
    name: group.name,
    sections: group.programs.map((program) => ({
      id: program.slug,
      name: program.department,
      emoji: program.emoji,
      description: program.description,
      teachers: program.teachers ?? [],
      href: `/programs/${program.slug}`,
    })),
  })),
  {
    id: "support",
    name: "แผนกวิชาพื้นฐาน",
    sections: supportDepartments.map((department) => ({
      id: department.slug,
      name: department.name,
      emoji: department.emoji,
      description: department.description,
      teachers: department.teachers,
    })),
  },
];

// ครูบางท่านอยู่หลายแผนก จึงนับจากชื่อไม่ให้ซ้ำ
const uniqueTeacherCount = new Set(
  sectionGroups.flatMap((group) => group.sections.flatMap((section) => section.teachers.map((t) => t.name))),
).size;
const departmentCount = sectionGroups.reduce((total, group) => total + group.sections.length, 0);

export default function TeachersPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="รู้จักครูผู้สอน"
        title="ครูและบุคลากร"
        description={`ครูผู้สอน ${uniqueTeacherCount} ท่าน จาก ${departmentCount} แผนกวิชา พร้อมดูแลและถ่ายทอดทักษะวิชาชีพให้ผู้เรียนทุกคน`}
      >
        <Link
          href="/executives"
          className="button-motion rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
        >
          <AppIcon emoji="🏛️" spaced /> ดูคณะผู้บริหาร
        </Link>
      </PageHeader>

      <nav aria-label="ไปยังแผนกวิชา" className="mt-10 space-y-4 rounded-3xl border border-border-subtle bg-surface/60 p-5 sm:p-6">
        {sectionGroups.map((group) => (
          <div key={group.id}>
            <p className="text-xs font-bold tracking-wide text-accent">{group.name}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {group.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-foreground/85 transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    <ProgramGlyph slug={section.id} emoji={section.emoji} />
                    {section.name.replace("แผนกวิชา", "")}
                    <span className="text-foreground/50">· {section.teachers.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {sectionGroups.map((group) => (
        <section key={group.id} aria-labelledby={`group-${group.id}`} className="mt-14">
          <h2 id={`group-${group.id}`} className="flex items-center gap-3 text-xl font-bold text-brand-dark sm:text-2xl">
            <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-accent" />
            {group.name}
          </h2>

          <div className="mt-6 space-y-6">
            {group.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="cv-auto scroll-mt-24 rounded-3xl border border-border-subtle bg-surface/40 p-5 sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <ProgramIcon
                      slug={section.id}
                      emoji={section.emoji}
                      size={48}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl"
                    />
                    <div>
                      <h3 id={`${section.id}-title`} className="text-lg font-bold text-brand-dark sm:text-xl">
                        {section.name}
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm leading-6 text-foreground/65">{section.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
                      {section.teachers.length} ท่าน
                    </span>
                    {section.href && (
                      <Link href={section.href} className="text-sm font-semibold text-sky-300 hover:underline">
                        ดูสาขา →
                      </Link>
                    )}
                  </div>
                </div>
                <DepartmentTeachers department={section.name} teachers={section.teachers} />
              </section>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
