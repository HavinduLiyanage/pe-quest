import assert from "node:assert/strict";
import { applyAct } from "../lib/apply";
import { seedQuests, WEEKS } from "../lib/curriculum";
import { DEMO_TODAY, makeDemo } from "../lib/demo";
import { addDays, currentWeek, dueCards, level, schedule, streak, totalXp, weekOf, weeklyGoal } from "../lib/engine";
import { fromSheet } from "../lib/store";

let n = 0;
const test = (name: string, fn: () => void) => { fn(); n++; console.log("ok -", name); };

test("plan has 12 weeks and every week ends with an earn task", () => {
  assert.equal(WEEKS.length, 12);
  const q = seedQuests();
  for (let w = 1; w <= 12; w++) {
    const list = q.filter((x) => x.week === w);
    assert.equal(list[0].type, "learn");
    assert.equal(list.at(-1)!.type, "earn");
  }
  assert.equal(new Set(q.map((x) => x.id)).size, q.length, "ids are unique");
});

test("weekOf counts from 23 December 2026", () => {
  assert.equal(weekOf("2026-12-15"), 1);
  assert.equal(weekOf("2026-12-23"), 1);
  assert.equal(weekOf("2026-12-29"), 1);
  assert.equal(weekOf("2026-12-30"), 2);
  assert.equal(weekOf(DEMO_TODAY), 4);
  assert.equal(weekOf("2028-01-01"), 12);
});

test("levels need 500 XP each", () => {
  assert.deepEqual([level(0).n, level(499).n, level(500).n, level(640).into], [1, 1, 2, 140]);
});

test("spaced review: try again is tomorrow, got it waits longer each time", () => {
  const c = { id: "x", topic: "t", q: "", a: "", why: "", next: "2026-12-27", interval: 3, reviews: 0 };
  assert.equal(schedule(c, false, "2026-12-27").next, "2026-12-28");
  const a = schedule(c, true, "2026-12-27");
  assert.equal(a.next, "2026-12-30");
  const b = schedule(a, true, "2026-12-30");
  assert.ok(daysAfter("2026-12-30", b.next) > 3);
  assert.equal(dueCards([c, a], "2026-12-28").length, 1);
});
function daysAfter(a: string, b: string) { return (Date.parse(b) - Date.parse(a)) / 86_400_000; }

test("streak: a freeze covers one missed day, two missed days in a row break it", () => {
  const act = (dates: string[]) => dates.map((date) => ({ date, time: "07:00", kind: "review", detail: "x: got it" }));
  // Studied 18, 19, 21, 22. Missed 20 (frozen).
  const s = streak(act(["2027-01-13", "2027-01-14", "2027-01-16", "2027-01-17"]), "2027-01-17");
  assert.equal(s.days, 5);
  assert.deepEqual(s.frozen, ["2027-01-15"]);
  assert.equal(s.freezesLeft, 1);
  // Missed 13 and 14: the run from 15 counts, 13 and 14 do not.
  const t = streak(act(["2027-01-07", "2027-01-10", "2027-01-11"]), "2027-01-11");
  assert.equal(t.days, 2);
  // Today not studied yet does not break the streak.
  assert.equal(streak(act(["2027-01-16"]), "2027-01-17").days, 1);
});

test("demo data matches the design: week 4, 3 of 5 tasks, 5 cards due", () => {
  const d = makeDemo();
  assert.equal(currentWeek(d.quests, DEMO_TODAY), 4);
  assert.deepEqual(weeklyGoal(d.quests, 4), { done: 3, total: 5 });
  assert.equal(dueCards(d.cards, DEMO_TODAY).length, 5);
  assert.equal(streak(d.activity, DEMO_TODAY).days, 8);
  assert.equal(totalXp(d), 640);
});

test("complete needs proof, then pays XP once", () => {
  const d = makeDemo();
  const bad = applyAct(d, { action: "complete", questId: "w04-4", proof: "" }, DEMO_TODAY, "20:00");
  assert.equal(bad.ok, false);
  const good = applyAct(d, { action: "complete", questId: "w04-4", proof: "W04 cash flow bridge.xlsx" }, DEMO_TODAY, "20:00");
  assert.ok(good.ok);
  if (!good.ok) return;
  assert.equal(totalXp(good.data), 680);
  assert.ok(good.writes.some((w) => w.tab === "quests" && w.op === "upsert"));
  assert.ok(good.writes.some((w) => w.tab === "xp_log"));
  const again = applyAct(good.data, { action: "complete", questId: "w04-4", proof: "again" }, DEMO_TODAY, "20:05");
  assert.equal(again.ok, false);
  assert.equal(applyAct(d, { action: "complete", questId: "w04-5", proof: "x.xlsx" }, DEMO_TODAY, "20:00").ok, false, "earn tasks go through proof");
});

test("proof needs a file and all three checks", () => {
  const d = makeDemo();
  assert.equal(applyAct(d, { action: "proof", questId: "w04-5", file: "", checks: [true, true, true] }, DEMO_TODAY, "21:00").ok, false);
  assert.equal(applyAct(d, { action: "proof", questId: "w04-5", file: "W04 model.xlsx", checks: [true, false, true] }, DEMO_TODAY, "21:00").ok, false);
  const r = applyAct(d, { action: "proof", questId: "w04-5", file: "W04 model.xlsx", checks: [true, true, true] }, DEMO_TODAY, "21:00");
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(totalXp(r.data), 760);
  assert.equal(r.data.proofs.at(-1)!.result, "passed");
  assert.deepEqual(weeklyGoal(r.data.quests, 4), { done: 4, total: 5 });
});

test("rating a card moves it and logs a study day", () => {
  const d = makeDemo();
  const r = applyAct(d, { action: "rate", cardId: "c01", gotIt: true }, DEMO_TODAY, "07:30");
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.data.cards.find((c) => c.id === "c01")!.next, addDays(DEMO_TODAY, 3));
  assert.equal(dueCards(r.data.cards, DEMO_TODAY).length, 4);
  assert.equal(totalXp(r.data), 640, "reviews earn no XP");
});

test("check-in needs at least one task and saves one row per week", () => {
  const d = makeDemo();
  assert.equal(applyAct(d, { action: "checkin", week: 4, plan: [], duet: true }, DEMO_TODAY, "15:00").ok, false);
  const r = applyAct(d, { action: "checkin", week: 4, plan: ["A", "B"], duet: true }, DEMO_TODAY, "15:00");
  assert.ok(r.ok);
  if (!r.ok) return;
  const r2 = applyAct(r.data, { action: "checkin", week: 4, plan: ["C"], duet: false }, DEMO_TODAY, "15:05");
  assert.ok(r2.ok);
  if (!r2.ok) return;
  assert.equal(r2.data.checkins.filter((c) => c.week === 4).length, 1);
  assert.equal(r2.data.checkins.find((c) => c.week === 4)!.plan, "C");
});

test("sheet rows (all text) read back as the right types", () => {
  const data = fromSheet({
    quests: [{ id: "w01-1", week: "1", type: "learn", title: "T", xp: "20", status: "done", doneAt: "2026-12-27", proof: "p" }],
    cards: [{ id: "c1", topic: "t", q: "q", a: "a", why: "w", next: "2026-12-28", interval: "", reviews: "2" }],
    xp_log: [{ date: "2026-12-27", what: "T", proof: "p", xp: "20" }],
    checkins: [{ week: "1", date: "2026-12-29", studyDays: "5", cardsRight: "80", plan: "A | B", duet: "TRUE", note: "" }],
  });
  assert.equal(data.quests[0].week, 1);
  assert.equal(data.cards[0].interval, 3);
  assert.equal(data.xp[0].xp, 20);
  assert.equal(data.checkins[0].duet, true);
  assert.deepEqual(data.proofs, []);
});

console.log(`\n${n} tests passed`);
