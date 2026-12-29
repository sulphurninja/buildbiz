import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { t } from "@/content/dynamic";
import { getSiteConfig } from "@/lib/admin/config";
import { applyConfig } from "@/lib/site-config";
import { site } from "@/content/site";
import { shareImage } from "@/content/site-url";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-v3-head",
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  applyConfig(config);
  const title = t(config.pages.v3.seoTitle);
  const description = t(config.pages.v3.seoDescription);
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, url: "/workshop/v3", type: "website", locale: "en_IN", siteName: site.brand.name, images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}

export default function V3Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${dmSans.variable} sx-v3 bg-white text-[#0a0a0a] [font-family:var(--font-v3-head),sans-serif]`}>{children}</div>;
}
