import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { productId?: string; name?: string; rating?: number; comment?: string };
    const name = (body.name || "").trim();
    const comment = (body.comment || "").trim();
    const rating = Math.floor(body.rating || 0);
    if (name.length < 2 || comment.length < 12 || rating < 1 || rating > 5) throw new Error("نام، امتیاز و دیدگاه دست‌کم ۱۲ حرف را کامل کنید.");
    const [product] = await db.select().from(products).where(eq(products.id, body.productId || "")).limit(1);
    if (!product) throw new Error("محصول پیدا نشد.");
    await db.insert(reviews).values({ productId: product.id, name, rating, comment, approved: false });
    return Response.json({ success: true, message: "دیدگاه شما ثبت شد و پس از بررسی نمایش داده می‌شود." });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "ثبت دیدگاه ممکن نشد." }, { status: 400 });
  }
}
