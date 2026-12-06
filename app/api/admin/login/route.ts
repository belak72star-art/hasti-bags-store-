import { NextRequest } from "next/server";
import { createAdminSession } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const body = await request.json() as { password?: string };
  const success = await createAdminSession(body.password || "");
  if (!success) return Response.json({ error: process.env.ADMIN_PASSWORD ? "رمز مدیریت درست نیست." : "ADMIN_PASSWORD در محیط اجرا تنظیم نشده است." }, { status: 401 });
  return Response.json({ success: true });
}
