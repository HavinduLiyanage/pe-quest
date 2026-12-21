import { PLAN_START, SEED_CARDS, seedQuests } from "./curriculum";
import { addDays, daysBetween } from "./engine";
import type { Activity, Data, XpEntry } from "./types";

/** In demo mode the app acts as if today is Friday 22 January 2027, in week 4. */
export const DEMO_TODAY = "2027-01-22";

export function makeDemo(): Data {
  const quests = seedQuests();
  const xp: XpEntry[] = [];
  const activity: Activity[] = [];

  // Weeks 1 to 3 are done. Week 4 has its first three tasks done.
  quests.forEach((q) => {
    const done = q.week < 4 || (q.week === 4 && Number(q.id.split("-")[1]) <= 3);
    if (!done) return;
    const day = q.week === 4 ? ["2027-01-19", "2027-01-21", DEMO_TODAY][Number(q.id.split("-")[1]) - 1] : addDays(PLAN_START, (q.week - 1) * 7 + Number(q.id.split("-")[1]) * 2 - 1);
    q.status = "done"; q.doneAt = day;
    q.proof = q.type === "learn" ? `W${String(q.week).padStart(2, "0")} notes` : `W${String(q.week).padStart(2, "0")} ${q.title.toLowerCase()}.xlsx`;
    xp.push({ date: day, what: q.title, proof: q.proof, xp: q.xp });
  });

  // Study every day, except 13, 14 and 20 January (20 January is covered by a freeze).
  const skip = new Set(["2027-01-13", "2027-01-14", "2027-01-20"]);
  for (let i = 0; i < daysBetween(PLAN_START, DEMO_TODAY); i++) {
    const d = addDays(PLAN_START, i);
    if (!skip.has(d)) activity.push({ date: d, time: "07:10", kind: "review", detail: "Daily review: got it" });
  }
  activity.push(
    { date: DEMO_TODAY, time: "07:12", kind: "review", detail: "Lecture quiz finished in the app: got it" },
    { date: DEMO_TODAY, time: "12:58", kind: "practice", detail: "Link the three statements done. Proof: W04 statement links.xlsx" },
  );

  const cards = SEED_CARDS.map((c, i) => ({ ...c, next: i < 5 ? DEMO_TODAY : addDays(DEMO_TODAY, i), interval: 3, reviews: i < 5 ? 1 : 2 }));

  return {
    quests, cards, xp, activity, proofs: [
      { date: "2027-01-10", week: 2, questId: "w02-3", file: "W02 revenue forecast.xlsx", checks: "3 of 3", result: "passed", feedback: "Self-checked." },
      { date: "2027-01-17", week: 3, questId: "w03-3", file: "W03 closing cash.xlsx", checks: "3 of 3", result: "passed", feedback: "Self-checked." },
    ],
    checkins: [
      { week: 3, date: "2027-01-17", studyDays: 5, cardsRight: 78, plan: "Set up the Excel workbook | Link the three statements", duet: true, note: "" },
    ],
  };
}
