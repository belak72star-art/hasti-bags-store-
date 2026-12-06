"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatMoney } from "@/lib/format";

type SearchResult = { id: string; slug: string; name: string; englishName: string; price: number; image: string; category: string; totalStock: number };

export function SiteHeader({ announcement }: { announcement: string }) {
  const { cart, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        setResults(data.products || []);
      } finally { setSearching(false); }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setSearchOpen(false); setMenuOpen(false); } };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);

  const nav = [{ href: "/shop", label: "فروشگاه" }, { href: "/shop?category=کیف دوشی", label: "کیف‌های دوشی" }, { href: "/about", label: "قصهٔ هستی" }, { href: "/journal", label: "دفترچهٔ چرم" }, { href: "/track", label: "پیگیری سفارش" }];

  return (
    <>
      <div className="announcement">{announcement}<span>ارسال به سراسر ایران</span></div>
      <header className="site-header">
        <div className="header-inner container-shell">
          <button className="icon-button mobile-only" onClick={() => setMenuOpen(true)} aria-label="باز کردن منو"><Menu size={22} /></button>
          <Link href="/" className="wordmark" aria-label="هستی بگز، صفحهٔ اصلی"><strong>HASTI</strong><span>BAGS · ATELIER</span></Link>
          <nav className="desktop-nav" aria-label="منوی اصلی">{nav.map((item) => <Link key={item.href + item.label} href={item.href}>{item.label}</Link>)}</nav>
          <div className="header-actions">
            <button className="header-action" onClick={() => setSearchOpen(true)} aria-label="جست‌وجو"><Search size={20} /><span className="action-label">جست‌وجو</span></button>
            <button className="header-action cart-trigger" onClick={() => setDrawerOpen(true)} aria-label="باز کردن سبد خرید"><ShoppingBag size={20} /><span className="action-label">سبد خرید</span><motion.span key={cart?.count || 0} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="cart-count">{(cart?.count || 0).toLocaleString("fa-IR")}</motion.span></button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menuOpen && <>
          <motion.button className="drawer-backdrop" aria-label="بستن منو" onClick={() => setMenuOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="mobile-menu" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
            <div className="drawer-head"><span className="wordmark"><strong>HASTI</strong><span>BAGS · ATELIER</span></span><button className="icon-button" onClick={() => setMenuOpen(false)}><X /></button></div>
            <nav>{nav.map((item, index) => <motion.div key={item.href + item.label} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}><Link href={item.href} onClick={() => setMenuOpen(false)}>{item.label}<ArrowLeft size={18} /></Link></motion.div>)}</nav>
            <p>کیف‌هایی برای ماندن؛ ساخته‌شده با چرم طبیعی و دوخت دست در کارگاه هستی.</p>
          </motion.aside>
        </>}
        {searchOpen && <motion.div className="search-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="search-panel" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>
            <div className="search-top"><span className="eyebrow">جست‌وجو در مجموعه</span><button className="icon-button" onClick={() => setSearchOpen(false)}><X /></button></div>
            <div className="search-input"><Search size={26} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="نام کیف، رنگ یا نوع مدل…" aria-label="جست‌وجوی محصول" /></div>
            <div className="search-results">
              {query.trim().length < 2 && <div className="search-suggestions"><span>پیشنهاد:</span>{["آوا", "کیف دوشی", "مشکی", "هندسه"].map((text) => <button key={text} onClick={() => setQuery(text)}>{text}</button>)}</div>}
              {searching && <p className="muted">در حال جست‌وجو…</p>}
              {!searching && query.length >= 2 && results.length === 0 && <p className="muted">نتیجه‌ای پیدا نشد؛ نام دیگری را امتحان کنید.</p>}
              {results.map((product) => <Link onClick={() => setSearchOpen(false)} href={`/product/${product.slug}`} className="search-result" key={product.id}><div className="search-result-image"><Image src={product.image} alt={product.name} fill sizes="80px" /></div><div><strong>{product.name} <small>{product.englishName}</small></strong><span>{product.category}</span></div><div><strong>{formatMoney(product.price)}</strong><span>{product.totalStock > 0 ? "موجود" : "ناموجود"}</span></div></Link>)}
            </div>
          </motion.div>
          <button className="search-dismiss" onClick={() => setSearchOpen(false)} aria-label="بستن جست‌وجو" />
        </motion.div>}
      </AnimatePresence>
    </>
  );
}
