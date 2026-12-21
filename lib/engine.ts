import { PLAN_START, WEEKS } from "./curriculum";
import type { Activity, Card, Data, Quest } from "./types";

const DAY = 86_400_000;

// Dates are plain YYYY-MM-DD strings in Sri Lanka time.
export function todayISO(now = new Date()): string {
  return new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
}
export function addDays(iso: string, n: number): string {
  return new Date(Date.parse(iso + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);
}

/** Week of the plan (1 to 12) for a date. Before the start it is week 1. */
export function weekOf(iso: string): number {
  const d = daysBetween(PLAN_START, iso);
  return Math.min(WEEKS.length, Math.max(1, Math.floor(d / 7) + 1));
}
export function weekStart(week: number): string {
  return addDays(PLAN_START, (week - 1) * 7);
}

/** XP and level. Each level needs 500 XP. */
export const LEVEL_XP = 500;
export const LEVELS = ["Intern", "Junior", "Associate trainee", "Analyst", "Senior analyst", "Associate", "Senior associate", "Vice president"];
export function totalXp(data: Data): number {
  return data.xp.reduce((s, e) => s + (Number(e.xp) || 0), 0);
}
export function level(xp: number) {
  const n = Math.floor(xp / LEVEL_XP) + 1;
  return { n, title: LEVELS[Math.min(n - 1, LEVELS.length - 1)], into: xp % LEVEL_XP, need: LEVEL_XP };
}

/** Spaced review: "Try again" comes back tomorrow; "Got it" waits longer each time. */
export function schedule(card: Card, gotIt: boolean, today: string): Card {
  if (!gotIt) return { ...card, next: addDays(today, 1), interval: 3, reviews: card.reviews + 1 };
  const interval = Math.max(3, card.interval || 3);
  return { ...card, next: addDays(today, interval), interval: Math.min(60, Math.round(interval * 2.5)), reviews: card.reviews + 1 };
}
export function dueCards(cards: Card[], today: string): Card[] {
  return cards.filter((c) => !c.next || c.next <= today);
}

/** Days with any study activity (reviews, finished tasks, proof). */
export function studyDays(activity: Activity[]): Set<string> {
  return new Set(activity.map((a) => a.date));
}

/**
 * Streak: count back from today. A missed day is covered by a freeze,
 * and each week (Monday to Sunday) has 2 freezes. Today may still be open.
 */
export function streak(activity: Activity[], today: string) {
  const days = studyDays(activity);
  let count = 0, d = days.has(today) ? today : addDays(today, -1);
  const used = new Map<number, number>();
  const frozen: string[] = [];
  for (let guard = 0; guard < 400; guard++) {
    if (days.has(d)) { count++; d = addDays(d, -1); continue; }
    const w = Math.floor(daysBetween(PLAN_START, d) / 7);
    const u = used.get(w) || 0;
    // A freeze only bridges a gap if there is study before it
    if (u < 2 && days.has(addDays(d, -1))) { used.set(w, u + 1); frozen.push(d); count++; d = addDays(d, -1); continue; }
    break;
  }
  const thisWeek = Math.floor(daysBetween(PLAN_START, today) / 7);
  return { days: count, frozen, freezesLeft: 2 - (used.get(thisWeek) || 0) };
}

export function weekQuests(quests: Quest[], week: number): Quest[] {
  return quests.filter((q) => Number(q.week) === week);
}

/** The week's tasks that make up the weekly goal. */
export function weeklyGoal(quests: Quest[], week: number) {
  const list = weekQuests(quests, week);
  return { done: list.filter((q) => q.status === "done").length, total: list.length };
}

/** The week the learner is really on: the first week with open tasks, but not past the calendar week. */
export function currentWeek(quests: Quest[], today: string): number {
  const cal = weekOf(today);
  for (let w = 1; w <= cal; w++) {
    if (weekQuests(quests, w).some((q) => q.status !== "done")) return w;
  }
  return cal;
}

export function greeting(now = new Date()): string {
  const h = new Date(now.getTime() + 5.5 * 3_600_000).getUTCHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function longDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

export function isOfficeDay(iso: string): boolean {
  const d = new Date(iso + "T00:00:00Z").getUTCDay();
  return d === 2 || d === 4 || d === 5;
}
