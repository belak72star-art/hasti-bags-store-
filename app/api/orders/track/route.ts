import { NextRequest } from "next/server";
import { getOrderForTracking } from "@/lib/store-data";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { orderNumber?: string; phone?: string };
    const result = await getOrderForTracking((body.orderNumber || "").trim(), body.phone || "");
    if (!result) return Response.json({ error: "سفارشی با این شماره و موبایل پیدا نشد." }, { status: 404 });
    return Response.json({ order: { ...result.order, orderKey: undefined }, items: result.items });
  } catch {
    return Response.json({ error: "پیگیری سفارش ممکن نشد." }, { status: 400 });
  }
}
