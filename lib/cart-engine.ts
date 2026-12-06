import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeed } from "@/db/seed";
import { cartItems, carts, coupons, products, settings, variants } from "@/db/schema";

export type ClientCartLine = {
  id: string;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  englishName: string;
  image: string;
  color: string;
  colorHex: string;
  size: string;
  unitPrice: number;
  quantity: number;
  stock: number;
  lineTotal: number;
};

export type ClientCart = {
  token: string | null;
  items: ClientCartLine[];
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  couponMessage: string | null;
  shippingMethod: "standard" | "express";
  settings: {
    standardShipping: number;
    expressShipping: number;
    freeShippingThreshold: number;
    offlinePaymentsEnabled: boolean;
    cardPaymentsEnabled: boolean;
  };
};

export async function loadCart(token: string | null): Promise<ClientCart> {
  await ensureSeed();
  const [storeSettings] = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (!storeSettings) throw new Error("STORE_SETTINGS_MISSING");
  const publicSettings = {
    standardShipping: storeSettings.standardShipping,
    expressShipping: storeSettings.expressShipping,
    freeShippingThreshold: storeSettings.freeShippingThreshold,
    offlinePaymentsEnabled: storeSettings.offlinePaymentsEnabled,
    cardPaymentsEnabled: storeSettings.cardPaymentsEnabled,
  };
  if (!token) {
    return { token: null, items: [], count: 0, subtotal: 0, discount: 0, shipping: 0, total: 0, couponCode: null, couponMessage: null, shippingMethod: "standard", settings: publicSettings };
  }
  const [cart] = await db.select().from(carts).where(eq(carts.token, token)).limit(1);
  if (!cart) {
    return { token: null, items: [], count: 0, subtotal: 0, discount: 0, shipping: 0, total: 0, couponCode: null, couponMessage: null, shippingMethod: "standard", settings: publicSettings };
  }
  const rows = await db.select({ item: cartItems, product: products, variant: variants })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .innerJoin(variants, eq(cartItems.variantId, variants.id))
    .where(eq(cartItems.cartId, cart.id));
  const items: ClientCartLine[] = rows.map(({ item, product, variant }) => ({
    id: item.id,
    variantId: variant.id,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    englishName: product.englishName,
    image: product.image,
    color: variant.color,
    colorHex: variant.colorHex,
    size: variant.size,
    unitPrice: product.price + variant.priceDelta,
    quantity: item.quantity,
    stock: variant.stock,
    lineTotal: (product.price + variant.priceDelta) * item.quantity,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  let discount = 0;
  let couponMessage: string | null = null;
  if (cart.couponCode) {
    const [coupon] = await db.select().from(coupons).where(eq(coupons.code, cart.couponCode)).limit(1);
    const valid = coupon && coupon.active && subtotal >= coupon.minSubtotal && (!coupon.expiresAt || coupon.expiresAt > new Date());
    if (valid && coupon) {
      discount = Math.min(Math.round(subtotal * coupon.percent / 100), coupon.maxDiscount);
      couponMessage = coupon.title;
    } else {
      couponMessage = "کد تخفیف با شرایط فعلی سبد معتبر نیست.";
    }
  }
  const shippingMethod = cart.shippingMethod === "express" ? "express" : "standard";
  const payable = Math.max(0, subtotal - discount);
  const shipping = items.length === 0 || payable >= storeSettings.freeShippingThreshold
    ? 0
    : shippingMethod === "express" ? storeSettings.expressShipping : storeSettings.standardShipping;
  return {
    token,
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    discount,
    shipping,
    total: payable + shipping,
    couponCode: cart.couponCode,
    couponMessage,
    shippingMethod,
    settings: publicSettings,
  };
}

export async function validateCoupon(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  const [coupon] = await db.select().from(coupons).where(eq(coupons.code, normalized)).limit(1);
  if (!coupon || !coupon.active) throw new Error("این کد تخفیف پیدا نشد یا غیرفعال است.");
  if (coupon.expiresAt && coupon.expiresAt <= new Date()) throw new Error("مهلت استفاده از این کد تخفیف تمام شده است.");
  if (subtotal < coupon.minSubtotal) throw new Error(`این کد برای سبد فعلی قابل استفاده نیست؛ حداقل خرید ${coupon.minSubtotal.toLocaleString("fa-IR")} تومان است.`);
  return coupon;
}

export async function findActiveVariant(variantId: string) {
  const [row] = await db.select({ product: products, variant: variants }).from(variants)
    .innerJoin(products, eq(variants.productId, products.id))
    .where(and(eq(variants.id, variantId), eq(variants.active, true), eq(products.status, "active"))).limit(1);
  return row;
}
