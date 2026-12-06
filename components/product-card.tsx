import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/format";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  category: string;
  image: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  totalStock: number;
  variants: Array<{ color: string; colorHex: string }>;
};

export function ProductCard({ product, priority = false }: { product: CardProduct; priority?: boolean }) {
  const colors = Array.from(new Map(product.variants.map((variant) => [variant.color, variant.colorHex])).entries());
  return <article className="product-card">
    <Link href={`/product/${product.slug}`} className="product-media" aria-label={`مشاهده کیف ${product.name}`}>
      <Image src={product.image} alt={`کیف چرم ${product.name}`} fill sizes="(max-width: 720px) 50vw, (max-width: 1050px) 33vw, 25vw" priority={priority} />
      {product.badge && <span className="badge">{product.badge}</span>}
      <span className="product-quick">{product.totalStock > 0 ? "مشاهده و انتخاب مدل" : "مشاهدهٔ جزئیات · ناموجود"}</span>
    </Link>
    <div className="product-card-info">
      <div><Link href={`/product/${product.slug}`} className="product-card-title"><strong>{product.name}</strong><small>{product.englishName}</small></Link><p className="product-card-category">{product.category} · چرم طبیعی</p><div className="product-swatches" aria-label={`${colors.length} رنگ`}>{colors.map(([name, hex]) => <i key={name} style={{ background: hex }} title={name} />)}</div></div>
      <div><span className="price">{formatMoney(product.price)}{product.compareAtPrice && <span className="price-old">{formatMoney(product.compareAtPrice)}</span>}</span>{product.totalStock === 0 && <div className="sold-out-label">اتمام موجودی</div>}</div>
    </div>
  </article>;
}
