import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HASTI BAGS | کیف‌های چرم دست‌ساز", template: "%s | HASTI BAGS" },
  description: "کیف‌های چرم طبیعی، دوخت دست و فرم‌های ماندگار؛ طراحی و ساخت در کارگاه هستی در تهران.",
};

export const viewport: Viewport = { themeColor: "#f3efe8", colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
