"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Check, CreditCard, LockKeyhole, ShoppingBag, Truck, Zap } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatMoney } from "@/lib/format";

const provinces = ["آذربایجان شرقی", "آذربایجان غربی", "اردبیل", "اصفهان", "البرز", "ایلام", "بوشهر", "تهران", "چهارمحال و بختیاری", "خراسان جنوبی", "خراسان رضوی", "خراسان شمالی", "خوزستان", "زنجان", "سمنان", "سیستان و بلوچستان", "فارس", "قزوین", "قم", "کردستان", "کرمان", "کرمانشاه", "کهگیلویه و بویراحمد", "گلستان", "گیلان", "لرستان", "مازندران", "مرکزی", "هرمزگان", "همدان", "یزد"];
type Address = { customerName: string; phone: string; email: string; province: string; city: string; address: string; postalCode: string; notes: string };
const emptyAddress: Address = { customerName: "", phone: "", email: "", province: "تهران", city: "", address: "", postalCode: "", notes: "" };

export function CheckoutClient() {
  const { cart, loading, busy, mutate, refresh } = useCart();
  const router = useRouter();
  const [form, setForm] = useState<Address>(emptyAddress);
  const [terms, setTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try { const saved = localStorage.getItem("hasti_address"); if (saved) setForm({ ...emptyAddress, ...JSON.parse(saved) }); } catch { /* local storage may be unavailable */ }
  }, []);
  const update = (key: keyof Address, value: string) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (!terms) { setError("برای ثبت سفارش، شرایط ارسال و تعویض را بپذیرید."); return; }
    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, paymentMethod: "offline" }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      try { localStorage.setItem("hasti_address", JSON.stringify(form)); } catch { /* optional persistence */ }
      await refresh(); router.push(data.url);
    } catch (err) { setError(err instanceof Error ? err.message : "ثبت سفارش ممکن نشد."); setSubmitting(false); }
  }

  if (loading) return <div className="container-shell page-loading"><span className="spinner" /><p>در حال آماده‌سازی تسویه‌حساب…</p></div>;
  if (!cart || cart.items.length === 0) return <div className="container-shell"><div className="empty-state"><ShoppingBag size={45} strokeWidth={1} /><h1>برای تسویه، ابتدا انتخاب کنید</h1><p>سبد خرید شما خالی است یا سفارش آن پیش‌تر ثبت شده است.</p><Link href="/shop" className="button-primary">دیدن مجموعه <ArrowLeft size={17} /></Link></div></div>;

  return <form className="checkout-page container-shell" onSubmit={submit}>
    <div className="checkout-heading"><div><span className="eyebrow">SECURE CHECKOUT</span><h1>تکمیل سفارش</h1></div><div className="checkout-steps"><span className="done"><Check size={13} /> سبد خرید</span><i /><span className="active">۲ نشانی و ارسال</span><i /><span>۳ ثبت رسید</span></div></div>
    <div className="checkout-layout"><div className="checkout-sections">
      <section className="checkout-section"><div className="checkout-section-title"><span>۰۱</span><div><h2>اطلاعات گیرنده</h2><p>برای هماهنگی ارسال و اطلاع‌رسانی وضعیت سفارش.</p></div></div><div className="checkout-fields"><div className="field-row"><label className="field-label">نام و نام خانوادگی *<input required autoComplete="name" value={form.customerName} onChange={(event) => update("customerName", event.target.value)} placeholder="مثلاً سارا محمدی" /></label><label className="field-label">شمارهٔ موبایل *<input required inputMode="tel" autoComplete="tel" dir="ltr" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="09121234567" /></label></div><label className="field-label">ایمیل (اختیاری)<input type="email" autoComplete="email" dir="ltr" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="برای دریافت نسخهٔ سفارش" /></label></div></section>
      <section className="checkout-section"><div className="checkout-section-title"><span>۰۲</span><div><h2>نشانی تحویل</h2><p>نشانی کامل، ارسال به‌موقع را ممکن می‌کند.</p></div></div><div className="checkout-fields"><div className="field-row"><label className="field-label">استان *<select value={form.province} onChange={(event) => { const province = event.target.value; update("province", province); if (province !== "تهران" && cart.shippingMethod === "express") void mutate({ action: "shipping", method: "standard" }); }}>{provinces.map((province) => <option key={province}>{province}</option>)}</select></label><label className="field-label">شهر *<input required autoComplete="address-level2" value={form.city} onChange={(event) => update("city", event.target.value)} /></label></div><label className="field-label">نشانی کامل *<textarea required autoComplete="street-address" value={form.address} onChange={(event) => update("address", event.target.value)} placeholder="خیابان، کوچه، پلاک، واحد و نشانهٔ نزدیک" /></label><div className="field-row"><label className="field-label">کد پستی *<input required inputMode="numeric" dir="ltr" maxLength={10} value={form.postalCode} onChange={(event) => update("postalCode", event.target.value)} placeholder="۱۰ رقم بدون خط تیره" /></label><label className="field-label">یادداشت برای کارگاه<textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="مثلاً متن کارت هدیه یا زمان تماس" /></label></div></div></section>
      <section className="checkout-section"><div className="checkout-section-title"><span>۰۳</span><div><h2>روش ارسال</h2><p>زمان‌ها پس از آماده‌سازی مدل انتخابی محاسبه می‌شوند.</p></div></div><div className="checkout-shipping"><label className={cart.shippingMethod === "standard" ? "selected" : ""}><input type="radio" checked={cart.shippingMethod === "standard"} onChange={() => void mutate({ action: "shipping", method: "standard" })} /><Truck /><span><strong>پست پیشتاز</strong><small>تحویل ۲ تا ۴ روز کاری · سراسر ایران</small></span><b>{cart.subtotal - cart.discount >= cart.settings.freeShippingThreshold ? "رایگان" : formatMoney(cart.settings.standardShipping)}</b></label><label className={`${cart.shippingMethod === "express" ? "selected" : ""} ${form.province !== "تهران" ? "disabled" : ""}`}><input type="radio" disabled={form.province !== "تهران"} checked={cart.shippingMethod === "express"} onChange={() => void mutate({ action: "shipping", method: "express" })} /><Zap /><span><strong>ارسال سریع تهران</strong><small>{form.province === "تهران" ? "روز کاری بعد · هماهنگی تلفنی" : "برای استان انتخاب‌شده در دسترس نیست"}</small></span><b>{cart.subtotal - cart.discount >= cart.settings.freeShippingThreshold ? "رایگان" : formatMoney(cart.settings.expressShipping)}</b></label></div></section>
      <section className="checkout-section"><div className="checkout-section-title"><span>۰۴</span><div><h2>پرداخت</h2><p>رسید پس از ثبت سفارش، در صفحهٔ امن سفارش ثبت می‌شود.</p></div></div><div className={`payment-choice ${cart.settings.offlinePaymentsEnabled ? "selected" : "disabled"}`}><CreditCard /><span><strong>کارت‌به‌کارت</strong><small>{cart.settings.offlinePaymentsEnabled ? "شمارهٔ کارت پس از ثبت سفارش نمایش داده می‌شود. سفارش پس از بررسی رسید پردازش خواهد شد." : "این روش موقتاً توسط مدیر فروشگاه غیرفعال شده است."}</small></span>{cart.settings.offlinePaymentsEnabled ? <Check size={18} /> : <b>غیرفعال</b>}</div><div className="payment-choice disabled"><LockKeyhole /><span><strong>پرداخت آنلاین</strong><small>درگاه بانکی هنوز متصل نشده است؛ این گزینه فعلاً غیرفعال است.</small></span><b>به‌زودی</b></div></section>
    </div>
    <aside className="checkout-summary"><span className="eyebrow">YOUR ORDER</span><h2>سفارش شما</h2><div className="checkout-items">{cart.items.map((item) => <div className="checkout-item" key={item.variantId}><div><Image src={item.image} alt={item.name} fill sizes="70px" /><span>{item.quantity.toLocaleString("fa-IR")}</span></div><p><strong>{item.name}</strong><small>{item.color} · {item.size}</small></p><b>{formatMoney(item.lineTotal)}</b></div>)}</div><dl className="totals-list"><div><dt>جمع محصولات</dt><dd>{formatMoney(cart.subtotal)}</dd></div>{cart.discount > 0 && <div className="discount-row"><dt>تخفیف {cart.couponCode}</dt><dd>− {formatMoney(cart.discount)}</dd></div>}<div><dt>ارسال</dt><dd>{cart.shipping ? formatMoney(cart.shipping) : "رایگان"}</dd></div><div className="grand-total"><dt>مبلغ نهایی</dt><dd>{formatMoney(cart.total)}</dd></div></dl>{error && <div className="form-error" role="alert">{error}</div>}<label className="terms-check"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} /><span>شرایط <Link href="/about#shipping">ارسال، تعویض و خدمات کارگاه</Link> را خوانده‌ام و می‌پذیرم.</span></label><button className="button-primary full" disabled={submitting || busy || !cart.settings.offlinePaymentsEnabled}>{submitting ? <><span className="spinner" /> در حال کنترل موجودی و ثبت…</> : <>ثبت سفارش و دریافت اطلاعات پرداخت <ArrowLeft size={17} /></>}</button><p className="secure-note"><LockKeyhole size={12} /> اطلاعات شما فقط برای پردازش همین سفارش استفاده می‌شود.</p><Link href="/cart" className="button-text full">بازگشت و ویرایش سبد</Link></aside>
    </div>
  </form>;
}
