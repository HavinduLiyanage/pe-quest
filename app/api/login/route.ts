import { NextResponse } from "next/server";
import { COOKIE, pinEnabled, pinMatches, sessionToken } from "@/lib/auth";

export async function POST(req: Request) {
  const { pin } = await req.json();
  if (pinEnabled() && !pinMatches(String(pin || ""))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
