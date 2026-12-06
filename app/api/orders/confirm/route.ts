import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { normalizeDigits } from "@/lib/store-data";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { orderNumber?: string; orderKey?: string; reference?: string };
    const reference = normalizeDigits(body.reference || "").replace(/[^0-9]/g, "");
    if (reference.length < 6) throw new Error("شمارهٔ پیگیری رسید را دست‌کم با ۶ رقم وارد کنید.");
    const [order] = await db.update(orders).set({ paymentReference: reference, paymentStatus: "review", status: "processing", updatedAt: new Date() })
      .where(and(eq(orders.orderNumber, body.orderNumber || ""), eq(orders.orderKey, body.orderKey || ""), eq(orders.paymentStatus, "awaiting_transfer"))).returning();
    if (!order) throw new Error("سفارش پیدا نشد یا رسید آن پیش‌تر ثبت شده است.");
    return Response.json({ success: true, paymentStatus: order.paymentStatus, status: order.status });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "ثبت رسید ممکن نشد." }, { status: 400 });
  }
}
