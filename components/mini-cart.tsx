"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatMoney } from "@/lib/format";

export function MiniCart() {
  const { cart, drawerOpen, setDrawerOpen, mutate, busy } = useCart();
  const pathname = usePathname();
  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setDrawerOpen(false); };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", close); };
  }, [drawerOpen, setDrawerOpen]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.button aria-label="بستن سبد" className="drawer-backdrop" onClick={() => setDrawerOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="cart-drawer" aria-label="سبد خرید" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
            <div className="drawer-head">
              <div><span className="eyebrow">HASTI BAGS</span><h2>سبد خرید <small>{cart?.count.toLocaleString("fa-IR") || "۰"}</small></h2></div>
              <button className="icon-button" onClick={() => setDrawerOpen(false)} aria-label="بستن"><X size={21} /></button>
            </div>
            {!cart || cart.items.length === 0 ? (
              <div className="empty-state compact"><ShoppingBag size={36} strokeWidth={1.2} /><h3>سبد شما هنوز خالی است</h3><p>از مجموعهٔ کیف‌های دست‌ساز، همراه روزهای خود را انتخاب کنید.</p><Link href="/shop" className="button-primary">دیدن مجموعه <ArrowLeft size={17} /></Link></div>
            ) : (
              <>
                <div className="drawer-lines">
                  <AnimatePresence initial={false}>
                    {cart.items.map((item) => (
                      <motion.article layout key={item.variantId} className="drawer-line" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30, height: 0 }}>
                        <Link href={`/product/${item.slug}`} className="drawer-line-image"><Image src={item.image} alt={item.name} fill sizes="100px" /></Link>
                        <div className="drawer-line-info">
                          <div><Link href={`/product/${item.slug}`}><strong>{item.name}</strong><span>{item.englishName}</span></Link><button onClick={() => void mutate({ action: "remove", variantId: item.variantId })} aria-label={`حذف ${item.name}`}><Trash2 size={15} /></button></div>
                          <p>{item.color} · {item.size}</p>
                          <div className="drawer-line-bottom">
                            <div className="quantity-control small">
                              <button disabled={busy} onClick={() => void mutate({ action: "update", variantId: item.variantId, quantity: item.quantity - 1 })} aria-label="کاهش"><Minus size={13} /></button>
                              <span>{item.quantity.toLocaleString("fa-IR")}</span>
                              <button disabled={busy || item.quantity >= item.stock} onClick={() => void mutate({ action: "update", variantId: item.variantId, quantity: item.quantity + 1 })} aria-label="افزایش"><Plus size={13} /></button>
                            </div>
                            <strong className="price-small">{formatMoney(item.lineTotal)}</strong>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="drawer-summary">
                  {cart.subtotal - cart.discount < cart.settings.freeShippingThreshold && <div className="shipping-progress"><p>تا ارسال رایگان {formatMoney(cart.settings.freeShippingThreshold - cart.subtotal + cart.discount)} مانده</p><div><motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, (cart.subtotal - cart.discount) / cart.settings.freeShippingThreshold * 100)}%` }} /></div></div>}
                  <div className="total-row"><span>جمع سبد</span><strong>{formatMoney(cart.total)}</strong></div>
                  <p className="summary-note">هزینهٔ ارسال{cart.shipping === 0 ? " رایگان است" : " در جمع بالا لحاظ شده"}.</p>
                  <Link href="/checkout" className="button-primary full">ادامه و ثبت سفارش <ArrowLeft size={18} /></Link>
                  <Link href="/cart" className="button-text full">مشاهده و ویرایش سبد</Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
