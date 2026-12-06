import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/track-order-client";

export const metadata: Metadata = { title: "پیگیری سفارش", description: "مشاهدهٔ وضعیت آماده‌سازی و ارسال سفارش هستی با شمارهٔ سفارش و موبایل." };
export default function TrackPage() { return <TrackOrderClient />; }
