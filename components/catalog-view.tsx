"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard, type CardProduct } from "@/components/product-card";

type CatalogProduct = CardProduct & { createdAt: string | Date; description: string; collection: string };

export function CatalogView({ products, initialCategory = "همه", initialSort = "featured", initialQuery = "" }: { products: CatalogProduct[]; initialCategory?: string; initialSort?: string; initialQuery?: string }) {
  const categories = useMemo(() => ["همه", ...Array.from(new Set(products.map((product) => product.category)))], [products]);
  const colors = useMemo(() => Array.from(new Set(products.flatMap((product) => product.variants.map((variant) => variant.color)))).sort(), [products]);
  const highestPrice = useMemo(() => Math.max(...products.map((product) => product.price)), [products]);
  const [category, setCategory] = useState(categories.includes(initialCategory) ? initialCategory : "همه");
  const [color, setColor] = useState("همه");
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState(initialSort);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [maxPrice, setMaxPrice] = useState(highestPrice);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("fa");
    const result = products.filter((product) => {
      const searchMatch = !normalized || `${product.name} ${product.englishName} ${product.description} ${product.collection}`.toLocaleLowerCase("fa").includes(normalized);
      return searchMatch && (category === "همه" || product.category === category) && (color === "همه" || product.variants.some((variant) => variant.color === color)) && (!onlyAvailable || product.totalStock > 0) && product.price <= maxPrice;
    });
    return result.sort((a, b) => sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : sort === "newest" ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() : Number(b.totalStock > 0) - Number(a.totalStock > 0));
  }, [products, query, category, color, onlyAvailable, maxPrice, sort]);

  const reset = () => { setCategory("همه"); setColor("همه"); setQuery(""); setOnlyAvailable(false); setMaxPrice(highestPrice); };
  const activeFilters = Number(category !== "همه") + Number(color !== "همه") + Number(onlyAvailable) + Number(maxPrice !== highestPrice);
  const filterContent = <>
    <div className="filter-block"><h3>دسته‌بندی</h3><div className="filter-options">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}><span>{item}</span><small>{item === "همه" ? products.length.toLocaleString("fa-IR") : products.filter((product) => product.category === item).length.toLocaleString("fa-IR")}</small></button>)}</div></div>
    <div className="filter-block"><h3>رنگ چرم</h3><select className="field" value={color} onChange={(event) => setColor(event.target.value)}><option value="همه">همهٔ رنگ‌ها</option>{colors.map((item) => <option key={item}>{item}</option>)}</select></div>
    <div className="filter-block"><h3>حداکثر قیمت</h3><input className="price-range" type="range" min={Math.min(...products.map((product) => product.price))} max={highestPrice} step={100000} value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} aria-label="حداکثر قیمت" /><div className="range-label"><span>{maxPrice.toLocaleString("fa-IR")} تومان</span><button onClick={() => setMaxPrice(highestPrice)}>بدون محدودیت</button></div></div>
    <div className="filter-block"><label className="switch-row"><span><strong>فقط موجودها</strong><small>پنهان کردن مدل‌های اتمام‌موجودی</small></span><input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} /><i /></label></div>
    {activeFilters > 0 && <button className="clear-filters" onClick={reset}>پاک کردن {activeFilters.toLocaleString("fa-IR")} فیلتر <X size={14} /></button>}
  </>;

  return <div className="catalog-layout container-shell">
    <aside className="catalog-sidebar"><div className="filter-title"><SlidersHorizontal size={17} /><strong>فیلتر مجموعه</strong></div>{filterContent}</aside>
    <div className="catalog-content">
      <div className="catalog-toolbar"><div className="catalog-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجو در نتایج…" aria-label="جست‌وجو در نتایج" />{query && <button onClick={() => setQuery("")} aria-label="پاک کردن"><X size={15} /></button>}</div><span className="result-count">{filtered.length.toLocaleString("fa-IR")} مدل</span><button className="mobile-filter-button" onClick={() => setFiltersOpen(true)}><Filter size={16} /> فیلتر {activeFilters > 0 && `(${activeFilters.toLocaleString("fa-IR")})`}</button><label className="sort-select"><span>مرتب‌سازی:</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">پیشنهاد هستی</option><option value="newest">تازه‌ترین</option><option value="price-asc">کمترین قیمت</option><option value="price-desc">بیشترین قیمت</option></select><ChevronDown size={14} /></label></div>
      {filtered.length > 0 ? <motion.div layout className="product-grid catalog-grid"><AnimatePresence mode="popLayout">{filtered.map((product) => <motion.div layout key={product.id} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .94 }} transition={{ duration: .3 }}><ProductCard product={product} /></motion.div>)}</AnimatePresence></motion.div> : <div className="empty-state"><Search size={35} strokeWidth={1.2} /><h3>مدلی با این ترکیب پیدا نشد</h3><p>فیلترها را کمتر کنید یا عبارت دیگری جست‌وجو کنید.</p><button className="button-outline" onClick={reset}>نمایش همهٔ مدل‌ها</button></div>}
    </div>
    <AnimatePresence>{filtersOpen && <><motion.button className="drawer-backdrop" aria-label="بستن فیلتر" onClick={() => setFiltersOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} /><motion.aside className="filter-drawer" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 30 }}><div className="drawer-head"><strong>فیلتر مجموعه</strong><button className="icon-button" onClick={() => setFiltersOpen(false)}><X size={19} /></button></div><div className="filter-drawer-scroll">{filterContent}</div><button className="button-primary full" onClick={() => setFiltersOpen(false)}>نمایش {filtered.length.toLocaleString("fa-IR")} مدل</button></motion.aside></>}</AnimatePresence>
  </div>;
}
