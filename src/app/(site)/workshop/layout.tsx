import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/admin/config";
import { site } from "@/content/site";
import { shareImage } from "@/content/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const { seoTitle: title, seoDescription: description } = config.pages.v1;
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
