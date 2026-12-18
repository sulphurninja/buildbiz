import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { site } from "@/content/site";
import { shareImage } from "@/content/site-url";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-v3-head",
});

const title = `If AI Isn't Running Your Business in 2026, You're Behind — ${site.brand.name} Live Workshop`;
const description = `2 live nights on ${site.event.platform} (${site.event.dateLabel}, ${site.event.timeLabel}). BUILD → AUTOMATE → SYSTEMIZE → SCALE: build the AI systems that run your sales, team and follow-ups. ₹${site.event.price} ${site.event.gstNote}.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, url: "/workshop/v3", type: "website", locale: "en_IN", siteName: site.brand.name, images: [shareImage] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
};

export default function V3Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${dmSans.variable} sx-v3 bg-white text-[#0a0a0a] [font-family:var(--font-v3-head),sans-serif]`}>{children}</div>;
}
