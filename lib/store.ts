import { applyAct, type Write } from "./apply";
import { seedQuests, SEED_CARDS, PLAN_START } from "./curriculum";
import { addDays } from "./engine";
import { DEMO_TODAY, makeDemo } from "./demo";
import { todayISO } from "./engine";
import type { Act, Data } from "./types";

export function sheetConfigured() {
  return Boolean(process.env.SHEET_URL && process.env.SHEET_KEY);
}

export function today(): string {
  return sheetConfigured() ? todayISO() : DEMO_TODAY;
}

function nowTime(): string {
  return new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(11, 16);
}

/* ---------- Google Sheet (through the PeQuest.gs web app) ---------- */

const num = (v: unknown) => (v === "" || v == null ? 0 : Number(v));
const str = (v: unknown) => (v == null ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v));
const bool = (v: unknown) => v === true || String(v).toUpperCase() === "TRUE";

type Raw = Record<string, Record<string, unknown>[]>;

// Keep the first row for each id, so a duplicated row in the sheet never shows twice.
function uniq<T extends { id: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  return rows.filter((r) => r.id && !seen.has(r.id) && (seen.add(r.id), true));
}

export function fromSheet(raw: Raw): Data {
  const quests = (raw.quests || []).map((r) => ({
    id: str(r.id), week: num(r.week), type: str(r.type) as Data["quests"][number]["type"], title: str(r.title),
    xp: num(r.xp), status: (str(r.status) === "done" ? "done" : "open") as "done" | "open", doneAt: str(r.doneAt), proof: str(r.proof),
  }));
  const cards = (raw.cards || []).map((r) => ({
    id: str(r.id), topic: str(r.topic), q: str(r.q), a: str(r.a), why: str(r.why),
    next: str(r.next), interval: num(r.interval) || 3, reviews: num(r.reviews),
  }));
  return {
    quests: uniq(quests), cards: uniq(cards),
    proofs: (raw.proofs || []).map((r) => ({ date: str(r.date), week: num(r.week), questId: str(r.questId), file: str(r.file), checks: str(r.checks), result: (str(r.result) || "passed") as "passed", feedback: str(r.feedback) })),
    xp: (raw.xp_log || []).map((r) => ({ date: str(r.date), what: str(r.what), proof: str(r.proof), xp: num(r.xp) })),
    activity: (raw.activity || []).map((r) => ({ date: str(r.date), time: str(r.time), kind: str(r.kind), detail: str(r.detail) })),
    checkins: (raw.checkins || []).map((r) => ({ week: num(r.week), date: str(r.date), studyDays: num(r.studyDays), cardsRight: num(r.cardsRight), plan: str(r.plan), duet: bool(r.duet), note: str(r.note) })),
  };
}

async function sheetList(): Promise<Data> {
  const url = new URL(process.env.SHEET_URL!);
  url.searchParams.set("action", "list");
  url.searchParams.set("key", process.env.SHEET_KEY!);
  const res = await fetch(url, { cache: "no-store", redirect: "follow" });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error || "Sheet error");
  const data = fromSheet(out.tabs as Raw);
  // First run: the sheet is empty, so fill in the 12-week plan and the starter cards.
  if (!data.quests.length || !data.cards.length) {
    const writes: Write[] = [];
    if (!data.quests.length) seedQuests().forEach((q) => { writes.push({ op: "upsert", tab: "quests", key: "id", row: q }); data.quests.push(q); });
    if (!data.cards.length) SEED_CARDS.forEach((c, i) => { const start = PLAN_START > todayISO() ? PLAN_START : todayISO(); const card = { ...c, next: addDays(start, Math.floor(i / 2)), interval: 3, reviews: 0 }; writes.push({ op: "upsert", tab: "cards", key: "id", row: card }); data.cards.push(card); });
    await sheetWrite(writes);
  }
  return data;
}

async function sheetWrite(writes: Write[]) {
  const res = await fetch(process.env.SHEET_URL!, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ key: process.env.SHEET_KEY, action: "write", writes }),
    redirect: "follow",
  });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error || "Sheet error");
}

/* ---------- Demo mode: kept in memory on the server ---------- */

const g = globalThis as unknown as { __peQuestDemo?: Data };
function demo(): Data {
  if (!g.__peQuestDemo) g.__peQuestDemo = makeDemo();
  return g.__peQuestDemo;
}
export function resetDemo() {
  g.__peQuestDemo = makeDemo();
}

/* ---------- Public ---------- */

export async function getData(): Promise<Data> {
  return sheetConfigured() ? sheetList() : demo();
}

export async function runAct(act: Act) {
  const data = await getData();
  const result = applyAct(data, act, today(), nowTime());
  if (!result.ok) return result;
  if (sheetConfigured()) await sheetWrite(result.writes);
  else g.__peQuestDemo = result.data;
  return result;
}
