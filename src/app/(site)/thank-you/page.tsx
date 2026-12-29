import type { Metadata } from "next";
import { ThankYou } from "@/components/funnel/thank-you";
import { getSiteConfig } from "@/lib/admin/config";

export const metadata: Metadata = {
  title: "You're in! Seat confirmed",
  description: "Your workshop seat is confirmed. Join the WhatsApp group for the Zoom link and bonuses.",
  robots: { index: false, follow: false },
};

/** Where Razorpay sends people after a successful payment. */
export default async function ThankYouPage() {
  const config = await getSiteConfig();
  return <ThankYou config={config} />;
}
