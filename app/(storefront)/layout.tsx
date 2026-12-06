import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import { MiniCart } from "@/components/mini-cart";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSettings } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return <CartProvider><SiteHeader announcement={settings.announcement} /><main>{children}</main><SiteFooter /><MiniCart /></CartProvider>;
}
