import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { resetDemo, sheetConfigured } from "@/lib/store";

export async function POST() {
  if (!(await isAuthed())) return NextResponse.json({ ok: false, error: "locked" }, { status: 401 });
  if (sheetConfigured()) return NextResponse.json({ ok: false, error: "Reset only works in demo mode." }, { status: 409 });
  resetDemo();
  return NextResponse.json({ ok: true });
}
