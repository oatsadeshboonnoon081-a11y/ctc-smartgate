"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { DepartmentTeacher } from "@/lib/college-data";
import AppIcon from "@/components/AppIcon";

export default function DepartmentTeachers({
  department,
  teachers,
}: {
  department: string;
  teachers: DepartmentTeacher[];
}) {
  const [selectedTeacher, setSelectedTeacher] = useState<DepartmentTeacher | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedTeacher && !dialog.open) {
      dialog.showModal();
    } else if (!selectedTeacher && dialog.open) {
      dialog.close();
    }
  }, [selectedTeacher]);

  if (teachers.length === 0) {
    return (
      <div className="mt-5 flex items-center gap-4 rounded-2xl border border-dashed border-brand/20 bg-surface/70 p-5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
        >
          <AppIcon emoji="👩‍🏫" />
        </span>
        <div>
          <p className="font-semibold text-brand-dark">กำลังรวบรวมข้อมูลครูประจำแผนก</p>
          <p className="mt-1 text-sm leading-6 text-foreground/65">
            รายชื่อและรูปภาพครูผู้สอนจะเพิ่มในภายหลัง
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ul className="mt-6 grid grid-cols-2 justify-items-center gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
        {teachers.map((teacher) => (
          <li key={teacher.email ?? teacher.name} className="w-full max-w-[240px]">
            <button
              type="button"
              onClick={() => setSelectedTeacher(teacher)}
              aria-haspopup="dialog"
              aria-label={`ดูประวัติส่วนตัว ${teacher.name}`}
              className="group block h-full w-full rounded-2xl border border-border-subtle bg-white p-3 text-center shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-brand/20 hover:shadow-xl hover:shadow-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transform-none motion-reduce:transition-none sm:rounded-3xl sm:p-4"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface sm:rounded-2xl">
                {teacher.photo ? (
                  <Image
                    src={teacher.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
                    className={`object-cover transition-transform duration-500 motion-reduce:transition-none ${
                      teacher.photoZoomedOut
                        ? "scale-[0.82] group-hover:scale-[0.86]"
                        : "group-hover:scale-[1.04]"
                    }`}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-brand/35">
                    <svg viewBox="0 0 64 64" className="h-16 w-16" fill="currentColor" aria-hidden="true">
                      <circle cx="32" cy="21" r="13" />
                      <path d="M8 59c0-13 10-23 24-23s24 10 24 23v2H8z" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="flex min-h-28 flex-col items-center px-1 pb-1 pt-4">
                {teacher.role && (
                  <span className="mb-1.5 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold leading-5 text-[#10233e] sm:text-xs">
                    {teacher.role}
                  </span>
                )}
                <h3 className="text-sm font-bold leading-6 text-brand-dark sm:text-base">{teacher.name}</h3>
                <p className="mt-1 text-xs font-semibold leading-5 text-brand sm:text-sm">{teacher.title}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setSelectedTeacher(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-3xl border border-white/60 bg-white p-0 text-foreground shadow-2xl backdrop:bg-brand-dark/60 backdrop:backdrop-blur-sm"
      >
        {selectedTeacher && (
          <div className="relative p-6 sm:p-8">
            <button
              type="button"
              autoFocus
              aria-label="ปิดหน้าต่างรายละเอียด"
              onClick={() => dialogRef.current?.close()}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-xl text-brand-dark transition-colors hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              ×
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="relative h-32 w-32 overflow-hidden rounded-3xl bg-surface shadow-lg ring-4 ring-brand/5 sm:h-40 sm:w-40">
                {selectedTeacher.photo ? (
                  <Image
                    src={selectedTeacher.photo}
                    alt={`รูป${selectedTeacher.name}`}
                    fill
                    sizes="160px"
                    className={`object-cover ${selectedTeacher.photoZoomedOut ? "scale-[0.82]" : ""}`}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-brand/50">
                    <svg viewBox="0 0 64 64" className="h-16 w-16" fill="currentColor" aria-hidden="true">
                      <circle cx="32" cy="21" r="13" />
                      <path d="M8 59c0-13 10-23 24-23s24 10 24 23v2H8z" />
                    </svg>
                  </div>
                )}
              </div>
              <p className="mt-5 text-sm font-semibold text-brand">
                {selectedTeacher.role ? `${selectedTeacher.role} · ${department}` : department}
              </p>
              <h2 id={titleId} className="mt-2 text-2xl font-bold leading-relaxed text-brand-dark">
                {selectedTeacher.name}
              </h2>
              <p className="mt-2 rounded-full bg-brand/5 px-4 py-2 text-sm font-semibold leading-6 text-brand">
                {selectedTeacher.title}
              </p>
            </div>

            {(selectedTeacher.affiliation || selectedTeacher.phone || selectedTeacher.email) && (
              <dl className="mt-6 space-y-4 rounded-2xl bg-surface p-5 text-left">
                {selectedTeacher.affiliation && (
                  <div>
                    <dt className="text-xs font-semibold text-foreground/55">สังกัด</dt>
                    <dd className="mt-1 text-sm leading-6 text-foreground/80">{selectedTeacher.affiliation}</dd>
                  </div>
                )}
                {selectedTeacher.phone && (
                  <div>
                    <dt className="text-xs font-semibold text-foreground/55">โทรศัพท์</dt>
                    <dd className="mt-1 text-sm">
                      <a
                        href={`tel:${selectedTeacher.phone.replaceAll("-", "")}`}
                        className="font-medium text-brand hover:underline"
                      >
                        {selectedTeacher.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {selectedTeacher.email && (
                  <div>
                    <dt className="text-xs font-semibold text-foreground/55">อีเมล</dt>
                    <dd className="mt-1 break-all text-sm">
                      <a href={`mailto:${selectedTeacher.email}`} className="font-medium text-brand hover:underline">
                        {selectedTeacher.email}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
