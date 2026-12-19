import type { BlueprintInput } from "./prompt";

/* ---------------- input cleaning ---------------- */

const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const list = (v: unknown, n: number, max: number) => (Array.isArray(v) ? v.slice(0, n).map((x) => s(x, max)).filter(Boolean) : []);
export const digits10 = (v: unknown) => String(v ?? "").replace(/\D/g, "").slice(-10);

/** Trims every field to a safe length and returns the first validation error, if any. */
export function cleanInput(body: unknown): { input: BlueprintInput; error: string | null } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const p = (b.profile ?? {}) as Record<string, unknown>;
  const c = (b.clinic ?? {}) as Record<string, unknown>;
  const first = ((Array.isArray(b.pains) ? b.pains[0] : null) ?? {}) as Record<string, unknown>;
  const input: BlueprintInput = {
    profile: {
      name: s(p.name, 100).trim(),
      clinic_name: s(p.clinic_name, 120).trim(),
      phone: String(p.phone ?? "").replace(/\D/g, "").slice(0, 10),
      city: s(p.city, 80).trim(),
      specialty: s(p.specialty, 200).trim(),
      practice_type: s(p.practice_type, 80),
      footfall: s(p.footfall, 60),
      team: s(p.team, 40),
    },
    clinic: {
      booking: list(c.booking, 10, 60),
      software: s(c.software, 80),
      responder: s(c.responder, 80),
      admin_hours: s(c.admin_hours, 40),
    },
    pains: [{ topics: list(first.topics, 3, 80), pain: s(first.pain, 6000), imagined: s(first.imagined, 1500), chips: list(first.chips, 10, 60) }],
  };
  const { profile } = input;
  const error =
    profile.name.length < 2 ? "Please enter your name."
    : profile.clinic_name.length < 2 ? "Please enter your clinic or hospital name."
    : profile.phone.length !== 10 ? "Please enter a valid 10 digit WhatsApp number."
    : !input.pains[0].pain.trim() ? "This is missing. Kindly write your problems in words."
    : null;
  return { input, error };
}

/* ---------------- Google Sheet (Apps Script web app) ---------------- */

const SHEET_URL = process.env.CLINIC_SHEET_URL;
const SHEET_SECRET = process.env.CLINIC_SHEET_SECRET ?? "";

export const sheetConfigured = () => Boolean(SHEET_URL && SHEET_SECRET);

async function withTimeout<T>(ms: number, run: (signal: AbortSignal) => Promise<T>) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await run(ctrl.signal);
  } finally {
    clearTimeout(t);
  }
}

/** POSTs one action to the sheet script. Returns its JSON reply, or throws. */
export async function sheetPost(payload: Record<string, unknown>) {
  if (!sheetConfigured()) throw new Error("Sheet not configured");
  return withTimeout(15000, async (signal) => {
    // Apps Script answers a POST with a redirect to the result; fetch follows it.
    const r = await fetch(SHEET_URL!, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, secret: SHEET_SECRET }),
      signal,
      redirect: "follow",
    });
    const j = (await r.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!r.ok || !j?.ok) throw new Error(j?.error || `sheet ${r.status}`);
    return j;
  });
}

export type StoredBlueprint = {
  id: string;
  profile: { name: string; clinic_name: string; practice_type: string };
  blueprint: Blueprint;
};

/** The model's JSON, shaped by SCHEMA in prompt.ts. */
export type Blueprint = { pains: unknown[] } & Record<string, unknown>;

/** Reads one saved blueprint back from the sheet by its id. */
export async function sheetGet(id: string): Promise<StoredBlueprint | null> {
  if (!sheetConfigured()) throw new Error("Sheet not configured");
  return withTimeout(15000, async (signal) => {
    const url = `${SHEET_URL}?id=${encodeURIComponent(id)}&secret=${encodeURIComponent(SHEET_SECRET)}`;
    const r = await fetch(url, { signal, redirect: "follow", cache: "no-store" });
    const j = (await r.json().catch(() => null)) as { ok?: boolean; found?: boolean; record?: StoredBlueprint; error?: string } | null;
    if (!r.ok || !j?.ok) throw new Error(j?.error || `sheet ${r.status}`);
    return j.found && j.record ? j.record : null;
  });
}

/* ---------------- WhatsApp via Zaptick ---------------- */

const ZAPTICK_URL = process.env.ZAPTICK_API_URL || "https://zaptick.io/api/send";
const ZAPTICK_KEY = process.env.ZAPTICK_API_KEY;
const TEMPLATE = process.env.ZAPTICK_BLUEPRINT_TEMPLATE || "clinic_blueprint_ready";
const LANGUAGE = process.env.ZAPTICK_TEMPLATE_LANGUAGE || "en";

export const whatsappConfigured = () => Boolean(ZAPTICK_KEY);

/** Sends the approved "blueprint ready" template: {{1}} name, {{2}} clinic, {{3}} link. */
export async function sendBlueprintWhatsApp(to: { phone: string; name: string; clinic: string; link: string; id: string }) {
  if (!ZAPTICK_KEY) throw new Error("WhatsApp not configured");
  // Zaptick can take 20+ seconds to confirm a send, so allow a full minute.
  return withTimeout(60000, async (signal) => {
    const r = await fetch(ZAPTICK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": ZAPTICK_KEY },
      body: JSON.stringify({
        phone: `91${to.phone}`,
        templateName: TEMPLATE,
        language: LANGUAGE,
        variables: { "1": to.name, "2": to.clinic, "3": to.link },
        // One send per blueprint and number, even if the button is pressed twice.
        idempotencyKey: `clinic-blueprint-${to.id}-${to.phone}`,
      }),
      signal,
    });
    const j = (await r.json().catch(() => null)) as { success?: boolean; message?: string; error?: string; data?: { whatsappMessageId?: string } } | null;
    if (!r.ok || !j?.success) throw new Error(j?.message || j?.error || `zaptick ${r.status}`);
    return j.data?.whatsappMessageId ?? "";
  });
}

/** Absolute link to a saved blueprint, on this site's own domain. */
export function blueprintLink(origin: string, id: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || origin).replace(/\/$/, "");
  return `${base}/clinic-blueprint/b/${id}`;
}
