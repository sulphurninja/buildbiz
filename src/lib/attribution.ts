/* Remembers where a visitor came from (UTMs, click ids) in their browser, so the
   thank-you page can attach it to the payment after they return from Razorpay. */
const KEY = "bb_attr_v1";
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "fbclid", "gclid"] as const;

export type Attribution = {
  sessionId: string;
  page: string;
  firstTouch: Record<string, string>;
  utm: Record<string, string>;
  landingUrl: string;
  referrer: string;
};

function read(): Attribution | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

function fromUrl() {
  const out: Record<string, string> = {};
  const q = new URLSearchParams(window.location.search);
  for (const k of UTM_KEYS) {
    const v = q.get(k);
    if (v) out[k] = v.slice(0, 200);
  }
  return out;
}

/** Call on every landing page view. First touch is kept forever; last touch updates when new UTMs arrive. */
export function captureAttribution(page?: string): Attribution {
  const now = fromUrl();
  const prev = read();
  const next: Attribution = {
    sessionId: prev?.sessionId || crypto.randomUUID(),
    page: page ?? prev?.page ?? "",
    firstTouch: prev?.firstTouch && Object.keys(prev.firstTouch).length ? prev.firstTouch : now,
    utm: Object.keys(now).length ? now : (prev?.utm ?? {}),
    landingUrl: prev?.landingUrl || window.location.href.slice(0, 400),
    referrer: prev?.referrer || document.referrer.slice(0, 400),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: tracking simply has less to go on */
  }
  return next;
}

/** Sends a tracking event without blocking navigation. */
export function track(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) return;
  } catch {
    /* fall through to fetch */
  }
  void fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

/** Adds the visitor's UTMs to a payment link so Razorpay's own reports carry them too. */
export function withUtm(url: string, utm: Record<string, string>) {
  try {
    const u = new URL(url);
    for (const [k, v] of Object.entries(utm)) if (k.startsWith("utm_") && !u.searchParams.has(k)) u.searchParams.set(k, v);
    return u.toString();
  } catch {
    return url;
  }
}
