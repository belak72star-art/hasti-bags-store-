"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowLeft } from "lucide-react";

export function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.18]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const copyOpacity = useTransform(scrollYProgress, [0, .75], [1, 0]);
  const curtain = useTransform(scrollYProgress, [0, 1], ["inset(0% 0 0 0)", "inset(16% 0 0 0)"]);
  const enter = (delay: number) => reduced ? {} : { initial: { y: "110%" }, animate: { y: 0 }, transition: { duration: 1, delay, ease: [.2, .75, .2, 1] as const } };

  return <section className="home-hero" ref={ref}>
    <motion.div className="hero-image-wrap" style={reduced ? undefined : { y: imageY, scale: imageScale, clipPath: curtain }}>
      <Image src="/images/hasti-hero.jpg" alt="کیف چرم زرشکی هستی روی سنگ تراورتن" fill priority sizes="100vw" />
    </motion.div>
    <div className="hero-grain" />
    <motion.div className="hero-copy" style={reduced ? undefined : { y: copyY, opacity: copyOpacity }}>
      <div className="mask-line"><motion.div {...enter(.12)}><span className="eyebrow">کارگاه کیف‌های چرم · تهران</span></motion.div></div>
      <h1 aria-label="همراهِ روزهای ماندگار">
        <span className="mask-line"><motion.span {...enter(.22)}>همراهِ روزهای</motion.span></span>
        <span className="mask-line"><motion.span className="hero-italic" {...enter(.34)}>ماندگار.</motion.span></span>
      </h1>
      <div className="mask-line"><motion.p {...enter(.46)}>کیف‌هایی با چرم طبیعی و دوخت دست؛<br />طراحی‌شده برای زندگی، نه فقط یک فصل.</motion.p></div>
      <motion.div className="hero-actions" initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75, duration: .7 }}><Link href="/shop" className="button-primary">کشف مجموعه <ArrowLeft size={18} /></Link><Link href="/about" className="text-link">آشنایی با کارگاه</Link></motion.div>
    </motion.div>
    <motion.div className="hero-side-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}><span>EST.</span><strong>۲۰۱۹</strong><i /></motion.div>
    <motion.a href="#collection" className="hero-scroll" aria-label="رفتن به مجموعه" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}><span>برای تماشا اسکرول کنید</span><ArrowDown size={16} /></motion.a>
    <div className="hero-index">01 <span>/</span> HASTI ATELIER</div>
  </section>;
}
