"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { KeyRound, LockKeyhole } from "lucide-react";

export function AdminLogin({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  async function login(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "ورود ممکن نشد."); setLoading(false); }
  }
  return <main className="admin-login"><div className="admin-login-brand"><span>HASTI</span><small>STORE OPERATIONS</small><div><h1>کارگاه، فروشگاه،<br />یک نمای روشن.</h1><p>مدیریت سفارش، موجودی و تجربهٔ مشتریان هستی.</p></div></div><div className="admin-login-panel"><LockKeyhole size={28} strokeWidth={1.3} /><span className="eyebrow">PRIVATE ACCESS</span><h2>ورود مدیر فروشگاه</h2>{configured ? <><p>رمز مدیریت را وارد کنید. نشست شما هشت ساعت و فقط روی همین دستگاه معتبر است.</p><form onSubmit={login}><label className="field-label">رمز مدیریت<input type="password" required autoFocus value={password} onChange={(event) => setPassword(event.target.value)} dir="ltr" /></label>{error && <div className="form-error">{error}</div>}<button className="button-primary full" disabled={loading}>{loading ? <span className="spinner" /> : <KeyRound size={17} />} ورود امن</button></form></> : <div className="admin-config-note"><strong>ورود هنوز پیکربندی نشده است</strong><p>برای فعال‌سازی، متغیر محیطی <code>ADMIN_PASSWORD</code> را با یک رمز قوی در محیط اجرا تنظیم کنید و برنامه را دوباره راه‌اندازی کنید. تنظیم <code>SESSION_SECRET</code> نیز توصیه می‌شود.</p><small>هیچ رمز پیش‌فرض یا دورزدنی برای دسترسی وجود ندارد.</small></div>}</div></main>;
}
