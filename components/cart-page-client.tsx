"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, Truck, Zap } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatMoney } from "@/lib/format";

export function CartPageClient() {
  const { cart, loading, busy, mutate } = useCart();
  const [coupon, setCoupon] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  async function applyCoupon(event: FormEvent) {
    event.preventDefault(); setCouponBusy(true);
    const ok = await mutate({ action: "coupon", code: coupon });
    if (ok) setCoupon("");
    setCouponBusy(false);
  }
  if (loading) return <div className="container-shell page-loading"><span className="spinner" /><p>در حال خواندن سبد خرید…</p></div>;
  if (!cart || cart.items.length === 0) return <div className="container-shell"><div className="empty-state"><ShoppingBag size={45} strokeWidth={1} /><h1>سبد خرید شما خالی است</h1><p>هنوز انتخابی نکرده‌اید. مجموعهٔ هستی با هفت فرم و ترکیب‌های مختلف رنگ و اندازه منتظر شماست.</p><Link href="/shop" className="button-primary">رفتن به فروشگاه <ArrowLeft size={17} /></Link></div></div>;
  return <div className="cart-page container-shell">
    <div className="cart-page-title"><div><span className="eyebrow">YOUR SELECTION</span><h1>سبد خرید</h1></div><span>{cart.count.toLocaleString("fa-IR")} قلم در سبد شما</span></div>
    <div className="cart-layout"><div className="cart-lines"><div className="cart-table-head"><span>محصول</span><span>تعداد</span><span>جمع</span></div><AnimatePresence initial={false}>{cart.items.map((item) => <motion.article layout className="cart-line" key={item.variantId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}><Link className="cart-line-image" href={`/product/${item.slug}`}><Image src={item.image} alt={item.name} fill sizes="140px" /></Link><div className="cart-line-product"><Link href={`/product/${item.slug}`}><strong>{item.name}</strong><small>{item.englishName}</small></Link><p>{item.color} · اندازهٔ {item.size}</p><span>{formatMoney(item.unitPrice)}</span><button className="remove-line" onClick={() => void mutate({ action: "remove", variantId: item.variantId })}><Trash2 size={14} /> حذف</button></div><div className="quantity-control"><button disabled={busy} onClick={() => void mutate({ action: "update", variantId: item.variantId, quantity: item.quantity - 1 })}><Minus size={15} /></button><span>{item.quantity.toLocaleString("fa-IR")}</span><button disabled={busy || item.quantity >= item.stock} onClick={() => void mutate({ action: "update", variantId: item.variantId, quantity: item.quantity + 1 })}><Plus size={15} /></button></div><strong className="cart-line-total">{formatMoney(item.lineTotal)}</strong>{item.quantity >= item.stock && <small className="stock-limit">حداکثر موجودی انتخاب شده است</small>}</motion.article>)}</AnimatePresence><Link href="/shop" className="text-link continue-shopping">ادامهٔ انتخاب از فروشگاه <ArrowLeft size={15} /></Link></div>
      <aside className="cart-summary"><span className="eyebrow">ORDER SUMMARY</span><h2>خلاصهٔ سفارش</h2><div className="shipping-choices"><h3>روش ارسال</h3><label className={cart.shippingMethod === "standard" ? "selected" : ""}><input type="radio" name="shipping" checked={cart.shippingMethod === "standard"} onChange={() => void mutate({ action: "shipping", method: "standard" })} /><Truck size={20} /><span><strong>پست پیشتاز</strong><small>۲ تا ۴ روز کاری</small></span><b>{cart.subtotal - cart.discount >= cart.settings.freeShippingThreshold ? "رایگان" : formatMoney(cart.settings.standardShipping)}</b></label><label className={cart.shippingMethod === "express" ? "selected" : ""}><input type="radio" name="shipping" checked={cart.shippingMethod === "express"} onChange={() => void mutate({ action: "shipping", method: "express" })} /><Zap size={20} /><span><strong>ارسال سریع</strong><small>تهران، روز کاری بعد</small></span><b>{cart.subtotal - cart.discount >= cart.settings.freeShippingThreshold ? "رایگان" : formatMoney(cart.settings.expressShipping)}</b></label></div>
        <form className="coupon-form" onSubmit={applyCoupon}><label htmlFor="coupon">کد تخفیف دارید؟</label><div><input id="coupon" dir="ltr" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="مثلاً HASTI10" /><button disabled={couponBusy || !coupon.trim()}>{couponBusy ? <span className="spinner" /> : "اعمال"}</button></div>{cart.couponCode && <p className={cart.discount ? "valid" : "invalid"}>{cart.couponCode} · {cart.couponMessage}<button type="button" onClick={() => void mutate({ action: "coupon", code: "" })}>حذف</button></p>}<small>برای اولین خرید بالای ۵ میلیون: HASTI10</small></form>
        <dl className="totals-list"><div><dt>جمع محصولات</dt><dd>{formatMoney(cart.subtotal)}</dd></div>{cart.discount > 0 && <div className="discount-row"><dt>تخفیف</dt><dd>− {formatMoney(cart.discount)}</dd></div>}<div><dt>هزینهٔ ارسال</dt><dd>{cart.shipping ? formatMoney(cart.shipping) : "رایگان"}</dd></div><div className="grand-total"><dt>مبلغ قابل پرداخت</dt><dd>{formatMoney(cart.total)}</dd></div></dl><Link href="/checkout" className="button-primary full">تکمیل نشانی و ثبت سفارش <ArrowLeft size={17} /></Link><p className="secure-note">موجودی سبد تا ثبت نهایی سفارش رزرو نمی‌شود.</p></aside>
    </div>
  </div>;
}
