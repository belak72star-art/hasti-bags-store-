"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function CraftScene() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const range = [0, .48, .78, 1];
  const rightX = useTransform(scrollYProgress, range, ["30vw", "0vw", "0vw", "-2vw"]);
  const leftX = useTransform(scrollYProgress, range, ["-30vw", "0vw", "0vw", "2vw"]);
  const bottomY = useTransform(scrollYProgress, range, ["45vh", "0vh", "0vh", "2vh"]);
  const topY = useTransform(scrollYProgress, range, ["-12vh", "0vh", "0vh", "-2vh"]);
  const leftRotate = useTransform(scrollYProgress, range, [-12, 0, 0, -3]);
  const rightRotate = useTransform(scrollYProgress, range, [10, 0, 0, 3]);
  const centerScale = useTransform(scrollYProgress, range, [.72, 1, 1, 1.04]);
  const firstText = useTransform(scrollYProgress, [0, .28, .43], [1, 1, 0]);
  const secondText = useTransform(scrollYProgress, [.42, .58, .92], [0, 1, 1]);
  const secondY = useTransform(scrollYProgress, [.42, .6], [30, 0]);

  if (reduced) return <section className="craft-static container-shell"><div><span className="eyebrow">از ماده تا شیء</span><h2>دست، مهم‌ترین<br />ابزار ماست.</h2><p>هر کیف در ۴۸ مرحله و طی سه تا پنج روز کاری شکل می‌گیرد. برش، لبه‌سازی و دوخت نهایی با دست انجام می‌شود؛ چون کیفیت را نمی‌توان شتاب داد.</p></div><div className="craft-static-image"><Image src="/images/atelier.jpg" alt="دوخت دستی چرم در کارگاه" fill sizes="90vw" /></div></section>;

  return <section className="craft-scene" ref={ref}>
    <div className="craft-sticky">
      <div className="craft-scene-heading"><span>ATELIER NOTES · 02</span><span>برش / دوخت / فرم</span></div>
      <motion.div className="craft-card craft-card-left" style={{ x: leftX, y: topY, rotate: leftRotate }}><Image src="/images/craft-detail.jpg" alt="جزئیات دوخت نخ موم‌زده" fill sizes="40vw" /><span>۰۱ · دوخت زینی با نخ موم‌زده</span></motion.div>
      <motion.div className="craft-card craft-card-center" style={{ scale: centerScale }}><Image src="/images/atelier.jpg" alt="هنرمند در حال ساخت کیف چرم" fill sizes="45vw" /><span>۰۲ · شکل‌دهی روی قالب چوبی</span></motion.div>
      <motion.div className="craft-card craft-card-right" style={{ x: rightX, y: bottomY, rotate: rightRotate }}><Image src="/images/bag-nava.jpg" alt="فرم نهایی کیف نوا" fill sizes="35vw" /><span>۰۳ · استراحت و کنترل نهایی</span></motion.div>
      <motion.div className="craft-copy craft-copy-first" style={{ opacity: firstText }}><span className="eyebrow">از ماده تا شیء</span><h2>یک کیف،<br />۴۸ حرکت دست.</h2><p>اسکرول کنید تا مرحله‌ها کنار هم بنشینند.</p></motion.div>
      <motion.div className="craft-copy craft-copy-second" style={{ opacity: secondText, y: secondY }}><span className="eyebrow">ساخته‌شده با صبر</span><h2>زیبایی در<br />جزئیات پنهان.</h2><p>هر لبه سه بار صیقل می‌خورد، هر دوخت با دو سوزن پیش می‌رود و هر کیف پیش از بسته‌بندی ۲۴ ساعت روی قالب استراحت می‌کند.</p><strong>۳–۵ روز کاری برای ساخت هر قطعه</strong></motion.div>
    </div>
  </section>;
}
