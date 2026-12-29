import { cacheTag } from "next/cache";
import { defaultConfig, normalizeConfig, type SiteConfig } from "@/lib/site-config";
import { getDoc } from "@/lib/admin/store";

export const CONFIG_TAG = "site-config";

/** The saved site settings, cached until the admin saves again. Falls back to defaults if storage is unreachable. */
export async function getSiteConfig(): Promise<SiteConfig> {
  "use cache";
  cacheTag(CONFIG_TAG);
  try {
    const saved = await getDoc("site-config");
    return saved ? normalizeConfig(saved) : defaultConfig;
  } catch (e) {
    console.error("[site-config] read failed, using defaults", e);
    return defaultConfig;
  }
}

/** Uncached read, for the admin. */
export async function readSiteConfigFresh(): Promise<SiteConfig> {
  const saved = await getDoc("site-config");
  return saved ? normalizeConfig(saved) : defaultConfig;
}
