"use client";

import { useMemo, useState } from "react";
import { Check, Minus, Plus, Share2, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatMoney } from "@/lib/format";
import type { Variant } from "@/lib/store-data";

export function ProductPurchase({ productId, productName, slug, basePrice, compareAtPrice, variants }: { productId: string; productName: string; slug: string; basePrice: number; compareAtPrice: number | null; variants: Variant[] }) {
  void productId;
  const { add, busy, notify } = useCart();
  const first = variants.find((variant) => variant.active && variant.stock > 0) || variants[0];
  const [color, setColor] = useState(first?.color || "");
  const [size, setSize] = useState(first?.size || "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const colors = useMemo(() => Array.from(new Map(variants.map((variant) => [variant.color, variant.colorHex])).entries()), [variants]);
  const sizes = useMemo(() => Array.from(new Set(variants.map((variant) => variant.size))), [variants]);
  const selected = variants.find((variant) => variant.color === color && variant.size === size && variant.active);
  const available = Boolean(selected && selected.stock > 0);

  function chooseColor(nextColor: string) {
    setColor(nextColor); setAdded(false); setQuantity(1);
    const exact = variants.find((variant) => variant.color === nextColor && variant.size === size && variant.active && variant.stock > 0);
    if (!exact) {
      const nextSize = variants.find((variant) => variant.color === nextColor && variant.active && variant.stock > 0);
      if (nextSize) setSize(nextSize.size);
    }
  }

  async function addItem() {
    if (!selected || !available) return;
    const success = await add(selected.id, quantity);
    if (success) { setAdded(true); window.setTimeout(() => setAdded(false), 2500); }
  }

  async function share() {
    const url = `${window.location.origin}/product/${slug}`;
    try {
      if (navigator.share) await navigator.share({ title: `کیف ${productName} | HASTI BAGS`, url });
      else { await navigator.clipboard.writeText(url); notify("لینک محصول کپی شد."); }
    } catch (error) { if ((error as Error).name !== "AbortError") notify("اشتراک‌گذاری ممکن نشد.", "error"); }
  }

  return <div className="purchase-box">
    <div className="purchase-price"><strong>{formatMoney(basePrice + (selected?.priceDelta || 0))}</strong>{compareAtPrice && !selected?.priceDelta && <del>{formatMoney(compareAtPrice)}</del>}<button className="icon-button" onClick={share} aria-label="اشتراک‌گذاری محصول"><Share2 size={17} /></button></div>
    <fieldset className="variant-field"><legend>رنگ: <strong>{color}</strong></legend><div className="color-options">{colors.map(([name, hex]) => {
      const buyable = variants.some((variant) => variant.color === name && variant.active && variant.stock > 0);
      return <button type="button" key={name} disabled={!buyable} className={color === name ? "selected" : ""} onClick={() => chooseColor(name)} aria-label={`رنگ ${name}${buyable ? "" : "، ناموجود"}`} title={`${name}${buyable ? "" : " — ناموجود"}`}><i style={{ background: hex }} /><span>{name}</span>{color === name && <Check size={13} />}</button>;
    })}</div></fieldset>
    <fieldset className="variant-field"><legend>اندازه: <strong>{size}</strong></legend><div className="size-options">{sizes.map((item) => {
      const variant = variants.find((entry) => entry.color === color && entry.size === item && entry.active);
      const buyable = Boolean(variant && variant.stock > 0);
      return <button type="button" key={item} disabled={!buyable} className={size === item ? "selected" : ""} onClick={() => { setSize(item); setQuantity(1); setAdded(false); }}>{item}{!buyable && <small>ناموجود</small>}</button>;
    })}</div></fieldset>
    <div className="stock-note">{selected && selected.stock > 0 ? <><i className="in-stock" />{selected.stock <= 3 ? `فقط ${selected.stock.toLocaleString("fa-IR")} عدد از این ترکیب باقی مانده` : "موجود در کارگاه و آمادهٔ سفارش"}</> : <><i className="out-of-stock" />این ترکیب در حال حاضر ناموجود است</>}</div>
    <div className="add-row"><div className="quantity-control"><button disabled={!available || quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="کاهش تعداد"><Minus size={15} /></button><span>{quantity.toLocaleString("fa-IR")}</span><button disabled={!available || !selected || quantity >= selected.stock} onClick={() => setQuantity((value) => value + 1)} aria-label="افزایش تعداد"><Plus size={15} /></button></div><button className={`button-primary add-button ${added ? "added" : ""}`} disabled={!available || busy} onClick={() => void addItem()}>{busy ? <><span className="spinner" /> در حال افزودن…</> : added ? <><Check size={18} /> به سبد اضافه شد</> : available ? <><ShoppingBag size={18} /> افزودن به سبد خرید</> : "اتمام موجودی این ترکیب"}</button></div>
    <p className="purchase-assurance">پرداخت امن کارت‌به‌کارت · ۷ روز فرصت تعویض · یک سال خدمات دوخت</p>
  </div>;
}
