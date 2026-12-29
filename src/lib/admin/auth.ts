/* Admin sign-in: one password (ADMIN_PASSWORD), a signed httpOnly cookie for the session. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "bb_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/** In development, with no password set, the password is "admin". In production a password must be set. */
export function adminPassword(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "admin";
}

const sign = (payload: string, secret: string) => createHmac("sha256", `bb-admin:${secret}`).update(payload).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const pw = adminPassword();
  return Boolean(pw) && safeEqual(createHmac("sha256", "cmp").update(input).digest("hex"), createHmac("sha256", "cmp").update(pw!).digest("hex"));
}

export function newSessionCookie() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return { name: COOKIE, value: `${exp}.${sign(exp, adminPassword()!)}`, maxAge: MAX_AGE };
}

export async function isAdmin(): Promise<boolean> {
  const pw = adminPassword();
  if (!pw) return false;
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign(exp, pw));
}
