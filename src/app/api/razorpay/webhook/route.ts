import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { readSiteConfigFresh } from "@/lib/admin/config";
import { savePurchase, type TrackedEvent } from "@/lib/admin/store";
import { thankYouPixel, type SiteConfig } from "@/lib/site-config";

type Payment = {
  id?: string;
  status?: string;
  amount?: number;
  currency?: string;
  email?: string;
  contact?: string;
  created_at?: number;
  notes?: Record<string, unknown> | unknown[];
};

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

function signed(body: string, signature: string, secret: string) {
  const want = Buffer.from(createHmac("sha256", secret).update(body).digest("hex"));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got);
}

/**
 * The Razorpay account also takes payments for other products. A workshop payment comes from the
 * payment page: it carries the buyer's form answers and costs the workshop price (plus tax, if any).
 */
function isWorkshopPayment(p: Payment, notes: Record<string, string>, cfg: SiteConfig) {
  if (notes.companyId || notes.userId || notes.purpose) return false;
  if (!notes.email && !notes.phone) return false;
  const rupees = (p.amount ?? 0) / 100;
  return rupees >= cfg.event.price * 0.99 && rupees <= cfg.event.price * 1.3;
}

/** Tells Meta about the purchase from the server, so it counts even if the buyer never saw the thank-you page. */
async function reportToMeta(p: Payment, notes: Record<string, string>, cfg: SiteConfig) {
  const token = process.env.META_CAPI_TOKEN;
  const pixel = thankYouPixel(cfg, null);
  if (!token || !pixel || !p.id) return "skipped";
  const email = (p.email || notes.email || "").trim().toLowerCase();
  const phone = (p.contact || notes.phone || "").replace(/\D/g, "");
  const first = (notes.name || "").trim().toLowerCase().split(/\s+/)[0] || "";
  const user: Record<string, string[]> = {};
  if (email) user.em = [sha256(email)];
  if (phone) user.ph = [sha256(phone.length === 10 ? `91${phone}` : phone)];
  if (first) user.fn = [sha256(first)];
  user.country = [sha256("in")];
  const body = {
    data: [
      {
        event_name: "Purchase",
        event_time: p.created_at ?? Math.floor(Date.now() / 1000),
        // Same id as the browser pixel's Purchase, so Meta counts the sale once.
        event_id: p.id,
        action_source: "website",
        event_source_url: "https://www.buildbiz.si/thank-you",
        user_data: user,
        custom_data: { currency: "INR", value: cfg.event.price, content_name: cfg.event.title },
      },
    ],
  };
  try {
    const r = await fetch(`https://graph.facebook.com/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!r.ok) console.error("[razorpay webhook] Meta refused the event", r.status, (await r.text()).slice(0, 300));
    return r.ok ? "sent" : `failed (${r.status})`;
  } catch (e) {
    console.error("[razorpay webhook] Meta not reachable", e);
    return "failed";
  }
}

/**
 * POST /api/razorpay/webhook: Razorpay calls this for every captured payment.
 * Records workshop purchases as leads and reports them to Meta.
 */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook is not set up." }, { status: 503 });
  const raw = await req.text();
  if (!signed(raw, req.headers.get("x-razorpay-signature") ?? "", secret)) return NextResponse.json({ error: "Bad signature." }, { status: 401 });

  let payload: { event?: string; payload?: { payment?: { entity?: Payment } } };
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const p = payload.payload?.payment?.entity;
  if (payload.event !== "payment.captured" || !p?.id) return NextResponse.json({ ok: true, ignored: "not a captured payment" });

  const notes: Record<string, string> = {};
  if (p.notes && !Array.isArray(p.notes)) for (const [k, v] of Object.entries(p.notes)) if (typeof v === "string" || typeof v === "number") notes[k.slice(0, 60)] = String(v).slice(0, 300);

  const cfg = await readSiteConfigFresh();
  if (!isWorkshopPayment(p, notes, cfg)) return NextResponse.json({ ok: true, ignored: "not a workshop payment" });

  const event: TrackedEvent = {
    id: crypto.randomUUID(),
    type: "purchase",
    page: "",
    source: "razorpay",
    sessionId: "",
    paymentId: p.id,
    name: notes.name ?? "",
    email: p.email || notes.email || "",
    phone: p.contact || notes.phone || "",
    amount: typeof p.amount === "number" ? p.amount / 100 : null,
    status: p.status ?? "captured",
    utm: {},
    firstTouch: {},
    landingUrl: "",
    referrer: "",
    userAgent: "",
    params: notes,
    createdAt: new Date((p.created_at ?? Date.now() / 1000) * 1000).toISOString(),
  };
  try {
    await savePurchase(event, "razorpay");
  } catch (e) {
    console.error("[razorpay webhook] save failed", e);
    // Razorpay retries on a failure, so nothing is lost.
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true, meta: await reportToMeta(p, notes, cfg) });
}
