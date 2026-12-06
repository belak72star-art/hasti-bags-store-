import { randomInt, randomUUID } from "crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { cartItems, carts, coupons, orderItems, orders, variants } from "@/db/schema";
import { findActiveVariant, loadCart } from "@/lib/cart-engine";
import { normalizeDigits } from "@/lib/store-data";

type CheckoutInput = {
  customerName?: string;
  phone?: string;
  email?: string;
  province?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  notes?: string;
  paymentMethod?: string;
};

function validate(input: CheckoutInput) {
  const clean = {
    customerName: (input.customerName || "").trim(),
    phone: normalizeDigits(input.phone || "").replace(/\D/g, ""),
    email: (input.email || "").trim(),
    province: (input.province || "").trim(),
    city: (input.city || "").trim(),
    address: (input.address || "").trim(),
    postalCode: normalizeDigits(input.postalCode || "").replace(/\D/g, ""),
    notes: (input.notes || "").trim().slice(0, 500),
  };
  if (clean.customerName.length < 3) throw new Error("نام و نام خانوادگی را کامل وارد کنید.");
  if (!/^09\d{9}$/.test(clean.phone)) throw new Error("شمارهٔ موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.");
  if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) throw new Error("ایمیل واردشده معتبر نیست.");
  if (!clean.province || clean.city.length < 2) throw new Error("استان و شهر را وارد کنید.");
  if (clean.address.length < 10) throw new Error("نشانی را با جزئیات خیابان، پلاک و واحد وارد کنید.");
  if (!/^\d{10}$/.test(clean.postalCode)) throw new Error("کد پستی باید ۱۰ رقم باشد.");
  if (input.paymentMethod !== "offline") throw new Error("درگاه پرداخت آنلاین هنوز متصل نیست؛ روش کارت‌به‌کارت را انتخاب کنید.");
  return clean;
}

export async function POST(request: NextRequest) {
  try {
    const input = validate(await request.json() as CheckoutInput);
    const jar = await cookies();
    const token = jar.get("hasti_cart")?.value;
    const cart = await loadCart(token || null);
    if (!token || cart.items.length === 0) throw new Error("سبد خرید خالی است.");
    if (!cart.settings.offlinePaymentsEnabled) throw new Error("پرداخت کارت‌به‌کارت موقتاً غیرفعال است. با پشتیبانی تماس بگیرید.");
    if (cart.items.some((item) => item.quantity > item.stock)) throw new Error("موجودی برخی اقلام تغییر کرده است؛ سبد را بررسی کنید.");
    for (const item of cart.items) {
      const active = await findActiveVariant(item.variantId);
      if (!active) throw new Error(`«${item.name}» دیگر برای فروش فعال نیست؛ آن را از سبد حذف کنید.`);
    }
    if (input.province !== "تهران" && cart.shippingMethod === "express") throw new Error("ارسال سریع فقط برای نشانی‌های تهران در دسترس است؛ پست پیشتاز را انتخاب کنید.");
    const [cartRow] = await db.select().from(carts).where(eq(carts.token, token)).limit(1);
    if (!cartRow) throw new Error("سبد خرید پیدا نشد.");
    const orderNumber = `HB${Date.now().toString().slice(-8)}${randomInt(10, 99)}`;
    const orderKey = randomUUID();
    const result = await db.transaction(async (tx) => {
      for (const item of cart.items) {
        const [updated] = await tx.update(variants).set({ stock: sql`${variants.stock} - ${item.quantity}` })
          .where(and(eq(variants.id, item.variantId), gte(variants.stock, item.quantity))).returning();
        if (!updated) throw new Error(`موجودی «${item.name}» کافی نیست. سبد را به‌روزرسانی کنید.`);
      }
      const [order] = await tx.insert(orders).values({
        ...input,
        orderNumber,
        orderKey,
        subtotal: cart.subtotal,
        discount: cart.discount,
        shipping: cart.shipping,
        total: cart.total,
        couponCode: cart.discount > 0 ? cart.couponCode : null,
        shippingMethod: cart.shippingMethod,
        paymentMethod: "offline",
        paymentStatus: "awaiting_transfer",
        status: "pending_payment",
      }).returning();
      await tx.insert(orderItems).values(cart.items.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.name,
        productSlug: item.slug,
        variantName: `${item.color} · ${item.size}`,
        image: item.image,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
      })));
      if (cart.discount > 0 && cart.couponCode) {
        await tx.update(coupons).set({ usedCount: sql`${coupons.usedCount} + 1` }).where(eq(coupons.code, cart.couponCode));
      }
      await tx.delete(cartItems).where(eq(cartItems.cartId, cartRow.id));
      await tx.update(carts).set({ couponCode: null, shippingMethod: "standard", updatedAt: new Date() }).where(eq(carts.id, cartRow.id));
      return order;
    });
    return Response.json({ orderNumber: result.orderNumber, orderKey: result.orderKey, url: `/order-received?order=${result.orderNumber}&key=${result.orderKey}` });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "ثبت سفارش ممکن نشد." }, { status: 400 });
  }
}
