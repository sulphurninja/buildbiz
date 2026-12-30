/* Editable site settings: the shape the admin saves and the landing pages read.
   Safe to import from both server and client code. */
import { site } from "@/content/site";

export const PAGE_KEYS = ["v1", "v2", "v3"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export type EventConfig = {
  title: string;
  kicker: string;
  /** ISO date-time with offset, e.g. 2026-10-13T21:00:00+05:30 */
  startsAt: string;
  dateLabel: string;
  dayLabel: string;
  timeLabel: string;
  durationLabel: string;
  platform: string;
  price: number;
  priceOriginal: number;
  gstNote: string;
  bonusValue: number;
  seatsInitial: number;
  audience: string;
};

export type PageConfig = {
  name: string;
  path: string;
  /** Small label above the headline. */
  badge: string;
  /** Wrap words in *asterisks* to highlight them. */
  headline: string;
  subheadline: string;
  seoTitle: string;
  seoDescription: string;
  /** Vimeo link for the hero video. Empty = show the hero image. */
  videoUrl: string;
  /** Meta Pixel ID for this page. Empty = use the default pixel. */
  pixelId: string;
  /** Payment link for this page. Empty = use the default link. */
  paymentUrl: string;
};

export type WhatsAppGroup = { label: string; url: string };

export type SiteConfig = {
  event: EventConfig;
  pages: Record<PageKey, PageConfig>;
  payment: { url: string };
  tracking: { defaultPixelId: string };
  socials: { facebook: string; instagram: string };
  thankYou: {
    heading: string;
    message: string;
    /** Meta Pixel ID for the thank-you page. Empty = the pixel of the landing page the buyer came from. */
    pixelId: string;
    /** Vimeo link shown on the thank-you page. Empty = no video. */
    videoUrl: string;
    whatsappGroups: WhatsAppGroup[];
    supportWhatsapp: string;
    steps: string[];
  };
  updatedAt: string;
};

export const DEFAULT_PAYMENT_URL = "https://rzp.io/rzp/BJffuA5M";

export const defaultConfig: SiteConfig = {
  event: {
    title: "The Business Operating System Workshop",
    kicker: "India's AI Business Systems Workshop",
    startsAt: "2026-10-13T21:00:00+05:30",
    dateLabel: "13th & 14th October",
    dayLabel: "Tue & Wed",
    timeLabel: "9:00 PM IST",
    durationLabel: "2 Days",
    platform: "Zoom",
    price: 51,
    priceOriginal: 4999,
    gstNote: "+ GST",
    bonusValue: 15000,
    seatsInitial: 11,
    audience: "For business owners doing ₹1 Crore+ with a team of 5–500",
  },
  pages: {
    v1: {
      name: "Workshop · Page 1",
      path: "/workshop",
      badge: "🛠️ 100% hands-on · You build it",
      headline: "Steal the *Business Operating System* India's smartest founders use — *without being needed every day*",
      subheadline: "In {live_nights}, you build it yourself — the AI system that runs your team, sales, ops & follow-ups. No code. No IT team. No vendor.",
      seoTitle: "BuildBiz AI: Steal the Business Operating System India's Smartest Founders Use | Live Workshop",
      seoDescription: "Live {n}-day workshop where you build the AI system that runs your team, sales, operations and follow-ups. No code. No IT team.",
      videoUrl: "",
      pixelId: "",
      paymentUrl: "",
    },
    v2: {
      name: "Workshop · Page 2",
      path: "/workshop/v2",
      badge: "",
      headline: "The Business Operating System Workshop",
      subheadline: "In {live_nights}, you build the AI system that runs your team, sales, ops & follow-ups — yourself. No code. No IT team. No vendor.",
      seoTitle: "The Business Operating System Workshop — BuildBiz AI",
      seoDescription: "{live_nights}. 6 working systems. Build the AI operating system that runs your team, sales, ops & follow-ups.",
      videoUrl: "",
      pixelId: "",
      paymentUrl: "",
    },
    v3: {
      name: "Workshop · Page 3",
      path: "/workshop/v3",
      badge: "{n}-Night Live AI Workshop · On {platform}",
      headline: "If AI Isn't Running Part of Your Business in 2026, *You're Already Behind*",
      subheadline: "In {nights}, build the AI systems that run your team, sales, follow-ups and reports — with no code, no IT team and no vendor.",
      seoTitle: "If AI Isn't Running Your Business in 2026, You're Behind — BuildBiz AI Live Workshop",
      seoDescription: "{live_nights} on {platform}. BUILD → AUTOMATE → SYSTEMIZE → SCALE: build the AI systems that run your sales, team and follow-ups.",
      videoUrl: "",
      pixelId: "",
      paymentUrl: "",
    },
  },
  payment: { url: DEFAULT_PAYMENT_URL },
  tracking: { defaultPixelId: "" },
  socials: { facebook: "https://www.facebook.com/share/159QF8kt4qr/?mibextid=wwXIfr", instagram: "https://www.instagram.com/buildbusinessai/" },
  thankYou: {
    heading: "You're in! Your seat is confirmed 🎉",
    message: "Payment received. Join the WhatsApp group now — the Zoom link, reminders and bonuses are shared only there.",
    pixelId: "",
    videoUrl: "",
    whatsappGroups: [{ label: "Join the workshop WhatsApp group", url: "" }],
    supportWhatsapp: "",
    steps: ["Join the WhatsApp group (button above)", "Block {all_nights} in your calendar", "Come with one process you want to automate"],
  },
  updatedAt: "",
};

/** Earlier default wording with the length written out. Saved copies are upgraded to the token form so they follow "Runs for". */
const UPGRADES: Record<string, string> = {
  "In 2 live nights, you build it yourself — the AI system that runs your team, sales, ops & follow-ups. No code. No IT team. No vendor.": "In {live_nights}, you build it yourself — the AI system that runs your team, sales, ops & follow-ups. No code. No IT team. No vendor.",
  "Live 2-day workshop where you build the AI system that runs your team, sales, operations and follow-ups. No code. No IT team.": "Live {n}-day workshop where you build the AI system that runs your team, sales, operations and follow-ups. No code. No IT team.",
  "In 2 live nights, you build the AI system that runs your team, sales, ops & follow-ups — yourself. No code. No IT team. No vendor.": "In {live_nights}, you build the AI system that runs your team, sales, ops & follow-ups — yourself. No code. No IT team. No vendor.",
  "2 live nights. 6 working systems. Build the AI operating system that runs your team, sales, ops & follow-ups.": "{live_nights}. 6 working systems. Build the AI operating system that runs your team, sales, ops & follow-ups.",
  "2-Night Live AI Workshop · On Zoom": "{n}-Night Live AI Workshop · On {platform}",
  "In 2 nights, build the AI systems that run your team, sales, follow-ups and reports — with no code, no IT team and no vendor.": "In {nights}, build the AI systems that run your team, sales, follow-ups and reports — with no code, no IT team and no vendor.",
  "2 live nights on Zoom. BUILD → AUTOMATE → SYSTEMIZE → SCALE: build the AI systems that run your sales, team and follow-ups.": "{live_nights} on {platform}. BUILD → AUTOMATE → SYSTEMIZE → SCALE: build the AI systems that run your sales, team and follow-ups.",
  "Block both nights in your calendar": "Block {all_nights} in your calendar",
};

const str = (v: unknown, fallback: string, max = 600) => (typeof v === "string" ? (UPGRADES[v] ?? v).slice(0, max) : fallback);
const num = (v: unknown, fallback: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : fallback);
const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Fills anything missing or malformed from the defaults, so a partial save can never break a page. */
export function normalizeConfig(input: unknown): SiteConfig {
  const i = obj(input);
  const d = defaultConfig;
  const e = obj(i.event);
  const startsAt = str(e.startsAt, d.event.startsAt, 40);
  const pagesIn = obj(i.pages);
  const pages = {} as Record<PageKey, PageConfig>;
  for (const k of PAGE_KEYS) {
    const p = obj(pagesIn[k]);
    const dp = d.pages[k];
    pages[k] = {
      name: dp.name,
      path: dp.path,
      badge: str(p.badge, dp.badge, 160),
      headline: str(p.headline, dp.headline, 300) || dp.headline,
      subheadline: str(p.subheadline, dp.subheadline, 500),
      seoTitle: str(p.seoTitle, dp.seoTitle, 200) || dp.seoTitle,
      seoDescription: str(p.seoDescription, dp.seoDescription, 400),
      videoUrl: httpUrl(str(p.videoUrl, "", 300)),
      pixelId: str(p.pixelId, "", 32).replace(/\D/g, ""),
      paymentUrl: httpUrl(str(p.paymentUrl, "", 400)),
    };
  }
  const t = obj(i.thankYou);
  const groups = Array.isArray(t.whatsappGroups)
    ? t.whatsappGroups.slice(0, 8).map((g) => ({ label: str(obj(g).label, "", 80), url: httpUrl(str(obj(g).url, "", 400)) }))
    : d.thankYou.whatsappGroups;
  return {
    event: {
      title: str(e.title, d.event.title, 160) || d.event.title,
      kicker: str(e.kicker, d.event.kicker, 160),
      startsAt: Number.isNaN(Date.parse(startsAt)) ? d.event.startsAt : startsAt,
      dateLabel: str(e.dateLabel, d.event.dateLabel, 80),
      dayLabel: str(e.dayLabel, d.event.dayLabel, 40),
      timeLabel: str(e.timeLabel, d.event.timeLabel, 40),
      durationLabel: str(e.durationLabel, d.event.durationLabel, 40),
      platform: str(e.platform, d.event.platform, 40),
      price: num(e.price, d.event.price),
      priceOriginal: num(e.priceOriginal, d.event.priceOriginal),
      gstNote: str(e.gstNote, d.event.gstNote, 40),
      bonusValue: num(e.bonusValue, d.event.bonusValue),
      seatsInitial: Math.round(num(e.seatsInitial, d.event.seatsInitial)),
      audience: str(e.audience, d.event.audience, 200),
    },
    pages,
    payment: { url: httpUrl(str(obj(i.payment).url, d.payment.url, 400)) || d.payment.url },
    tracking: { defaultPixelId: str(obj(i.tracking).defaultPixelId, "", 32).replace(/\D/g, "") },
    socials: i.socials === undefined ? d.socials : { facebook: httpUrl(str(obj(i.socials).facebook, "", 400)), instagram: httpUrl(str(obj(i.socials).instagram, "", 400)) },
    thankYou: {
      heading: str(t.heading, d.thankYou.heading, 160) || d.thankYou.heading,
      message: str(t.message, d.thankYou.message, 600),
      pixelId: str(t.pixelId, "", 32).replace(/\D/g, ""),
      videoUrl: httpUrl(str(t.videoUrl, "", 300)),
      whatsappGroups: groups,
      supportWhatsapp: str(t.supportWhatsapp, "", 20).replace(/\D/g, ""),
      steps: Array.isArray(t.steps) ? t.steps.slice(0, 8).map((s) => str(s, "", 200)).filter(Boolean) : d.thankYou.steps,
    },
    updatedAt: str(i.updatedAt, "", 40),
  };
}

/** Only http(s) links are kept; anything else becomes empty. */
function httpUrl(v: string) {
  const s = v.trim();
  return /^https?:\/\/[^\s]+$/i.test(s) ? s : "";
}

export const pixelFor = (cfg: SiteConfig, page: PageKey) => cfg.pages[page].pixelId || cfg.tracking.defaultPixelId;
/**
 * The pixel the thank-you page reports to: its own if set, else the pixel of the landing page
 * the buyer came from, else the default, else any page's pixel, so a sale is never left unreported.
 */
export function thankYouPixel(cfg: SiteConfig, cameFrom: PageKey | null) {
  return cfg.thankYou.pixelId || (cameFrom ? pixelFor(cfg, cameFrom) : "") || cfg.tracking.defaultPixelId || PAGE_KEYS.map((k) => cfg.pages[k].pixelId).find(Boolean) || "";
}
export const paymentUrlFor = (cfg: SiteConfig, page: PageKey) => cfg.pages[page].paymentUrl || cfg.payment.url || DEFAULT_PAYMENT_URL;

/**
 * Copies the saved workshop details onto the shared `site.event` object that every
 * landing section reads. The workshop is one event shown on three page designs, so
 * the values are the same for all of them. Called at the top of each page on the
 * server and by FunnelProvider in the browser, before any section renders.
 */
export function applyConfig(cfg: SiteConfig) {
  Object.assign(site.event as object, cfg.event);
  Object.assign(site.socials, cfg.socials);
}
