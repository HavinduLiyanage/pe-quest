import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "peq_session";

function token() {
  const pin = process.env.APP_PIN || "";
  const secret = process.env.APP_SECRET || "change-me";
  return createHmac("sha256", secret).update("pin:" + pin).digest("hex");
}

export function pinEnabled() {
  return Boolean(process.env.APP_PIN);
}

export function pinMatches(pin: string) {
  const a = Buffer.from(String(pin));
  const b = Buffer.from(process.env.APP_PIN || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function sessionToken() {
  return token();
}

export async function isAuthed() {
  if (!pinEnabled()) return true;
  const jar = await cookies();
  const v = jar.get(COOKIE)?.value || "";
  const t = token();
  return v.length === t.length && timingSafeEqual(Buffer.from(v), Buffer.from(t));
}
