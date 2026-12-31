import { NextResponse } from "next/server";
import {
  blueprintLink,
  digits10,
  sendBlueprintWhatsApp,
  sheetConfigured,
  sheetGet,
  sheetPost,
  whatsappConfigured,
} from "@/lib/business-blueprint/server";

/** Sheet lookup + Zaptick send can take close to a minute. */
export const maxDuration = 90;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * POST /api/business-blueprint/send: "WhatsApp me the blueprint".
 * Body: { id, contact: { name, email, phone } }. Sends the approved Zaptick
 * template with a link to the saved blueprint, and records the request in the sheet.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: unknown; contact?: Record<string, unknown> } | null;
  const c = body?.contact ?? {};
  const contact = {
    name: String(c.name ?? "").slice(0, 100).trim(),
    email: String(c.email ?? "").slice(0, 200).trim(),
    phone: digits10(c.phone),
  };
  if (contact.name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(contact.email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (contact.phone.length !== 10) return NextResponse.json({ error: "Please enter a valid 10 digit WhatsApp number." }, { status: 400 });

  const id = String(body?.id ?? "");
  if (!ID_RE.test(id)) return NextResponse.json({ error: "This blueprint wasn't saved, so it can't be sent. Please download the PDF instead." }, { status: 400 });
  if (!sheetConfigured() || !whatsappConfigured()) {
    return NextResponse.json({ error: "Sending is not set up yet. Please ask the BuildBiz AI team." }, { status: 503 });
  }

  // Only blueprints this tool saved can be sent, so the endpoint can't message arbitrary text.
  let clinic = "";
  try {
    const record = await sheetGet(id);
    if (!record) return NextResponse.json({ error: "This blueprint wasn't found. Please try again." }, { status: 404 });
    clinic = record.profile.clinic_name;
  } catch (e) {
    console.error("[business-blueprint] send lookup failed", e);
    return NextResponse.json({ error: "We couldn't send it right now. Please try again." }, { status: 502 });
  }

  const link = blueprintLink(new URL(req.url).origin, id);
  const requestedAt = new Date().toISOString();
  try {
    const messageId = await sendBlueprintWhatsApp({ phone: contact.phone, name: contact.name, clinic, link, id });
    await sheetPost({ action: "whatsapp", id, requested_at: requestedAt, contact, status: "sent", message_id: messageId }).catch((e) =>
      console.error("[business-blueprint] sheet update failed", e),
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    const reason = String((e as Error)?.message ?? e);
    console.error("[business-blueprint] whatsapp send failed", reason);
    await sheetPost({ action: "whatsapp", id, requested_at: requestedAt, contact, status: `failed: ${reason}` }).catch(() => {});
    return NextResponse.json({ error: "We couldn't send it right now. Please try again." }, { status: 502 });
  }
}
