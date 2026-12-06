import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Package, RefreshCcw, ShieldCheck, Star } from "lucide-react";
import { CraftScene } from "@/components/craft-scene";
import { HomeHero } from "@/components/home-hero";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { getCatalog, getFeaturedReviews } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, reviews] = await Promise.all([getCatalog(), getFeaturedReviews()]);
  const featured = catalog.filter((product) => product.featured).slice(0, 4);
  const averageRating = reviews.length ? reviews.reduce((sum, { review }) => sum + review.rating, 0) / reviews.length : 0;
  return <>
    <HomeHero />
    <section className="service-strip container-shell" aria-label="خدمات فروشگاه">
      <div><Package strokeWidth={1.4} /><span><strong>ارسال با بسته‌بندی امن</strong><small>رایگان برای خرید بالای ۱۵ میلیون</small></span></div>
      <div><RefreshCcw strokeWidth={1.4} /><span><strong>۷ روز فرصت تعویض</strong><small>بدون استفاده و در بسته‌بندی اولیه</small></span></div>
      <div><ShieldCheck strokeWidth={1.4} /><span><strong>یک سال خدمات دوخت</strong><small>اصلاح یراق و دوخت در کارگاه هستی</small></span></div>
    </section>

    <section className="home-collection container-shell" id="collection">
      <Reveal className="section-heading"><div><span className="eyebrow">انتخاب کارگاه · ۰۱</span><h2>برای هر روز،<br />یک فرم تازه.</h2></div><div><p>مجموعهٔ هستی قرار نیست با هر فصل عوض شود. این چهار فرم، آشناترین همراهان ما برای کار، سفر و مهمانی‌اند.</p><Link href="/shop" className="text-link">دیدن همهٔ {catalog.length.toLocaleString("fa-IR")} مدل <ArrowLeft size={16} /></Link></div></Reveal>
      <div className="product-grid">{featured.map((product, index) => <Reveal key={product.id} delay={index * .09}><ProductCard product={product} priority={index < 2} /></Reveal>)}</div>
    </section>

    <CraftScene />

    <section className="material-story container-shell">
      <Reveal className="material-image"><Image src="/images/craft-detail.jpg" alt="بافت و دوخت چرم طبیعی" fill sizes="(max-width: 720px) 100vw, 50vw" /><div className="image-caption"><span>FULL-GRAIN LEATHER</span><span>طبیعی، تنفس‌پذیر، منحصربه‌فرد</span></div></Reveal>
      <Reveal className="material-copy" delay={.12}><span className="eyebrow">انتخاب ماده · ۰۳</span><h2>چرمی که با شما<br />کهنه می‌شود،<br /><em>نه فرسوده.</em></h2><p>ما فقط از بخش سالم و یکدست پوست استفاده می‌کنیم. دانه‌ها و تفاوت‌های ریز رنگ نقص نیستند؛ امضای طبیعی هر قطعه‌اند. با گذر زمان، سطح چرم برق لطیفی پیدا می‌کند و رنگش عمیق‌تر می‌شود.</p><dl><div><dt>منشأ چرم</dt><dd>دباغی‌های منتخب داخل ایران</dd></div><div><dt>نوع دباغ</dt><dd>ترکیبی با پرداخت گیاهی نهایی</dd></div><div><dt>نخ دوخت</dt><dd>پلی‌استر موم‌زده با مقاومت بالا</dd></div><div><dt>یراق‌آلات</dt><dd>برنج و زاماک با آبکاری ضدحساسیت</dd></div></dl><Link href="/journal#care" className="text-link">راهنمای نگهداری از چرم <ArrowLeft size={16} /></Link></Reveal>
    </section>

    <section className="category-editorial">
      <div className="container-shell"><Reveal className="section-heading"><div><span className="eyebrow">انتخاب بر اساس ریتم روز</span><h2>کدام همراهِ شماست؟</h2></div><p>حجم، وزن و شیوهٔ حمل را با روز واقعی خود بسنجید؛ نه فقط با عکس محصول.</p></Reveal>
      <div className="category-grid">
        {[{ slug: "yara", title: "روزهای کاری", text: "جا برای لپ‌تاپ، دفتر و نظم", image: "/images/bag-yara.jpg", category: "کیف اداری" }, { slug: "raha", title: "مسیرهای بی‌برنامه", text: "سبک، نرم و آزاد روی شانه", image: "/images/bag-raha.jpg", category: "کیف دوشی" }, { slug: "tara", title: "بعد از غروب", text: "کم‌حجم، دقیق و بدون اضافه", image: "/images/bag-tara.jpg", category: "کیف شب" }].map((item, index) => <Reveal key={item.slug} delay={index * .1}><Link className="category-card" href={`/shop?category=${encodeURIComponent(item.category)}`}><Image src={item.image} alt={item.title} fill sizes="(max-width: 720px) 100vw, 33vw" /><div className="category-card-overlay" /><div><span>۰{index + 1}</span><h3>{item.title}</h3><p>{item.text}</p><b>دیدن مدل‌ها <ArrowLeft size={17} /></b></div></Link></Reveal>)}</div></div>
    </section>

    <section className="reviews-section container-shell">
      <Reveal className="section-heading"><div><span className="eyebrow">از شما، برای شما</span><h2>تجربهٔ همراهان هستی.</h2></div><div className="rating-summary"><strong>{averageRating.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}</strong><span><i>{[1,2,3,4,5].map((star) => <Star key={star} size={14} fill={star <= Math.round(averageRating) ? "currentColor" : "none"} />)}</i><small>از دیدگاه‌های تأییدشدهٔ خریداران</small></span></div></Reveal>
      <div className="review-grid">{reviews.slice(0, 3).map(({ review, productName, productSlug }, index) => <Reveal key={review.id} delay={index * .1}><blockquote className="review-card"><div className="review-stars">{Array.from({ length: review.rating }).map((_, star) => <Star key={star} size={13} fill="currentColor" />)}</div><p>«{review.comment}»</p><footer><span><strong>{review.name}</strong><small>خریدار کیف <Link href={`/product/${productSlug}`}>{productName}</Link></small></span><ShieldCheck size={20} strokeWidth={1.4} /></footer></blockquote></Reveal>)}</div>
    </section>

    <section className="home-faq container-shell"><Reveal><span className="eyebrow">قبل از انتخاب</span><h2>چند پاسخ روشن.</h2></Reveal><div className="faq-list">{[
      ["چرم طبیعی بودن محصولات چطور تضمین می‌شود؟", "روی برچسب داخلی هر کیف، نوع چرم و شمارهٔ سریال ساخت درج شده است. تنوع دانه و رنگ، بخشی از ماهیت چرم طبیعی است و پیش از ارسال، تصویر مدل انتخابی برایتان قابل بررسی است."],
      ["اگر رنگ یا اندازه مناسبم نبود چه کنم؟", "تا ۷ روز پس از تحویل، در صورت استفاده‌نشدن و سالم بودن برچسب و بسته‌بندی، می‌توانید درخواست تعویض مدل یا رنگ ثبت کنید. هزینهٔ ارسال مرجوعی در تعویض اول با هستی است."],
      ["سفارش من چه زمانی ارسال می‌شود؟", "مدل‌های آماده در روز کاری بعد ارسال می‌شوند. زمان ساخت مدل‌های سفارشی روی صفحهٔ همان محصول نوشته شده و پیش از ارسال، کد رهگیری برایتان پیامک می‌شود."],
      ["امکان حک نام یا بسته‌بندی هدیه هست؟", "بسته‌بندی پارچه‌ای و کارت دست‌نویس رایگان است. برای حک حروف روی برچسب چرمی، پیش از ثبت سفارش با کارگاه تماس بگیرید تا محل و زمان ساخت هماهنگ شود."],
    ].map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>۰{(index + 1).toLocaleString("fa-IR")}</span>{question}<i /></summary><p>{answer}</p></details>)}</div></section>

    <section className="closing-cta"><Image src="/images/hasti-hero.jpg" alt="مجموعهٔ کیف‌های هستی" fill sizes="100vw" /><div className="closing-overlay" /><Reveal className="closing-copy"><span className="eyebrow light">مجموعهٔ هستی را از نزدیک ببینید</span><h2>انتخابی که سال‌ها<br />با شما می‌ماند.</h2><Link href="/shop" className="button-primary">شروع انتخاب <ArrowLeft size={18} /></Link></Reveal></section>
  </>;
}
