"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const journeySteps = [
  {
    number: "01",
    eyebrow: "DISCOVER YOUR PATH",
    title: "ค้นพบเส้นทางที่ใช่",
    description:
      "เริ่มจากความสนใจ แล้วสำรวจสาขาวิชาที่หลากหลาย เพื่อค้นหาเส้นทางอาชีพที่เหมาะกับตัวเอง",
    image: "/hero-science-week.webp",
    imageAlt: "บรรยากาศกิจกรรมการเรียนรู้ของวิทยาลัย",
    link: "/programs",
    linkLabel: "สำรวจสาขาวิชา",
    marker: "สำรวจ",
  },
  {
    number: "02",
    eyebrow: "LEARN BY DOING",
    title: "ลงมือทำให้เป็นทักษะ",
    description:
      "เรียนรู้ผ่านการฝึกปฏิบัติและโจทย์วิชาชีพ สร้างประสบการณ์ที่ต่อยอดไปใช้ในการทำงานได้",
    image: "/achievements/automotive-body-paint-national-award.jpg",
    imageAlt: "ผู้เรียนวิทยาลัยเทคนิคชัยภูมิแข่งขันทักษะวิชาชีพ",
    link: "/programs",
    linkLabel: "รู้จักหลักสูตร",
    marker: "ลงมือทำ",
  },
  {
    number: "03",
    eyebrow: "MAKE YOUR FUTURE",
    title: "เติบโตสู่อนาคต",
    description:
      "พัฒนาความรู้และฝีมือให้พร้อมก้าวต่อ ทั้งการศึกษาระดับสูง การทำงาน และการสร้างผลงานที่ภาคภูมิใจ",
    image: "/achievements/national-vocational-skills-awards.jpg",
    imageAlt: "ผลงานและความสำเร็จจากการแข่งขันทักษะวิชาชีพ",
    link: "/admission",
    linkLabel: "เริ่มต้นสมัครเรียน",
    marker: "เติบโต",
  },
];

export default function CollegeJourney() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const steps = stepRefs.current.filter(
      (step): step is HTMLElement => step !== null,
    );
    if (!steps.length) return;

    const updateActiveStep = () => {
      const viewportCenter = window.innerHeight / 2;
      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;

      steps.forEach((step, index) => {
        const bounds = step.getBoundingClientRect();
        const distance = Math.abs(bounds.top + bounds.height / 2 - viewportCenter);
        if (distance < closestDistance) {
          closestIndex = index;
          closestDistance = distance;
        }
      });

      setActiveStep(closestIndex);
    };

    // คำนวณไม่เกินเฟรมละครั้ง — event scroll ยิงถี่มาก การวัดตำแหน่งทุกครั้งทำให้เครื่องเก่ากระตุก
    let frame = 0;
    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateActiveStep();
      });
    };

    updateActiveStep();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  function goToStep(index: number) {
    setActiveStep(index);
    stepRefs.current[index]?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });
  }

  return (
    <section
      aria-labelledby="college-journey-title"
      className="college-journey relative isolate overflow-clip"
    >
      <div className="college-journey__intro mx-auto max-w-6xl px-4 pb-8 pt-16 sm:px-6 sm:pt-20">
        <p className="text-xs font-bold tracking-[0.2em] text-amber-300">
          YOUR STORY STARTS HERE
        </p>
        <h2
          id="college-journey-title"
          className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl"
        >
          ทุกก้าวของการเรียนรู้
          <span className="block text-sky-200">พาคุณไปได้ไกลกว่าเดิม</span>
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
          เลื่อนสำรวจเส้นทางจากความสนใจ สู่ทักษะวิชาชีพ และอนาคตที่คุณเลือกเอง
        </p>
      </div>

      <div className="college-journey__layout mx-auto grid max-w-6xl gap-8 px-4 pb-12 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:pb-20">
        <div className="college-journey__visual-column">
          <div
            className="college-journey__visual"
            data-step={activeStep}
            aria-label={`ช่วงที่ ${activeStep + 1}: ${journeySteps[activeStep].title}`}
          >
            <div className="college-journey__image-stack" aria-hidden="true">
              {journeySteps.map((step, index) => (
                <Image
                  key={step.image}
                  src={step.image}
                  alt=""
                  fill
                  loading="eager"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className={`college-journey__image${activeStep === index ? " is-active" : ""}`}
                />
              ))}
            </div>
            <div className="college-journey__image-shade" aria-hidden="true" />
            <div className="college-journey__orbit college-journey__orbit--outer" aria-hidden="true" />
            <div className="college-journey__orbit college-journey__orbit--inner" aria-hidden="true" />
            <div className="college-journey__route" aria-hidden="true">
              <span className="college-journey__route-line" />
              {journeySteps.map((step, index) => (
                <button
                  key={step.number}
                  type="button"
                  className={`college-journey__route-stop${activeStep === index ? " is-active" : ""}`}
                  aria-label={`ไปยังช่วงที่ ${index + 1}: ${step.title}`}
                  aria-pressed={activeStep === index}
                  onClick={() => goToStep(index)}
                >
                  <span>{step.number}</span>
                </button>
              ))}
            </div>
            <div className="college-journey__visual-copy">
              <span className="college-journey__visual-kicker">
                {journeySteps[activeStep].eyebrow}
              </span>
              <p className="college-journey__visual-title">
                {journeySteps[activeStep].marker}
              </p>
              <p className="college-journey__visual-caption">
                CHAIYAPHUM TECHNICAL COLLEGE
              </p>
            </div>
            <span className="college-journey__visual-index" aria-hidden="true">
              {journeySteps[activeStep].number}
              <span> / 03</span>
            </span>
          </div>

          <div className="college-journey__progress" aria-hidden="true">
            {journeySteps.map((step, index) => (
              <span
                key={step.number}
                className={activeStep === index ? "is-active" : ""}
              />
            ))}
          </div>
        </div>

        <div className="college-journey__steps">
          {journeySteps.map((step, index) => (
            <article
              key={step.number}
              ref={(element) => {
                stepRefs.current[index] = element;
              }}
              className={`college-journey__step${activeStep === index ? " is-active" : ""}`}
              aria-current={activeStep === index ? "step" : undefined}
            >
              <span className="college-journey__step-number">{step.number}</span>
              <p className="college-journey__step-eyebrow">{step.eyebrow}</p>
              <h3>{step.title}</h3>
              <p className="college-journey__step-description">
                {step.description}
              </p>
              <Link href={step.link} className="college-journey__step-link">
                {step.linkLabel}
                <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
