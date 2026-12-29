import type { Metadata } from "next";
import { t } from "@/content/dynamic";
import { getSiteConfig } from "@/lib/admin/config";
import { applyConfig } from "@/lib/site-config";
import { site } from "@/content/site";
import { shareImage } from "@/content/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  applyConfig(config);
  const title = t(config.pages.v1.seoTitle);
  const description = t(config.pages.v1.seoDescription);
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, url: "/workshop", type: "website", locale: "en_IN", siteName: site.brand.name, images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}

export default function WorkshopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
