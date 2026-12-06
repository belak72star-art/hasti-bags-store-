"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, CheckCircle2, Clipboard, Clock3, PackageCheck } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatDate, formatMoney } from "@/lib/format";

type OrderData = { id: string; orderNumber: string; customerName: string; phone: string; province: string; city: string; address: string; postalCode: string; subtotal: number; discount: number; shipping: number; total: number; status: string; paymentStatus: string; paymentReference: string | null; createdAt: string; shippingMethod: string };
type ItemData = { id: string; productName: string; productSlug: string; variantName: string; image: string; unitPrice: number; quantity: number };

export function OrderReceivedClient() {
  const params = useSearchParams();
  const orderNumber = params.get("order") || "";
  const orderKey = params.get("key") || "";
  const { notify } = useCart();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [items, setItems] = useState<ItemData[]>([]);
  const [card, setCard] = useState({ cardNumber: "", cardHolder: "" });
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!orderNumber || !orderKey) { setError("لینک سفارش کامل نیست."); setLoading(false); return; }
    try {
      const response = await fetch(`/api/orders?order=${encodeURIComponent(orderNumber)}&key=${encodeURIComponent(orderKey)}`, { cache: "no-store" });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setOrder(data.order); setItems(data.items); setCard(data.paymentInfo);
    } catch (err) { setError(err instanceof Error ? err.message : "سفارش در دسترس نیست."); }
    finally { setLoading(false); }
  }, [orderNumber, orderKey]);
  useEffect(() => { void load(); }, [load]);

  async function copyCard() {
    try { await navigator.clipboard.writeText(card.cardNumber.replace(/\D/g, "")); notify("شمارهٔ کارت کپی شد."); }
    catch { notify("کپی خودکار ممکن نبود؛ شماره را دستی بردارید.", "error"); }
  }
  async function confirm(event: FormEvent) {
    event.preventDefault(); setSubmitting(true); setError("");
    try {
      const response = await fetch("/api/orders/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber, orderKey, reference }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setOrder((current) => current ? { ...current, paymentStatus: data.paymentStatus, status: data.status, paymentReference: reference } : current);
      notify("رسید شما ثبت شد و برای بررسی به کارگاه رسید.");
    } catch (err) { setError(err instanceof Error ? err.message : "ثبت رسید ممکن نشد."); }
    finally { setSubmitting(false); }
  }
  if (loading) return <div className="container-shell page-loading"><span className="spinner" /><p>در حال بازیابی امن سفارش…</p></div>;
  if (!order) return <div className="container-shell"><div className="empty-state"><PackageCheck size={44} strokeWidth={1} /><h1>سفارش پیدا نشد</h1><p>{error || "لینک معتبر نیست یا منقضی شده است."}</p><Link href="/track" className="button-primary">پیگیری با شمارهٔ سفارش</Link></div></div>;
  const awaiting = order.paymentStatus === "awaiting_transfer";
  return <div className="order-received container-shell">
    <section className="order-success-head"><span className="success-icon">{awaiting ? <CheckCircle2 size={35} /> : <PackageCheck size={35} />}</span><span className="eyebrow">ORDER {order.orderNumber}</span><h1>{awaiting ? "سفارش شما ثبت شد." : "رسید شما در کارگاه است."}</h1><p>{order.customerName} عزیز، {awaiting ? "برای نهایی شدن سفارش، مبلغ را کارت‌به‌کارت کنید و شمارهٔ پیگیری را در همین صفحه ثبت کنید." : "پرداخت شما پس از بررسی رسید تأیید می‌شود و نتیجه از طریق پیامک اطلاع‌رسانی خواهد شد."}</p><div className="order-meta"><span>شمارهٔ سفارش <strong dir="ltr">{order.orderNumber}</strong></span><span>تاریخ ثبت <strong>{formatDate(order.createdAt)}</strong></span></div></section>
    <div className="order-received-layout"><div>
      {awaiting ? <section className="payment-card-panel"><div className="payment-panel-title"><span>۰۱</span><div><h2>مبلغ را منتقل کنید</h2><p>مبلغ دقیق سفارش را به حساب زیر واریز کنید.</p></div></div><div className="bank-card"><span>HASTI BAGS · OFFLINE PAYMENT</span><button onClick={copyCard} dir="ltr"><strong>{card.cardNumber}</strong><Clipboard size={19} /></button><div><span>به نام</span><strong>{card.cardHolder}</strong></div></div><div className="payment-amount"><span>مبلغ قابل واریز</span><strong>{formatMoney(order.total)}</strong></div><p className="payment-warning">واریز به هر حساب دیگری مورد تأیید هستی نیست. رسید بانکی را تا تأیید سفارش نگه دارید.</p></section> : <section className="receipt-status"><CheckCircle2 size={28} /><div><h2>{order.paymentStatus === "paid" ? "پرداخت تأیید شده است" : "رسید در انتظار بررسی است"}</h2><p>شمارهٔ پیگیری ثبت‌شده: <b dir="ltr">{order.paymentReference}</b></p></div></section>}
      {awaiting && <form className="reference-form" onSubmit={confirm}><div className="payment-panel-title"><span>۰۲</span><div><h2>شمارهٔ پیگیری را ثبت کنید</h2><p>این شماره معمولاً در رسید بانکی با عنوان «شماره پیگیری» یا «مرجع» نوشته شده است.</p></div></div>{error && <div className="form-error">{error}</div>}<label className="field-label">شمارهٔ پیگیری رسید<input required minLength={6} inputMode="numeric" dir="ltr" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="مثلاً 123456789012" /></label><button className="button-primary" disabled={submitting}>{submitting ? <><span className="spinner" /> در حال ثبت…</> : "ثبت رسید برای بررسی"}</button><small>ثبت این فرم به معنای تأیید خودکار واریز نیست؛ کارگاه رسید را با گردش حساب تطبیق می‌دهد.</small></form>}
      <section className="order-items-panel"><h2>اقلام سفارش</h2>{items.map((item) => <div className="order-item" key={item.id}><div><Image src={item.image} alt={item.productName} fill sizes="80px" /></div><p><Link href={`/product/${item.productSlug}`}><strong>{item.productName}</strong></Link><span>{item.variantName}</span><small>تعداد: {item.quantity.toLocaleString("fa-IR")}</small></p><b>{formatMoney(item.unitPrice * item.quantity)}</b></div>)}</section>
    </div><aside className="order-details"><h2>جزئیات سفارش</h2><dl className="totals-list"><div><dt>جمع محصولات</dt><dd>{formatMoney(order.subtotal)}</dd></div>{order.discount > 0 && <div className="discount-row"><dt>تخفیف</dt><dd>− {formatMoney(order.discount)}</dd></div>}<div><dt>ارسال</dt><dd>{order.shipping ? formatMoney(order.shipping) : "رایگان"}</dd></div><div className="grand-total"><dt>مبلغ کل</dt><dd>{formatMoney(order.total)}</dd></div></dl><div className="delivery-address"><span>نشانی تحویل</span><p>{order.province}، {order.city}<br />{order.address}<br />کد پستی: {order.postalCode}</p><small>{order.shippingMethod === "express" ? "ارسال سریع" : "پست پیشتاز"}</small></div><div className="order-help"><Clock3 size={18} /><p>سؤالی دارید؟<br /><a href="tel:+982191002744">۰۲۱ ۹۱۰۰ ۲۷۴۴</a><br />شنبه تا چهارشنبه، ۱۰ تا ۱۸</p></div><Link href="/shop" className="button-outline full">بازگشت به فروشگاه</Link></aside></div>
  </div>;
}
