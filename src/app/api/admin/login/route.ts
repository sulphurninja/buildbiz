import { NextResponse } from "next/server";
import { adminPassword, checkPassword, COOKIE, newSessionCookie } from "@/lib/admin/auth";

/** POST /api/admin/login { password } → sets the session cookie. */
export async function POST(req: Request) {
  if (!adminPassword()) {
    return NextResponse.json({ error: "Admin sign-in is not set up. Add ADMIN_PASSWORD in Vercel and redeploy." }, { status: 503 });
  }
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  // Slow down guessing a little.
  await new Promise((r) => setTimeout(r, 400));
  if (typeof body?.password !== "string" || !checkPassword(body.password)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const c = newSessionCookie();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(c.name, c.value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: c.maxAge });
  return res;
}

/** DELETE /api/admin/login → sign out. */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
