import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout-client";

export const metadata: Metadata = { title: "تکمیل سفارش" };
export default function CheckoutPage() { return <CheckoutClient />; }
