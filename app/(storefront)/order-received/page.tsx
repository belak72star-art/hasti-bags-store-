import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderReceivedClient } from "@/components/order-received-client";

export const metadata: Metadata = { title: "سفارش دریافت شد" };
export default function OrderReceivedPage() { return <Suspense fallback={<div className="container-shell page-loading"><span className="spinner" /><p>در حال بازیابی سفارش…</p></div>}><OrderReceivedClient /></Suspense>; }
