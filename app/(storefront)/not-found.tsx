import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <div className="container-shell"><div className="empty-state"><span className="not-found-number">۴۰۴</span><h1>این صفحه پیدا نشد.</h1><p>شاید مدل بایگانی شده یا نشانی تغییر کرده است. مجموعهٔ فعلی هستی را ببینید.</p><Link href="/shop" className="button-primary">رفتن به فروشگاه <ArrowLeft size={17} /></Link></div></div>;
}
