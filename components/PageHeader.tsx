import type { ReactNode } from "react";

// หัวข้อหน้าแบบเดียวกันทุกหน้า: ป้ายเล็กด้านบน หัวข้อใหญ่ เส้นทอง และคำอธิบาย
export default function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-3xl text-center">
      <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-bold tracking-wide text-accent">
        <span aria-hidden="true">✦</span>
        {eyebrow}
      </p>
      <h1 className="mt-4 text-3xl font-extrabold leading-tight text-brand-dark sm:text-4xl">{title}</h1>
      <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-16 rounded-full bg-gradient-to-r from-accent via-sky-300 to-brand-light" />
      {description && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-foreground/70 sm:text-base">{description}</p>
      )}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </header>
  );
}
