import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { coupons, products, reviews, settings, variants, orders } from "@/db/schema";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json() as { action?: string; id?: string; variantId?: string; status?: string; paymentStatus?: string; stock?: number; featured?: boolean; active?: boolean; approved?: boolean; code?: string; title?: string; percent?: number; minSubtotal?: number; maxDiscount?: number; announcement?: string; standardShipping?: number; expressShipping?: number; freeShippingThreshold?: number; cardNumber?: string; cardHolder?: string; offlinePaymentsEnabled?: boolean };
    if (body.action === "updateOrder" && body.id) {
      const allowed = ["pending_payment", "processing", "shipped", "delivered", "cancelled"];
      if (!allowed.includes(body.status || "")) throw new Error("وضعیت سفارش معتبر نیست.");
      const paymentStatus = body.status === "delivered" || body.status === "shipped" ? "paid" : body.status === "cancelled" ? "cancelled" : body.paymentStatus;
      await db.update(orders).set({ status: body.status, paymentStatus, updatedAt: new Date() }).where(eq(orders.id, body.id));
    } else if (body.action === "updatePayment" && body.id) {
      if (!["awaiting_transfer", "review", "paid", "cancelled"].includes(body.paymentStatus || "")) throw new Error("وضعیت پرداخت معتبر نیست.");
      await db.update(orders).set({ paymentStatus: body.paymentStatus, status: body.paymentStatus === "paid" ? "processing" : undefined, updatedAt: new Date() }).where(eq(orders.id, body.id));
    } else if (body.action === "updateStock" && body.variantId) {
      const stock = Math.floor(body.stock ?? -1);
      if (stock < 0 || stock > 9999) throw new Error("موجودی باید عددی بین صفر تا ۹۹۹۹ باشد.");
      await db.update(variants).set({ stock }).where(eq(variants.id, body.variantId));
    } else if (body.action === "updateProduct" && body.id) {
      if (body.status && !["active", "draft", "archived"].includes(body.status)) throw new Error("وضعیت محصول معتبر نیست.");
      await db.update(products).set({ status: body.status, featured: body.featured }).where(eq(products.id, body.id));
    } else if (body.action === "toggleCoupon" && body.id) {
      await db.update(coupons).set({ active: Boolean(body.active) }).where(eq(coupons.id, body.id));
    } else if (body.action === "createCoupon") {
      const code = (body.code || "").trim().toUpperCase();
      const percent = Math.floor(body.percent || 0);
      if (!/^[A-Z0-9_-]{3,24}$/.test(code) || percent < 1 || percent > 90 || !body.title?.trim()) throw new Error("کد انگلیسی، عنوان و درصد بین ۱ تا ۹۰ را کامل کنید.");
      await db.insert(coupons).values({ code, title: body.title.trim(), percent, minSubtotal: Math.max(0, Math.floor(body.minSubtotal || 0)), maxDiscount: Math.max(1, Math.floor(body.maxDiscount || 0)), active: true });
    } else if (body.action === "review" && body.id) {
      await db.update(reviews).set({ approved: Boolean(body.approved) }).where(eq(reviews.id, body.id));
    } else if (body.action === "deleteReview" && body.id) {
      await db.delete(reviews).where(eq(reviews.id, body.id));
    } else if (body.action === "settings") {
      const amounts = [body.standardShipping, body.expressShipping, body.freeShippingThreshold];
      if (amounts.some((amount) => !Number.isFinite(amount) || Number(amount) < 0) || !(body.announcement || "").trim()) throw new Error("هزینه‌های ارسال و متن اطلاع‌رسانی را بررسی کنید.");
      await db.update(settings).set({ announcement: body.announcement!.trim(), standardShipping: Math.floor(body.standardShipping!), expressShipping: Math.floor(body.expressShipping!), freeShippingThreshold: Math.floor(body.freeShippingThreshold!), cardNumber: (body.cardNumber || "").trim(), cardHolder: (body.cardHolder || "").trim(), offlinePaymentsEnabled: Boolean(body.offlinePaymentsEnabled), updatedAt: new Date() }).where(eq(settings.id, 1));
    } else throw new Error("عملیات مدیریت معتبر نیست.");
    return Response.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED_ADMIN") return unauthorizedAdminResponse();
    return Response.json({ error: error instanceof Error ? error.message : "ذخیرهٔ تغییرات ممکن نشد." }, { status: 400 });
  }
}
