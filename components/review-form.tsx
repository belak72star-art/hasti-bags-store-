"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export function ReviewForm({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const { notify } = useCart();
  async function submit(event: FormEvent) {
    event.preventDefault(); setSending(true);
    try {
      const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, name, rating, comment }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      notify(data.message); setOpen(false); setComment(""); setName("");
    } catch (error) { notify(error instanceof Error ? error.message : "ثبت دیدگاه ممکن نشد.", "error"); }
    finally { setSending(false); }
  }
  if (!open) return <button className="button-outline" onClick={() => setOpen(true)}>نوشتن دیدگاه</button>;
  return <form className="review-form" onSubmit={submit}><div className="review-form-head"><h3>تجربهٔ شما از این کیف</h3><button type="button" onClick={() => setOpen(false)}>بستن</button></div><div className="rating-input" aria-label="امتیاز"><span>امتیاز شما</span><div>{[1,2,3,4,5].map((value) => <button type="button" key={value} onClick={() => setRating(value)} aria-label={`${value} ستاره`}><Star size={22} fill={value <= rating ? "currentColor" : "none"} /></button>)}</div></div><div className="field-row"><label className="field-label">نام نمایشی<input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} /></label><span /><label className="field-label full-field">دیدگاه شما<textarea required minLength={12} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="از فرم، کیفیت چرم و تجربهٔ استفاده بنویسید…" /></label></div><button className="button-primary" disabled={sending}>{sending ? "در حال ثبت…" : "ثبت دیدگاه برای بررسی"}</button></form>;
}
