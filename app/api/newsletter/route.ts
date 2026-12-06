import { NextRequest } from "next/server";
import { db } from "@/db";
import { ensureSeed } from "@/db/seed";
import { subscribers } from "@/db/schema";

export async function POST(request: NextRequest) {
  try {
    await ensureSeed();
    const body = await request.json() as { email?: string };
    const email = (body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("یک ایمیل معتبر وارد کنید.");
    await db.insert(subscribers).values({ email }).onConflictDoNothing();
    return Response.json({ success: true, message: "عضویت شما در نامه‌های هستی ثبت شد." });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "ثبت ایمیل ممکن نشد." }, { status: 400 });
  }
}
