import Image from "next/image";
import Link from "next/link";
import AchievementImage from "@/components/AchievementImage";
import { AdmissionCountdownBanner } from "@/components/AdmissionCountdown";
import HomeVideo from "@/components/HomeVideo";
import ProgramIcon from "@/components/ProgramIcon";
import { HomeSlideshow, ProgramPromoThumb } from "@/components/ProgramPromo";
import ScrollReveal from "@/components/ScrollReveal";
import WelcomePopup from "@/components/WelcomePopup";
import { Armchair, Briefcase, GraduationCap } from "lucide-react";
import { admission, admissionQuotaRows, college, getAdmissionQuotaTotals, programs } from "@/lib/college-data";
import AppIcon from "@/components/AppIcon";

const FEATURED_PROGRAMS = programs.slice(0, 4);

// ตัวเลขใต้วิดีโอแนะนำ — คำนวณจากข้อมูลจริง แก้ตารางรับสมัคร/ผลงานแล้วตัวเลขเปลี่ยนตามเอง
const VIDEO_STATS = [
  {
    icon: Armchair,
    value: getAdmissionQuotaTotals("ปวช.").total + getAdmissionQuotaTotals("ปวส.").total,
    unit: "ที่นั่ง",
    label: `เปิดรับปีการศึกษา ${admission.academicYear}`,
    href: "/admission",
  },
  {
    icon: GraduationCap,
    value: admissionQuotaRows.length,
    unit: "สาขา",
    label: "ให้เลือกเรียน ปวช. และ ปวส.",
    href: "/programs",
  },
  {
    icon: Briefcase,
    value: admissionQuotaRows.filter((row) => row.dual + row.m6Dual > 0).length,
    unit: "สาขา",
    label: "เรียนทวิภาคี ฝึกงานจริงในสถานประกอบการ",
    href: "/programs",
  },
];

export default function HomePage() {
  return (
    <div>
      <WelcomePopup />
      <section aria-label="ข่าวประชาสัมพันธ์จากวิทยาลัย">
        <HomeSlideshow />
      </section>

      {/* นับถอยหลังรอบรับสมัคร — สิ่งแรกที่เห็นใต้สไลด์ */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <AdmissionCountdownBanner />
      </div>
      <nav aria-label="ทางลัดหน้าแรก" className="mx-auto grid max-w-6xl gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6">
        {[
          {
            href: "/admission",
            icon: "📝",
            title: "สมัครเรียน",
            description: "ดูขั้นตอนและข้อมูลการสมัคร",
          },
          {
            href: "/quiz",
            icon: "🧭",
            title: "สาขาไหนเหมาะกับฉัน?",
            description: "ทำแบบทดสอบ 1 นาที",
          },
          {
            href: "/contact",
            icon: "📍",
            title: "ติดต่อวิทยาลัย",
            description: "สอบถามข้อมูลและการเดินทาง",
          },
        ].map((item) => (
          <ScrollReveal key={item.href} delay={item.href === "/admission" ? 0 : item.href === "/quiz" ? 90 : 180}>
            <Link
              href={item.href}
              className="group flex items-center gap-3 rounded-2xl border border-white/90 bg-white/80 p-3.5 shadow-sm shadow-brand-dark/5 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-brand/20 hover:bg-white hover:shadow-md sm:p-4"
            >
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-xl transition-transform group-hover:scale-105">
                <AppIcon emoji={item.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-brand-dark">{item.title}</span>
                <span className="mt-0.5 block text-xs text-foreground/60 sm:text-sm">{item.description}</span>
              </span>
              <span aria-hidden="true" className="text-lg text-brand/60 transition-transform group-hover:translate-x-1 group-hover:text-brand">
                →
              </span>
            </Link>
          </ScrollReveal>
        ))}
      </nav>


      <section className="relative isolate overflow-hidden bg-brand-dark text-white">
        <Image
          src="/hero-science-week.webp"
          alt=""
          fill
          sizes="100vw"
          className="z-0 object-cover object-center opacity-30"
        />
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-brand-dark/95 via-brand/85 to-brand-light/80" />
        <div className="pointer-events-none absolute -right-24 -top-24 z-10 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />
        <div aria-hidden="true" className="home-hero-stars pointer-events-none absolute inset-0 z-10">
          <span className="home-snow home-snow--far" />
          <span className="home-snow home-snow--near" />
          <span className="home-meteor home-meteor--one" />
          <span className="home-meteor home-meteor--two" />
          <span className="home-meteor home-meteor--three" />
          <span className="home-meteor home-meteor--four" />
          <span className="home-meteor home-meteor--five" />
          <span className="home-meteor home-meteor--six" />
          <span className="home-meteor home-meteor--seven" />
          <span className="home-meteor home-meteor--eight" />
        </div>

        <div className="relative z-20 mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-[1.15fr_0.85fr] md:py-24">
          <ScrollReveal>
          <div>
            <p className="inline-flex rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/25 backdrop-blur">
              วิทยาลัยอาชีวศึกษาเพื่อทักษะและอาชีพ
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">
              {college.name}
            </h1>
            <p className="mt-4 text-lg text-white/90">{college.tagline}</p>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              {college.about}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/programs"
                className="button-motion rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-dark shadow-lg transition-transform hover:scale-105"
              >
                ดูสาขาวิชา
              </Link>
              <a
                href="#about"
                className="button-motion rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                รู้จักวิทยาลัย
              </a>
            </div>
          </div>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <div className="hero-card-float rounded-3xl border border-white/30 bg-white/15 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <p className="text-sm font-semibold text-white/75">เรียนรู้ ลงมือทำ เติบโตในสายอาชีพ</p>
            <p className="mt-3 text-2xl font-bold leading-snug">
              เลือกเส้นทางที่ใช่
              <br />
              แล้วพัฒนาทักษะไปด้วยกัน
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-2xl font-bold">{programs.length}+</p>
                <p className="mt-1 text-xs text-white/75">สาขาวิชาที่เปิดสอน</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-2xl font-bold">ปวช. - ปริญญาตรี</p>
                <p className="mt-1 text-xs text-white/75">ระดับการศึกษา</p>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </div>
      </section>

      <section aria-labelledby="home-video-title" className="relative isolate pt-14 sm:pt-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <ScrollReveal>
            <div className="text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-sky-100 shadow-sm backdrop-blur">
                <span aria-hidden="true"><AppIcon emoji="▶️" /></span> วิดีโอแนะนำ
              </p>
              <h2 id="home-video-title" className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                รู้จักวิทยาลัยเทคนิคชัยภูมิ
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-sky-100/75">
                สถานศึกษาอาชีวะที่ผลิตกำลังคนสายช่างและพาณิชย์ของจังหวัดชัยภูมิมากว่า 87 ปี เรียนจริง ปฏิบัติจริง พร้อมต่อยอดสู่อาชีพ
              </p>
            </div>
          </ScrollReveal>
        </div>
        {/* วิดีโอ 16:9 เห็นครบทั้งคลิป กว้างเท่าคอนเทนต์หลักของเว็บ (ราว 1100×620 บนจอคอม) */}
        <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
          <ScrollReveal delay={120}>
            <HomeVideo />
          </ScrollReveal>
        </div>
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <ScrollReveal delay={180}>
            <ul className="mx-auto mt-6 grid max-w-3xl grid-cols-3 gap-3">
              {VIDEO_STATS.map((stat) => (
                <li key={stat.label}>
                  <Link
                    href={stat.href}
                    className="group flex h-full flex-col items-center rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-4 text-center transition-all hover:-translate-y-1 hover:border-amber-300/40 hover:bg-white/10"
                  >
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-300/15 text-amber-300 ring-1 ring-amber-300/25 transition-transform group-hover:scale-110">
                      <stat.icon className="h-5 w-5" />
                    </span>
                    <span className="mt-3 text-2xl font-extrabold leading-none text-amber-300 sm:text-3xl">
                      {stat.value.toLocaleString("th-TH")}
                      <span className="ml-1 text-sm font-bold text-amber-200/90">{stat.unit}</span>
                    </span>
                    <span className="mt-2 text-xs leading-5 text-sky-100/75">{stat.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      <section id="programs"className="home-programs-section relative isolate scroll-mt-24 overflow-hidden py-16 sm:py-20">
        <div aria-hidden="true" className="home-programs-glow home-programs-glow--left" />
        <div aria-hidden="true" className="home-programs-glow home-programs-glow--right" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-sky-100 shadow-sm backdrop-blur">
                  <span aria-hidden="true"><AppIcon emoji="🧭" /></span> เส้นทางสายอาชีพ
                </p>
                <h2 className="mt-3 text-3xl font-extrabold text-brand-dark sm:text-4xl">ค้นหาสาขาที่เหมาะกับคุณ</h2>
                <p className="mt-2 text-sm text-foreground/65">ค้นพบความถนัด แล้วเปลี่ยนเป็นทักษะสำหรับอนาคต</p>
              </div>
              <Link href="/programs" className="group inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white px-4 py-2.5 text-sm font-bold text-blue-900 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md">
                ดูทุกสาขา <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_PROGRAMS.map((program, index) => (
              <ScrollReveal key={program.slug} className="h-full" delay={index * 90}>
                <article className="home-program-card group relative h-full overflow-hidden rounded-2xl border border-white bg-white/90 p-5 shadow-lg shadow-brand-dark/5 backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/20 hover:shadow-xl">
                  <span aria-hidden="true" className="home-program-card-accent z-10" />
                  {/* รูปรับสมัครของแผนก (public/programs/promo/<slug>.jpg) ไม่มีรูปก็ไม่แสดง */}
                  <ProgramPromoThumb
                    slug={program.slug}
                    className="-mx-5 -mt-5 mb-4 w-[calc(100%+2.5rem)] max-w-none border-b border-border-subtle"
                    imageClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="flex items-start justify-between gap-3">
                    <ProgramIcon
                      slug={program.slug}
                      emoji={program.emoji}
                      size={48}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-surface to-white text-2xl shadow-sm ring-1 ring-brand/5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                    />
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-bold text-brand">
                      สาขา {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="mt-4 text-[11px] font-bold leading-5 text-brand">{program.levels.join(" / ")}</p>
                  <h3 className="mt-1 text-base font-extrabold leading-6 text-brand-dark">
                    {/* ลิงก์คลุมทั้งการ์ด */}
                    <Link
                      href={`/programs/${program.slug}`}
                      className="after:absolute after:inset-0 after:z-20 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand"
                    >
                      {program.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-foreground/70">{program.description}</p>
                  <div className="mt-4 flex items-center gap-2 border-t border-border-subtle pt-3 text-xs font-semibold text-brand/75">
                    <span aria-hidden="true">✦</span> เรียนรู้ ลงมือทำ เติบโต
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
          <ScrollReveal delay={200}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/90 bg-white/65 px-4 py-3 text-center text-xs font-semibold text-brand-dark/65 shadow-sm backdrop-blur sm:text-sm">
              <span aria-hidden="true" className="text-lg"><AppIcon emoji="💡" /></span>
              เลือกสิ่งที่ชอบ พัฒนาทักษะที่ใช่ และเตรียมพร้อมสู่โลกการทำงาน
              <Link href="/programs" className="text-brand underline underline-offset-4">เริ่มค้นหา</Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section id="about" className="home-about-section relative isolate scroll-mt-24 overflow-hidden py-16 sm:py-20">
        <div aria-hidden="true" className="home-about-orbit home-about-orbit--one" />
        <div aria-hidden="true" className="home-about-orbit home-about-orbit--two" />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-[0.72fr_1.28fr] md:items-center md:gap-12">
          <ScrollReveal>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-sky-100 shadow-sm backdrop-blur">
                <span aria-hidden="true"><AppIcon emoji="🏆" /></span> ผลงานระดับประเทศ
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-brand-dark sm:text-4xl">
                ฝีมือผู้เรียน
                <span className="mt-1 block bg-gradient-to-r from-brand to-sky-500 bg-clip-text text-transparent">สู่เวทีระดับชาติ</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-foreground/65 sm:text-base">
                นักเรียน นักศึกษา และครูผู้เชี่ยวชาญ ร่วมกันสร้างความภาคภูมิใจให้วิทยาลัยเทคนิคชัยภูมิ
              </p>
              <div className="mt-6 flex items-center gap-3 text-xs font-semibold text-brand-dark/65">
                <span className="h-px w-10 bg-gradient-to-r from-brand to-accent" />
                ความรู้จริง · ทักษะจริง · ผลงานจริง
              </div>
              <Link
                href="/achievements"
                className="button-motion mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-[#10233e] shadow-md"
              >
                <AppIcon emoji="🏆" spaced /> ดูผลงานและรางวัลทั้งหมด →
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={120}>
            <div className="home-achievement-card rounded-3xl border border-white/90 bg-white/85 p-5 shadow-xl shadow-brand-dark/5 backdrop-blur sm:p-7">
              <div className="flex items-start gap-4">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl text-white shadow-md shadow-amber-500/20">
                  <AppIcon emoji="🏆" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand">งานประชุมวิชาการ อวท. ครั้งที่ 34</p>
                  <p className="mt-1 text-sm leading-6 text-foreground/65">
                    คว้ารางวัลชนะเลิศเหรียญทองระดับชาติ จากการแข่งขันทักษะวิชาชีพ
                  </p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <article className="home-achievement-item rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-xl text-amber-300 shadow-sm ring-1 ring-amber-300/40" aria-hidden="true"><AppIcon emoji="🚗" /></span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold text-amber-800"><AppIcon emoji="🥇" spaced /> ชนะเลิศอันดับ 1</span>
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold leading-6 text-brand-dark">ทักษะเทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์</h3>
                  <p className="mt-2 text-xs font-semibold text-foreground/60">ปวส. · ประเภททีม</p>
                  <p className="mt-2 text-xs font-bold text-amber-300">รางวัลระดับชาติ</p>
                  <figure className="mt-3 overflow-hidden rounded-xl border border-amber-100 bg-white">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <AchievementImage
                        src="/achievements/automotive-body-paint-national-award.jpg"
                        alt="ทีมทักษะเทคโนโลยีอุตสาหกรรมตัวถังและสีรถยนต์รับรางวัลระดับชาติ"
                        caption="ทีมตัวถังและสีรถยนต์ · รางวัลระดับชาติ"
                      />
                    </div>
                    <figcaption className="px-2 py-1.5 text-center text-[10px] font-medium text-slate-600">
                      ทีมตัวถังและสีรถยนต์ · รางวัลระดับชาติ · คลิกเพื่อขยาย
                    </figcaption>
                  </figure>
                </article>
                <article className="home-achievement-item rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-xl text-amber-300 shadow-sm ring-1 ring-amber-300/40" aria-hidden="true"><AppIcon emoji="📊" /></span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold text-amber-800"><AppIcon emoji="🥇" spaced /> ชนะเลิศอันดับ 1</span>
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold leading-6 text-brand-dark">ทักษะการวิเคราะห์ข้อมูล (Data Analytics)</h3>
                  <p className="mt-2 text-xs font-semibold text-foreground/60">ปวช. · ประเภททีม</p>
                  <p className="mt-2 text-xs font-bold text-amber-300">รางวัลระดับชาติ</p>
                  <figure className="mt-3 overflow-hidden rounded-xl border border-amber-100 bg-white">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <AchievementImage
                        src="/achievements/national-vocational-skills-awards.jpg"
                        alt="นักเรียน นักศึกษา และคณะครู รับรางวัลจากการแข่งขันงานประชุมวิชาการ อวท. ครั้งที่ 34"
                        caption="ภาพบรรยากาศรับรางวัลในการแข่งขันระดับชาติ"
                      />
                    </div>
                    <figcaption className="px-2 py-1.5 text-center text-[10px] font-medium text-slate-600">
                      ภาพบรรยากาศรับรางวัลในการแข่งขันระดับชาติ · คลิกเพื่อขยาย
                    </figcaption>
                  </figure>
                </article>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-100 bg-white px-4 py-3 text-center">
                <span aria-hidden="true"><AppIcon emoji="✨" /></span>
                <span className="text-xs font-bold text-brand-dark">2 รางวัลชนะเลิศเหรียญทองระดับชาติ</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
        <div className="home-about-ribbon relative z-10 mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-2 px-4 text-xs font-semibold text-brand-dark/55 sm:mt-10">
          <span aria-hidden="true"><AppIcon emoji="🎖️" /></span>
          <span>ความภาคภูมิใจของวิทยาลัยเทคนิคชัยภูมิ</span>
        </div>
      </section>

      <section id="admission" className="home-admission-section relative isolate scroll-mt-24 overflow-hidden py-16 sm:py-20">
        <div aria-hidden="true" className="home-admission-decoration" />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-[1fr_1fr] md:items-center">
          <ScrollReveal>
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-sky-100 shadow-sm backdrop-blur">
              <span aria-hidden="true"><AppIcon emoji="🚀" /></span> เริ่มต้นเส้นทางของคุณ
            </p>
            <h2 className="mt-2 text-3xl font-bold text-brand-dark">
              สมัครเรียนปีการศึกษา {admission.academicYear}
            </h2>
            <p className="mt-4 leading-7 text-foreground/70">{admission.note}</p>
            <Link
              href="/admission"
              className="button-motion mt-6 inline-flex rounded-full bg-gradient-to-r from-brand to-brand-light px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105"
            >
              ดูข้อมูลการสมัคร <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
          </ScrollReveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {[admission.quotaRound, admission.generalRound].map((round, index) => (
              <ScrollReveal key={round.name} className="h-full" delay={index * 120}>
                <Link href="/admission" className="home-admission-card block h-full rounded-2xl border border-white bg-white/85 p-5 shadow-lg shadow-brand-dark/5 backdrop-blur transition-transform hover:-translate-y-1">
                  <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-xl">
                    <AppIcon emoji={index === 0 ? "🌟" : "📝"} />
                  </span>
                  <p className="mt-4 text-lg font-extrabold text-brand-dark">{round.name}</p>
                  <p className="mt-2 text-sm leading-6 text-foreground/70">{round.period}</p>
                  <span className="mt-4 inline-flex text-xs font-bold text-brand">ดูรายละเอียด →</span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 bg-brand-dark py-14 text-white sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
          <ScrollReveal>
          <div>
            <p className="text-sm font-semibold text-white/70">ติดต่อสอบถาม</p>
            <h2 className="mt-2 text-2xl font-bold">{college.name}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">{college.address}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a className="font-semibold hover:underline" href={`tel:${college.phone.replaceAll("-", "")}`}>
                โทร. {college.phone}
              </a>
              <a className="font-semibold hover:underline" href={`mailto:${college.email}`}>
                {college.email}
              </a>
              <span className="text-white/75">{college.officeHours}</span>
            </div>
          </div>
          </ScrollReveal>
          <ScrollReveal delay={120}>
            <a
              href={college.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button-motion inline-flex justify-center rounded-full border border-white/40 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              เปิดแผนที่วิทยาลัย ↗
            </a>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
