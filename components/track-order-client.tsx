"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Check, CircleDashed, Package, Search, Truck } from "lucide-react";
import { formatDate, formatMoney } from "@/lib/format";

type TrackedOrder = { orderNumber: string; status: string; paymentStatus: string; customerName: string; city: string; province: string; total: number; createdAt: string };
type TrackedItem = { id: string; productName: string; productSlug: string; variantName: string; image: string; quantity: number; unitPrice: number };
const steps = [{ key: "pending_payment", label: "ثبت سفارش" }, { key: "processing", label: "آماده‌سازی" }, { key: "shipped", label: "ارسال" }, { key: "delivered", label: "تحویل" }];

export function TrackOrderClient() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [items, setItems] = useState<TrackedItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function track(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setOrder(null);
    try {
      const response = await fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber, phone }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setOrder(data.order); setItems(data.items);
    } catch (err) { setError(err instanceof Error ? err.message : "پیگیری ممکن نشد."); }
    finally { setLoading(false); }
  }
  const statusIndex = order ? order.status === "pending_payment" ? 0 : order.status === "processing" || order.status === "paid" ? 1 : order.status === "shipped" ? 2 : order.status === "delivered" ? 3 : -1 : -1;
  return <div className="track-page container-shell"><section className="track-intro"><span className="eyebrow">ORDER TRACKING</span><h1>سفارش من کجاست؟</h1><p>شمارهٔ سفارش و موبایلی که هنگام ثبت وارد کرده‌اید را بنویسید. اطلاعات سفارش بدون نیاز به ساخت حساب نمایش داده می‌شود.</p></section><form className="track-form" onSubmit={track}><label className="field-label">شمارهٔ سفارش<input required dir="ltr" value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} placeholder="HB1234567890" /></label><label className="field-label">شمارهٔ موبایل<input required dir="ltr" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="09121234567" /></label><button className="button-primary" disabled={loading}>{loading ? <span className="spinner" /> : <Search size={17} />} پیگیری سفارش</button></form>{error && <div className="form-error track-error">{error}</div>}{order && <section className="tracking-result"><div className="tracking-result-head"><div><span>سفارش <b dir="ltr">{order.orderNumber}</b></span><h2>{order.customerName} عزیز، وضعیت سفارش شما</h2><p>ثبت‌شده در {formatDate(order.createdAt)} · مقصد {order.province}، {order.city}</p></div><strong>{formatMoney(order.total)}</strong></div>{statusIndex < 0 ? <div className="cancelled-order">این سفارش لغو شده است. برای جزئیات با کارگاه تماس بگیرید.</div> : <div className="tracking-steps">{steps.map((step, index) => <div key={step.key} className={index <= statusIndex ? "complete" : ""}><span>{index < statusIndex ? <Check size={17} /> : index === statusIndex ? index === 2 ? <Truck size={19} /> : <Package size={19} /> : <CircleDashed size={17} />}</span><strong>{step.label}</strong><small>{index === 0 ? "سفارش در سیستم ثبت شد" : index === 1 ? order.paymentStatus === "review" ? "رسید در حال بررسی است" : "آماده‌سازی در کارگاه" : index === 2 ? "تحویل به شرکت ارسال" : "تحویل به گیرنده"}</small>{index < steps.length - 1 && <i />}</div>)}</div>}<div className="tracking-items">{items.map((item) => <div key={item.id}><div><Image src={item.image} alt={item.productName} fill sizes="65px" /></div><p><Link href={`/product/${item.productSlug}`}><strong>{item.productName}</strong></Link><span>{item.variantName} · {item.quantity.toLocaleString("fa-IR")} عدد</span></p><b>{formatMoney(item.unitPrice * item.quantity)}</b></div>)}</div></section>}</div>;
}
