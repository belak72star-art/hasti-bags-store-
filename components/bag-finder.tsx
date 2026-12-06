"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { ProductCard, type CardProduct } from "@/components/product-card";

type Product = Omit<CardProduct, "variants"> & { description: string; variants: Array<{ color: string; colorHex: string; stock: number }> };
type Answers = { usage?: string; capacity?: string; carry?: string; palette?: string };
const steps = [
  { key: "usage" as const, eyebrow: "کاربرد اصلی", title: "بیشتر کجا همراهتان می‌شود؟", options: [{ value: "work", label: "محل کار و جلسه", note: "فرم مرتب و فضای منظم" }, { value: "daily", label: "کارهای روزانه و شهر", note: "راحتی و دسترسی سریع" }, { value: "evening", label: "مهمانی و بعد از غروب", note: "حجم کم و ظاهر دقیق" }] },
  { key: "capacity" as const, eyebrow: "ظرفیت", title: "معمولاً چه چیزهایی با شماست؟", options: [{ value: "light", label: "فقط ضروریات", note: "گوشی، کارت و کلید" }, { value: "daily", label: "وسایل یک روز کامل", note: "کیف پول، عینک و جزئیات" }, { value: "laptop", label: "لپ‌تاپ و دفتر", note: "فضای جدا و بدنهٔ مقاوم" }] },
  { key: "carry" as const, eyebrow: "شیوهٔ حمل", title: "دست‌هایتان چقدر آزاد باشد؟", options: [{ value: "shoulder", label: "روی شانه", note: "دسترسی راحت و کلاسیک" }, { value: "hand", label: "دستی یا روی ساعد", note: "ساختارمند و رسمی" }, { value: "crossbody", label: "کراس‌بادی", note: "کاملاً آزاد برای حرکت" }] },
  { key: "palette" as const, eyebrow: "پالت رنگ", title: "کدام رنگ بیشتر در کمد شماست؟", options: [{ value: "dark", label: "تیره و عمیق", note: "مشکی، قهوه‌ای، زرشکی" }, { value: "warm", label: "گرم و خاکی", note: "شنی، صورتی خاکی" }, { value: "light", label: "روشن و آرام", note: "استخوانی، سبز ملایم" }] },
];
const usageScore: Record<string, Record<string, number>> = { work: { yara: 9, nava: 7, tara: 1 }, daily: { ava: 8, raha: 8, roya: 6, sima: 5 }, evening: { tara: 9, roya: 7, nava: 5, ava: 3 } };
const capacityScore: Record<string, Record<string, number>> = { light: { tara: 8, roya: 8, ava: 5, sima: 4, yara: -3 }, daily: { ava: 8, raha: 8, sima: 6, nava: 6, yara: 2, tara: -2 }, laptop: { yara: 12, nava: 4, raha: 2, ava: -3, tara: -7, roya: -7 } };
const carryScore: Record<string, Record<string, number>> = { shoulder: { ava: 8, raha: 9, sima: 7, tara: 6 }, hand: { nava: 9, yara: 9, ava: 2 }, crossbody: { roya: 10, ava: 7, sima: 6, nava: 3, raha: 2 } };

export function BagFinder({ products }: { products: Product[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const complete = step >= steps.length;
  const results = useMemo(() => products.map((product) => {
    let score = product.totalStock > 0 ? 0 : -30;
    if (answers.usage) score += usageScore[answers.usage]?.[product.slug] || 0;
    if (answers.capacity) score += capacityScore[answers.capacity]?.[product.slug] || 0;
    if (answers.carry) score += carryScore[answers.carry]?.[product.slug] || 0;
    const colorGroups: Record<string, string[]> = { dark: ["مشکی", "قهوه‌ای", "قهوه‌ای اسپرسو", "زرشکی"], warm: ["شنی", "صورتی خاکی", "زرشکی", "قهوه‌ای"], light: ["استخوانی", "کرم", "سبز مریم‌گلی"] };
    const matchingColors = product.variants.filter((variant) => answers.palette && colorGroups[answers.palette]?.includes(variant.color) && variant.stock > 0);
    if (matchingColors.length) score += 8;
    return { product, score, matchingColors };
  }).sort((a, b) => b.score - a.score).slice(0, 3), [products, answers]);
  const reset = () => { setAnswers({}); setStep(0); };
  const answer = (key: keyof Answers, value: string) => { setAnswers((current) => ({ ...current, [key]: value })); window.setTimeout(() => setStep((current) => current + 1), 180); };
  const label = (key: keyof Answers) => { const config = steps.find((item) => item.key === key); return config?.options.find((option) => option.value === answers[key])?.label; };

  return <div className="finder-box"><div className="finder-progress"><span>راهنمای قاعده‌محور انتخاب</span><div>{steps.map((item, index) => <i key={item.key} className={index < step ? "done" : index === step ? "active" : ""} />)}</div><b>{complete ? "نتیجه" : `${(step + 1).toLocaleString("fa-IR")} / ${steps.length.toLocaleString("fa-IR")}`}</b></div><AnimatePresence mode="wait">{!complete ? <motion.section className="finder-question" key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -25 }} transition={{ duration: .3 }}><span className="eyebrow">{steps[step].eyebrow}</span><h2>{steps[step].title}</h2><div className="finder-options">{steps[step].options.map((option, index) => <motion.button key={option.value} onClick={() => answer(steps[step].key, option.value)} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .07 }} className={answers[steps[step].key] === option.value ? "selected" : ""}><span>۰{(index + 1).toLocaleString("fa-IR")}</span><strong>{option.label}</strong><small>{option.note}</small><i>{answers[steps[step].key] === option.value ? <Check size={16} /> : <ArrowLeft size={16} />}</i></motion.button>)}</div>{step > 0 && <button className="finder-back" onClick={() => setStep((current) => current - 1)}><ArrowRight size={15} /> پرسش قبلی</button>}</motion.section> : <motion.section className="finder-results" key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div className="finder-result-heading"><div><span className="eyebrow">نزدیک‌ترین فرم‌ها به پاسخ شما</span><h2>این سه مدل را<br />اول ببینید.</h2><p>بر اساس {label("usage")}، ظرفیت «{label("capacity")}» و حمل «{label("carry")}»؛ رنگ و موجودی هم در امتیاز لحاظ شده‌اند.</p></div><button className="button-outline" onClick={reset}><RotateCcw size={15} /> شروع دوباره</button></div><div className="product-grid related-grid">{results.map(({ product, matchingColors }, index) => <motion.div key={product.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .12 }}><div className="finder-match"><span>انتخاب {(index + 1).toLocaleString("fa-IR")}</span><strong>{index === 0 ? "نزدیک‌ترین تطابق" : "جایگزین پیشنهادی"}</strong>{matchingColors.length > 0 && <small>رنگ پیشنهادی: {matchingColors[0].color}</small>}</div><ProductCard product={product} /></motion.div>)}</div><div className="finder-note">این راهنما یک پیشنهاد مبتنی بر ویژگی‌های واقعی محصولات است، نه تحلیل هوش مصنوعی. انتخاب نهایی را با جزئیات ابعاد و تصاویر هر مدل انجام دهید.</div></motion.section>}</AnimatePresence><Link href="/shop" className="finder-all-link">ترجیح می‌دهم خودم همهٔ مدل‌ها را ببینم <ArrowLeft size={15} /></Link></div>;
}
