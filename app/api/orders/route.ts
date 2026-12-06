import { NextRequest } from "next/server";
import { getOrderByKey, getSettings } from "@/lib/store-data";

export async function GET(request: NextRequest) {
  const orderNumber = request.nextUrl.searchParams.get("order") || "";
  const orderKey = request.nextUrl.searchParams.get("key") || "";
  const result = await getOrderByKey(orderNumber, orderKey);
  if (!result) return Response.json({ error: "سفارش با این مشخصات پیدا نشد." }, { status: 404 });
  const settings = await getSettings();
  return Response.json({
    order: { ...result.order, orderKey: undefined },
    items: result.items,
    paymentInfo: { cardNumber: settings.cardNumber, cardHolder: settings.cardHolder },
  });
}
