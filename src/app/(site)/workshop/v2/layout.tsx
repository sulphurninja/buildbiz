import type { Metadata } from "next";
import { IBM_Plex_Sans, Poppins } from "next/font/google";
import { t } from "@/content/dynamic";
import { getSiteConfig } from "@/lib/admin/config";
import { applyConfig } from "@/lib/site-config";
import { shareImage } from "@/content/site-url";
import { site } from "@/content/site";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-gs-head",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gs-body",
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  applyConfig(config);
  const title = t(config.pages.v2.seoTitle);
  const description = t(config.pages.v2.seoDescription);
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, url: "/workshop/v2", type: "website", locale: "en_IN", siteName: site.brand.name, images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${plex.variable} ${poppins.variable} gs-root`}>{children}</div>;
}
