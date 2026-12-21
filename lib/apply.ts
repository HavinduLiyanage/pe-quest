import { addDays, schedule, weekStart } from "./engine";
import type { Act, Activity, Data } from "./types";

export type Tab = "quests" | "cards" | "proofs" | "xp_log" | "activity" | "checkins";
export type Write =
  | { op: "upsert"; tab: Tab; key: string; row: Record<string, unknown> }
  | { op: "append"; tab: Tab; row: Record<string, unknown> };

export type Result = { ok: true; data: Data; writes: Write[]; message: string } | { ok: false; error: string };

/**
 * One place for all the rules. The app runs this, then sends the writes to the
 * Google Sheet (or keeps them in memory in demo mode).
 */
export function applyAct(data: Data, act: Act, today: string, time: string): Result {
  const writes: Write[] = [];
  const d: Data = structuredClone(data);
  const log = (kind: string, detail: string) => {
    const a: Activity = { date: today, time, kind, detail };
    d.activity.push(a);
    writes.push({ op: "append", tab: "activity", row: a });
  };
  const pay = (what: string, proof: string, xp: number) => {
    const e = { date: today, what, proof, xp };
    d.xp.push(e);
    writes.push({ op: "append", tab: "xp_log", row: e });
  };

  switch (act.action) {
    case "rate": {
      const i = d.cards.findIndex((c) => c.id === act.cardId);
      if (i < 0) return { ok: false, error: "Card not found." };
      d.cards[i] = schedule(d.cards[i], act.gotIt, today);
      writes.push({ op: "upsert", tab: "cards", key: "id", row: d.cards[i] });
      log("review", `${d.cards[i].topic}: ${act.gotIt ? "got it" : "try again"}`);
      return { ok: true, data: d, writes, message: act.gotIt ? `Review again on ${d.cards[i].next}` : "Review again tomorrow" };
    }
    case "complete": {
      const q = d.quests.find((x) => x.id === act.questId);
      if (!q) return { ok: false, error: "Task not found." };
      if (q.type === "earn") return { ok: false, error: "Use Submit proof for this task." };
      if (q.status === "done") return { ok: false, error: "This task is already done." };
      const proof = String(act.proof || "").trim();
      if (proof.length < 3) return { ok: false, error: "Add your proof: a file name, a link or one line on what you did." };
      q.status = "done"; q.doneAt = today; q.proof = proof;
      writes.push({ op: "upsert", tab: "quests", key: "id", row: q });
      pay(q.title, proof, q.xp);
      log(q.type, `${q.title} done. Proof: ${proof}`);
      return { ok: true, data: d, writes, message: `Done · +${q.xp} XP` };
    }
    case "proof": {
      const q = d.quests.find((x) => x.id === act.questId);
      if (!q) return { ok: false, error: "Task not found." };
      if (q.status === "done") return { ok: false, error: "Proof for this task is already in." };
      const file = String(act.file || "").trim();
      if (!file) return { ok: false, error: "Choose your workbook from Drive, upload it, or paste a link." };
      if (!Array.isArray(act.checks) || act.checks.length !== 3 || !act.checks.every(Boolean)) return { ok: false, error: "Confirm all three checks to earn XP." };
      q.status = "done"; q.doneAt = today; q.proof = file;
      writes.push({ op: "upsert", tab: "quests", key: "id", row: q });
      const p = { date: today, week: q.week, questId: q.id, file, checks: "3 of 3", result: "passed" as const, feedback: "Self-checked. Claude's full audit comes in version 2." };
      d.proofs.push(p);
      writes.push({ op: "append", tab: "proofs", row: p });
      pay(q.title, file, q.xp);
      log("proof", `${q.title}. File: ${file}`);
      return { ok: true, data: d, writes, message: `Model checks confirmed · +${q.xp} XP` };
    }
    case "checkin": {
      const plan = (act.plan || []).map((s) => String(s).trim()).filter(Boolean);
      if (!plan.length) return { ok: false, error: "Choose at least one task for next week." };
      const start = weekStart(act.week), end = addDays(start, 6);
      const inWeek = d.activity.filter((a) => a.date >= start && a.date <= end);
      const reviews = inWeek.filter((a) => a.kind === "review");
      const right = reviews.filter((a) => a.detail.endsWith("got it")).length;
      const c = {
        week: act.week, date: today,
        studyDays: new Set(inWeek.map((a) => a.date)).size,
        cardsRight: reviews.length ? Math.round((100 * right) / reviews.length) : 0,
        plan: plan.join(" | "), duet: Boolean(act.duet), note: "",
      };
      d.checkins = d.checkins.filter((x) => Number(x.week) !== act.week).concat(c);
      writes.push({ op: "upsert", tab: "checkins", key: "week", row: c });
      log("checkin", `Week ${act.week} plan saved`);
      return { ok: true, data: d, writes, message: `Week ${act.week + 1} plan saved` };
    }
  }
  return { ok: false, error: "Unknown action." };
}
