import { randomUUID } from "crypto";
import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { cartItems, carts } from "@/db/schema";
import { findActiveVariant, loadCart, validateCoupon } from "@/lib/cart-engine";

const COOKIE = "hasti_cart";

async function currentToken() {
  const jar = await cookies();
  return jar.get(COOKIE)?.value || null;
}

async function ensureCart() {
  const jar = await cookies();
  let token = jar.get(COOKIE)?.value;
  if (token) {
    const [existing] = await db.select().from(carts).where(eq(carts.token, token)).limit(1);
    if (existing) return existing;
  }
  token = randomUUID();
  const [cart] = await db.insert(carts).values({ token }).returning();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return cart;
}

export async function GET() {
  try {
    return Response.json({ cart: await loadCart(await currentToken()) });
  } catch {
    return Response.json({ error: "سبد خرید در دسترس نیست." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { action?: string; variantId?: string; quantity?: number; code?: string; method?: string };
    const action = body.action;
    if (action === "add") {
      if (!body.variantId) throw new Error("لطفاً رنگ و اندازه را انتخاب کنید.");
      const row = await findActiveVariant(body.variantId);
      if (!row || row.variant.stock < 1) throw new Error("این ترکیب در حال حاضر موجود نیست.");
      const cart = await ensureCart();
      const [existing] = await db.select().from(cartItems).where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, row.variant.id))).limit(1);
      const requested = Math.max(1, Math.floor(body.quantity || 1));
      const nextQuantity = Math.min(row.variant.stock, (existing?.quantity || 0) + requested);
      if (existing) {
        await db.update(cartItems).set({ quantity: nextQuantity }).where(eq(cartItems.id, existing.id));
      } else {
        await db.insert(cartItems).values({ cartId: cart.id, productId: row.product.id, variantId: row.variant.id, quantity: nextQuantity });
      }
      await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart.id));
    } else if (["update", "remove", "coupon", "shipping", "clear"].includes(action || "")) {
      const token = await currentToken();
      if (!token) throw new Error("سبد خرید هنوز ساخته نشده است.");
      const [cart] = await db.select().from(carts).where(eq(carts.token, token)).limit(1);
      if (!cart) throw new Error("سبد خرید پیدا نشد.");
      if (action === "update" || action === "remove") {
        if (!body.variantId) throw new Error("قلم سبد مشخص نیست.");
        const quantity = action === "remove" ? 0 : Math.max(0, Math.floor(body.quantity || 0));
        if (quantity === 0) {
          await db.delete(cartItems).where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, body.variantId)));
        } else {
          const row = await findActiveVariant(body.variantId);
          if (!row) throw new Error("این محصول دیگر در دسترس نیست.");
          await db.update(cartItems).set({ quantity: Math.min(quantity, row.variant.stock) })
            .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.variantId, body.variantId)));
        }
      } else if (action === "coupon") {
        const code = (body.code || "").trim().toUpperCase();
        if (!code) {
          await db.update(carts).set({ couponCode: null }).where(eq(carts.id, cart.id));
        } else {
          const current = await loadCart(token);
          await validateCoupon(code, current.subtotal);
          await db.update(carts).set({ couponCode: code }).where(eq(carts.id, cart.id));
        }
      } else if (action === "shipping") {
        if (!['standard', 'express'].includes(body.method || "")) throw new Error("روش ارسال معتبر نیست.");
        await db.update(carts).set({ shippingMethod: body.method }).where(eq(carts.id, cart.id));
      } else if (action === "clear") {
        await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));
        await db.update(carts).set({ couponCode: null, updatedAt: sql`now()` }).where(eq(carts.id, cart.id));
      }
      await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart.id));
    } else {
      throw new Error("عملیات سبد خرید معتبر نیست.");
    }
    return Response.json({ cart: await loadCart(await currentToken()) });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "تغییر سبد ممکن نشد." }, { status: 400 });
  }
}
