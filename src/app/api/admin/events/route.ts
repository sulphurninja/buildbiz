import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import { deleteEvent, listEvents } from "@/lib/admin/store";

/** GET /api/admin/events → every tracked click and purchase, newest first. */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    return NextResponse.json({ events: await listEvents() });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message) }, { status: 502 });
  }
}

/** DELETE /api/admin/events?id=… → remove one record (e.g. a test payment). */
export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ error: "Bad id." }, { status: 400 });
  try {
    await deleteEvent(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message) }, { status: 502 });
  }
}
