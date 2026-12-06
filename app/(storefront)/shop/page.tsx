import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog-view";
import { getCatalog } from "@/lib/store-data";

export const metadata: Metadata = { title: "فروشگاه کیف‌های چرم", description: "مشاهده و فیلتر مجموعهٔ کامل کیف‌های چرم طبیعی دست‌ساز هستی." };
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ category?: string; sort?: string; q?: string }>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const [products, params] = await Promise.all([getCatalog(), searchParams]);
  return <>
    <section className="page-intro shop-intro"><div className="container-shell"><span className="eyebrow">THE COLLECTION · {products.length.toLocaleString("fa-IR")} FORMS</span><h1>مجموعهٔ هستی</h1><p>هر مدل در تعداد محدود و با چرم طبیعی ساخته می‌شود. فرم، رنگ و اندازه را متناسب با روزهای خود انتخاب کنید؛ موجودی هر ترکیب جداگانه به‌روز است.</p></div></section>
    {products.length > 0 ? <CatalogView products={products} initialCategory={params.category} initialSort={params.sort} initialQuery={params.q} /> : <div className="container-shell"><div className="empty-state"><h2>مجموعه در حال به‌روزرسانی است</h2><p>در حال حاضر مدل فعالی برای نمایش وجود ندارد. کمی بعد دوباره سر بزنید.</p></div></div>}
  </>;
}
