import { NextResponse } from "next/server";
import { saveEvent, savePurchase, type TrackedEvent } from "@/lib/admin/store";

const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "fbclid", "gclid"];

function utm(v: unknown) {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const out: Record<string, string> = {};
  for (const k of UTM_KEYS) if (typeof o[k] === "string" && o[k]) out[k] = (o[k] as string).slice(0, 200);
  return out;
}

function flat(v: unknown) {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(o).slice(0, 30)) if (typeof val === "string") out[k.slice(0, 60)] = val.slice(0, 300);
  return out;
}

/** Looks the payment up in Razorpay (when keys are set) to confirm it and pull the buyer's contact details. */
async function razorpayPayment(id: string) {
  const key = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key || !secret || !/^pay_[A-Za-z0-9]+$/.test(id)) return null;
  try {
    const r = await fetch(`https://api.razorpay.com/v1/payments/${id}`, {
      headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
      cache: "no-store",
    });
    if (!r.ok) return { status: `not found (${r.status})`, email: "", phone: "", name: "", amount: null as number | null };
    const p = (await r.json()) as { status?: string; email?: string; contact?: string; amount?: number; notes?: Record<string, string> };
    return { status: p.status ?? "", email: p.email ?? "", phone: p.contact ?? "", name: p.notes?.name ?? p.notes?.Name ?? "", amount: typeof p.amount === "number" ? p.amount / 100 : null };
  } catch {
    return null;
  }
}

/**
 * POST /api/track: records a Register click or a completed purchase with its UTM data.
 * Public endpoint, called from the landing pages and the thank-you page.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const type = body?.type === "purchase" ? "purchase" : body?.type === "click" ? "click" : null;
  if (!body || !type) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const params = flat(body.params);
  const paymentId = s(body.paymentId, 60) || params.razorpay_payment_id || "";
  const event: TrackedEvent = {
    id: crypto.randomUUID(),
    type,
    page: s(body.page, 20),
    source: s(body.source, 60),
    sessionId: s(body.sessionId, 60),
    paymentId,
    name: "",
    email: "",
    phone: "",
    amount: null,
    status: type === "purchase" ? (paymentId ? "reported" : "no payment id") : "",
    utm: utm(body.utm),
    firstTouch: utm(body.firstTouch),
    landingUrl: s(body.landingUrl, 400),
    referrer: s(body.referrer, 400),
    userAgent: s(req.headers.get("user-agent"), 300),
    params,
    createdAt: new Date().toISOString(),
  };

  if (type === "purchase") {
    const p = await razorpayPayment(paymentId);
    if (p) Object.assign(event, { status: p.status, email: p.email, phone: p.phone, name: p.name, amount: p.amount });
  }

  try {
    if (type === "purchase" && paymentId) await savePurchase(event, "browser");
    else await saveEvent(event);
  } catch (e) {
    console.error("[track] save failed", e);
    return NextResponse.json({ ok: false }, { status: 202 });
  }
  return NextResponse.json({ ok: true });
}
