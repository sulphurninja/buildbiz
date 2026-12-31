import { NextResponse } from "next/server";
import { SHEET_TAG, sheetConfigured, sheetGet } from "@/lib/business-blueprint/server";

const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** GET /api/business-blueprint/:id: one saved blueprint, for the link sent on WhatsApp. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_RE.test(id)) return NextResponse.json({ error: "Blueprint not found." }, { status: 404 });
  if (!sheetConfigured()) return NextResponse.json({ error: "Saved blueprints are not set up yet." }, { status: 503 });
  try {
    const record = await sheetGet(id);
    // A clinic blueprint must not open under the business link.
    if (record && !String(record.profile.practice_type).startsWith(SHEET_TAG)) return NextResponse.json({ error: "Blueprint not found." }, { status: 404 });
    if (!record) return NextResponse.json({ error: "Blueprint not found." }, { status: 404 });
    // Only what the report shows: no phone number or email.
    return NextResponse.json(
      { id, profile: { ...record.profile, practice_type: String(record.profile.practice_type).slice(SHEET_TAG.length) }, blueprint: record.blueprint },
      { headers: { "Cache-Control": "private, max-age=300" } },
    );
  } catch (e) {
    console.error("[business-blueprint] read failed", e);
    return NextResponse.json({ error: "We couldn't open this blueprint right now. Please try again." }, { status: 502 });
  }
}
