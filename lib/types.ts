export type QuestType = "learn" | "practice" | "earn";

export type Quest = {
  id: string;          // "w04-3"
  week: number;        // 1 to 12
  type: QuestType;
  title: string;
  xp: number;          // XP paid when proof comes in
  status: "open" | "done";
  doneAt: string;      // YYYY-MM-DD or ""
  proof: string;       // file name or link
};

export type Card = {
  id: string;
  topic: string;
  q: string;
  a: string;
  why: string;
  next: string;        // YYYY-MM-DD the card is due
  interval: number;    // days until the next review after a "Got it"
  reviews: number;
};

export type Proof = {
  date: string;
  week: number;
  questId: string;
  file: string;
  checks: string;      // "3 of 3"
  result: "passed" | "to fix";
  feedback: string;
};

export type XpEntry = { date: string; what: string; proof: string; xp: number };

export type Activity = { date: string; time: string; kind: string; detail: string };

export type Checkin = {
  week: number;
  date: string;
  studyDays: number;
  cardsRight: number;
  plan: string;        // tasks for next week, joined with " | "
  duet: boolean;
  note: string;
};

export type Data = {
  quests: Quest[];
  cards: Card[];
  proofs: Proof[];
  xp: XpEntry[];
  activity: Activity[];
  checkins: Checkin[];
};

export type Act =
  | { action: "rate"; cardId: string; gotIt: boolean }
  | { action: "complete"; questId: string; proof: string }
  | { action: "proof"; questId: string; file: string; checks: boolean[] }
  | { action: "checkin"; week: number; plan: string[]; duet: boolean };
