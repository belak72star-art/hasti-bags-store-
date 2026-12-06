"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Camera, Send } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const { notify } = useCart();
  async function submit(event: FormEvent) {
    event.preventDefault(); setSending(true);
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      notify(data.message); setEmail("");
    } catch (error) { notify(error instanceof Error ? error.message : "ثبت ایمیل ممکن نشد.", "error"); }
    finally { setSending(false); }
  }
  return <footer className="site-footer">
    <div className="footer-newsletter container-shell">
      <div><span className="eyebrow light">نامه‌های هستی</span><h2>قصهٔ کارهای تازه،<br />قبل از همه.</h2></div>
      <div><p>از مجموعه‌های محدود، راه‌های نگهداری چرم و روزهای کارگاه باخبر شوید. ماهی یک نامه، نه بیشتر.</p><form onSubmit={submit}><input type="email" required placeholder="ایمیل شما" value={email} onChange={(event) => setEmail(event.target.value)} aria-label="ایمیل خبرنامه" /><button disabled={sending} aria-label="عضویت">{sending ? <span className="spinner" /> : <ArrowLeft />}</button></form></div>
    </div>
    <div className="footer-main container-shell">
      <div className="footer-brand"><Link href="/" className="wordmark light"><strong>HASTI</strong><span>BAGS · ATELIER</span></Link><p>اشیای شخصی، ساخته‌شده برای زندگی واقعی.<br />تهران، ایران</p><a href="https://instagram.com" target="_blank" rel="noreferrer"><Camera size={18} /> اینستاگرام هستی</a></div>
      <div><h3>مجموعه</h3><Link href="/shop">همهٔ کیف‌ها</Link><Link href="/shop?sort=newest">تازه‌رسیده‌ها</Link><Link href="/shop?category=کیف دستی">کیف‌های دستی</Link><Link href="/shop?category=کیف اداری">کیف‌های اداری</Link></div>
      <div><h3>راهنما</h3><Link href="/finder">راهنمای انتخاب کیف</Link><Link href="/track">پیگیری سفارش</Link><Link href="/journal#care">نگهداری از چرم</Link><Link href="/about#shipping">ارسال و تعویض</Link><Link href="/cart">سبد خرید</Link></div>
      <div><h3>تماس با کارگاه</h3><a href="tel:+982191002744">۰۲۱ ۹۱۰۰ ۲۷۴۴</a><a href="mailto:hello@hastibags.ir">hello@hastibags.ir</a><p>شنبه تا چهارشنبه<br />۱۰ صبح تا ۶ عصر</p></div>
    </div>
    <div className="footer-bottom container-shell"><span>© ۱۴۰۵ هستی بگز؛ تمام حقوق محفوظ است.</span><span>چرم طبیعی · دوخت دست · ساخت ایران</span><Send size={16} /></div>
  </footer>;
}
