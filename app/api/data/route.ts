import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getData, sheetConfigured, today } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ ok: false, error: "locked" }, { status: 401 });
  try {
    const data = await getData();
    return NextResponse.json({ ok: true, data, today: today(), sheet: sheetConfigured() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
