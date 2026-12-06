import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeed } from "@/db/seed";
import { coupons, orderItems, orders, products, reviews, settings, variants } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";

export type Variant = typeof variants.$inferSelect;
export type Product = typeof products.$inferSelect;
export type ProductWithVariants = Product & { variants: Variant[]; totalStock: number };
export type StoreSettings = typeof settings.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;

export function formatMoney(value: number) {
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export async function getSettings(): Promise<StoreSettings> {
  await ensureSeed();
  const [row] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (!row) throw new Error("تنظیمات فروشگاه در دسترس نیست.");
  return row;
}

export async function getCatalog(includeInactive = false): Promise<ProductWithVariants[]> {
  await ensureSeed();
  const rows = await db.select().from(products).orderBy(asc(products.createdAt), asc(products.name));
  const variantRows = await db.select().from(variants).orderBy(asc(variants.sku));
  return rows
    .filter((product) => includeInactive || product.status === "active")
    .map((product) => {
      const productVariants = variantRows.filter((variant) => variant.productId === product.id);
      return {
        ...product,
        variants: productVariants,
        totalStock: productVariants.filter((variant) => variant.active).reduce((sum, variant) => sum + variant.stock, 0),
      };
    });
}

export async function getProduct(slug: string) {
  await ensureSeed();
  const [product] = await db.select().from(products).where(and(eq(products.slug, slug), eq(products.status, "active"))).limit(1);
  if (!product) return null;
  const productVariants = await db.select().from(variants).where(eq(variants.productId, product.id)).orderBy(asc(variants.sku));
  const productReviews = await db.select().from(reviews)
    .where(and(eq(reviews.productId, product.id), eq(reviews.approved, true)))
    .orderBy(desc(reviews.createdAt));
  return {
    ...product,
    variants: productVariants,
    totalStock: productVariants.filter((variant) => variant.active).reduce((sum, variant) => sum + variant.stock, 0),
    reviews: productReviews,
  };
}

export async function getFeaturedReviews() {
  await ensureSeed();
  return db.select({ review: reviews, productName: products.name, productSlug: products.slug })
    .from(reviews).innerJoin(products, eq(reviews.productId, products.id))
    .where(eq(reviews.approved, true)).orderBy(desc(reviews.rating), desc(reviews.createdAt)).limit(6);
}

export async function getOrderByKey(orderNumber: string, orderKey: string) {
  const [order] = await db.select().from(orders)
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.orderKey, orderKey))).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export async function getOrderForTracking(orderNumber: string, phone: string) {
  const normalizedPhone = normalizeDigits(phone).replace(/\D/g, "");
  const [order] = await db.select().from(orders)
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.phone, normalizedPhone))).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export async function getAdminData() {
  await requireAdmin();
  await ensureSeed();
  const [productRows, orderRows, itemRows, discountRows, reviewRows, settingRows] = await Promise.all([
    getCatalog(true),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100),
    db.select().from(orderItems),
    db.select().from(coupons).orderBy(desc(coupons.active), asc(coupons.code)),
    db.select({ review: reviews, productName: products.name }).from(reviews).innerJoin(products, eq(reviews.productId, products.id)).orderBy(desc(reviews.createdAt)),
    db.select().from(settings).where(eq(settings.id, 1)).limit(1),
  ]);
  const sales = await db.select({ total: sql<number>`coalesce(sum(${orders.total}), 0)::int`, count: sql<number>`count(*)::int` }).from(orders);
  return { products: productRows, orders: orderRows, items: itemRows, coupons: discountRows, reviews: reviewRows, settings: settingRows[0], sales: sales[0] };
}
