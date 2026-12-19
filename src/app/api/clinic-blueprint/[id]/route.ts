import { NextResponse } from "next/server";
import { sheetConfigured, sheetGet } from "@/lib/clinic-blueprint/server";

const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** GET /api/clinic-blueprint/:id: one saved blueprint, for the link sent on WhatsApp. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_RE.test(id)) return NextResponse.json({ error: "Blueprint not found." }, { status: 404 });
  if (!sheetConfigured()) return NextResponse.json({ error: "Saved blueprints are not set up yet." }, { status: 503 });
  try {
    const record = await sheetGet(id);
    if (!record) return NextResponse.json({ error: "Blueprint not found." }, { status: 404 });
    // Only what the report shows: no phone number or email.
    return NextResponse.json(
      { id, profile: record.profile, blueprint: record.blueprint },
      { headers: { "Cache-Control": "private, max-age=300" } },
    );
  } catch (e) {
    console.error("[clinic-blueprint] read failed", e);
    return NextResponse.json({ error: "We couldn't open this blueprint right now. Please try again." }, { status: 502 });
  }
}
