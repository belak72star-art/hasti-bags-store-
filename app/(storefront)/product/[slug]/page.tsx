import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronLeft, Package, Ruler, ShieldCheck, Star } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { ProductPurchase } from "@/components/product-purchase";
import { ReviewForm } from "@/components/review-form";
import { Reveal } from "@/components/reveal";
import { getCatalog, getProduct } from "@/lib/store-data";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: `کیف ${product.name} ${product.englishName}`, description: product.description } : { title: "محصول پیدا نشد" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, catalog] = await Promise.all([getProduct(slug), getCatalog()]);
  if (!product) notFound();
  const related = catalog.filter((item) => item.id !== product.id && (item.category === product.category || item.collection === product.collection)).slice(0, 3);
  const average = product.reviews.length ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length : 0;
  return <>
    <div className="container-shell product-breadcrumb breadcrumbs"><Link href="/">خانه</Link><ChevronLeft size={12} /><Link href="/shop">فروشگاه</Link><ChevronLeft size={12} /><span>کیف {product.name}</span></div>
    <section className="product-main container-shell">
      <div className="product-gallery"><div className="product-main-image"><Image src={product.image} alt={`کیف چرم ${product.name}`} fill priority sizes="(max-width: 800px) 100vw, 58vw" />{product.badge && <span className="badge">{product.badge}</span>}<span className="product-image-index">01 / PRODUCT VIEW</span></div><div className="product-detail-image"><Image src={product.image} alt={`جزئیات بافت چرم ${product.name}`} fill sizes="(max-width: 800px) 100vw, 58vw" /><span>نمای نزدیک از بافت و فرم</span></div></div>
      <div className="product-info"><div className="product-info-sticky"><span className="eyebrow">{product.collection}</span><div className="product-name-row"><h1>{product.name}<small>{product.englishName}</small></h1><span>{product.category}</span></div>{product.reviews.length > 0 && <a href="#reviews" className="product-rating"><span>{Array.from({ length: 5 }).map((_, index) => <Star key={index} size={13} fill={index < Math.round(average) ? "currentColor" : "none"} />)}</span><b>{average.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}</b><small>({product.reviews.length.toLocaleString("fa-IR")} دیدگاه)</small></a>}<p className="product-description">{product.description}</p><ProductPurchase productId={product.id} productName={product.name} slug={product.slug} basePrice={product.price} compareAtPrice={product.compareAtPrice} variants={product.variants} /><div className="product-service-notes"><div><Package size={20} /><span><strong>{product.delivery}</strong><small>کد رهگیری پس از ارسال پیامک می‌شود.</small></span></div><div><ShieldCheck size={20} /><span><strong>خدمات یک‌سالهٔ کارگاه</strong><small>شامل اصلاح دوخت و بررسی یراق‌آلات.</small></span></div></div></div></div>
    </section>

    <section className="product-story"><div className="container-shell product-story-grid"><Reveal><span className="eyebrow">THE STORY BEHIND {product.englishName}</span><h2>فرمی که از یک خط<br />شروع شد.</h2><div className="story-number">{product.englishName.slice(0, 1)}<small>طراحی و ساخت در تهران</small></div></Reveal><Reveal delay={.15}><p className="story-lead">{product.story}</p><div className="product-specs"><div className="spec-material"><span>جنس بدنه</span><strong>{product.material}</strong></div><div className="spec-dimensions"><Ruler size={24} /><span><small>ابعاد و وزن</small><strong>{product.dimensions}</strong><b>{product.weight}</b></span></div><dl><div><dt>آستر</dt><dd>{product.lining}</dd></div><div><dt>یراق‌آلات</dt><dd>{product.hardware}</dd></div></dl><ul>{product.details.map((detail) => <li key={detail}><Check size={15} />{detail}</li>)}</ul></div></Reveal></div></section>

    <section className="product-care container-shell"><div><span className="eyebrow">مراقبت و تحویل</span><h2>برای اینکه بیشتر<br />همراهتان بماند.</h2></div><div className="care-accordions"><details open><summary>نگهداری روزمره و تمیز کردن <i /></summary><p>{product.care}</p></details><details><summary>زمان ساخت و ارسال <i /></summary><p>{product.delivery}. مدل‌های آماده در روز کاری بعد تحویل پست می‌شوند و زمان تقریبی تحویل بر اساس شهر مقصد اعلام می‌شود.</p></details><details><summary>شرایط تعویض و خدمات <i /></summary><p>تا هفت روز پس از تحویل، محصول استفاده‌نشده با برچسب و بسته‌بندی اولیه قابل تعویض است. خدمات اصلاح دوخت و بررسی یراق تا یک سال در کارگاه انجام می‌شود.</p></details></div></section>

    <section className="product-reviews container-shell" id="reviews"><div className="section-heading"><div><span className="eyebrow">REAL EXPERIENCES</span><h2>دیدگاه دربارهٔ {product.name}</h2></div><ReviewForm productId={product.id} /></div>{product.reviews.length ? <div className="review-grid">{product.reviews.map((review) => <blockquote className="review-card" key={review.id}><div className="review-stars">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} size={13} fill="currentColor" />)}</div><p>«{review.comment}»</p><footer><span><strong>{review.name}</strong><small>دیدگاه تأییدشده</small></span><ShieldCheck size={20} /></footer></blockquote>)}</div> : <div className="no-reviews"><p>هنوز دیدگاهی برای این مدل منتشر نشده است.</p><span>اگر {product.name} را دارید، اولین تجربه را بنویسید.</span></div>}</section>

    {related.length > 0 && <section className="related-products container-shell"><div className="section-heading"><div><span className="eyebrow">شاید این‌ها را هم دوست داشته باشید</span><h2>فرم‌های نزدیک.</h2></div><Link href="/shop" className="text-link">همهٔ مجموعه</Link></div><div className="product-grid related-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
  </>;
}
