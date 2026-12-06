import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "hasti_admin_session";

function expectedToken() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", process.env.SESSION_SECRET || password).update("hasti-store-admin-v1").digest("hex");
}

export function adminIsConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export async function isAdmin() {
  const expected = expectedToken();
  if (!expected) return false;
  const jar = await cookies();
  const actual = jar.get(COOKIE_NAME)?.value;
  if (!actual || actual.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("UNAUTHORIZED_ADMIN");
}

export async function createAdminSession(password: string) {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const token = expectedToken();
  if (!expectedPassword || !token || password !== expectedPassword) return false;
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return true;
}

export async function destroyAdminSession() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export function unauthorizedAdminResponse() {
  return Response.json({ error: "دسترسی مدیریت معتبر نیست. دوباره وارد شوید." }, { status: 401 });
}
