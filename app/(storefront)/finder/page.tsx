import type { Metadata } from "next";
import { BagFinder } from "@/components/bag-finder";
import { getCatalog } from "@/lib/store-data";

export const metadata: Metadata = { title: "راهنمای انتخاب کیف", description: "با چهار پرسش کوتاه، نزدیک‌ترین مدل هستی به کاربرد، ظرفیت، حمل و رنگ موردنظر خود را پیدا کنید." };
export const dynamic = "force-dynamic";

export default async function FinderPage() {
  const products = await getCatalog();
  return <div className="finder-page container-shell"><section className="finder-intro"><span className="eyebrow">FIND YOUR HASTI</span><h1>کیفِ روزهای شما<br />کدام است؟</h1><p>به جای انتخاب از روی عکس، از عادت‌های واقعی‌تان شروع کنید. چهار پاسخ کوتاه، مدل‌های نزدیک‌تر را از مجموعهٔ زندهٔ فروشگاه پیشنهاد می‌کند.</p></section>{products.length > 0 ? <BagFinder products={products} /> : <div className="empty-state"><h2>راهنما موقتاً در دسترس نیست</h2><p>پس از فعال‌شدن مدل‌های فروشگاه، پیشنهادها اینجا ساخته می‌شوند.</p></div>}</div>;
}
