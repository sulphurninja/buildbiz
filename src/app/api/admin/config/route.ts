import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import { CONFIG_TAG, readSiteConfigFresh } from "@/lib/admin/config";
import { setDoc, storageInfo, StorageError } from "@/lib/admin/store";
import { normalizeConfig } from "@/lib/site-config";

const unauthorized = () => NextResponse.json({ error: "Please sign in." }, { status: 401 });

/** GET /api/admin/config → current settings + where they are stored. */
export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  try {
    return NextResponse.json({
      config: await readSiteConfigFresh(),
      storage: storageInfo(),
      integrations: {
        razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
        webhook: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
        capi: Boolean(process.env.META_CAPI_TOKEN),
      },
    });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message) }, { status: 502 });
  }
}

/** PUT /api/admin/config { config } → validates, saves, and refreshes the live pages. */
export async function PUT(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = (await req.json().catch(() => null)) as { config?: unknown } | null;
  if (!body?.config) return NextResponse.json({ error: "Nothing to save." }, { status: 400 });
  const config = { ...normalizeConfig(body.config), updatedAt: new Date().toISOString() };
  try {
    await setDoc("site-config", config);
  } catch (e) {
    const msg = e instanceof StorageError ? e.message : "Could not save. Please try again.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
  revalidateTag(CONFIG_TAG, { expire: 0 });
  return NextResponse.json({ config });
}
