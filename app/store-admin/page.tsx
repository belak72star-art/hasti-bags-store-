import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AdminLogin } from "@/components/admin-login";
import { adminIsConfigured, isAdmin } from "@/lib/admin-auth";
import { getAdminData } from "@/lib/store-data";

export const metadata: Metadata = { title: "مدیریت فروشگاه | HASTI", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StoreAdminPage() {
  if (!(await isAdmin())) return <AdminLogin configured={adminIsConfigured()} />;
  const data = await getAdminData();
  return <AdminDashboard data={data} />;
}
