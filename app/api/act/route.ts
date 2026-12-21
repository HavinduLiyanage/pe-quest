import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { runAct } from "@/lib/store";
import type { Act } from "@/lib/types";

const ACTIONS = ["rate", "complete", "proof", "checkin"];

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ ok: false, error: "locked" }, { status: 401 });
  let act: Act;
  try {
    act = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad request" }, { status: 400 });
  }
  if (!act || !ACTIONS.includes(act.action)) return NextResponse.json({ ok: false, error: "unknown action" }, { status: 400 });
  try {
    const out = await runAct(act);
    if (!out.ok) return NextResponse.json({ ok: false, error: out.error }, { status: 409 });
    return NextResponse.json({ ok: true, data: out.data, message: out.message });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
