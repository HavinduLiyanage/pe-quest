import type { Card, Quest, QuestType } from "./types";

// The plan starts on Monday 28 December 2026. Week 1 is 28 Dec to 3 Jan.
export const PLAN_START = "2026-12-23";

export const WEEKS: { title: string; tasks: string[]; money: string }[] = [
  { title: "Finance fundamentals", tasks: ["Read a set of accounts", "Identify assets, debt and equity", "Build an opening balance sheet"], money: "Set up your Upwork profile" },
  { title: "Excel foundations", tasks: ["Use relative and absolute references", "Create a shared assumptions tab", "Test a revenue forecast in Excel"], money: "Build a sample finance dashboard" },
  { title: "The three statements", tasks: ["Read an income statement", "Classify operating and investing cash flows", "Reconcile closing cash"], money: "Apply to 10 dashboard jobs" },
  { title: "Link the statements", tasks: ["Set up the Excel workbook", "Forecast operating profit", "Link the three statements", "Build a cash flow bridge", "Submit a three-statement model"], money: "Deliver your first paid job" },
  { title: "Valuation fundamentals", tasks: ["Bridge enterprise value to equity value", "Choose comparable companies", "Build a trading multiples table"], money: "Pitch startup model jobs" },
  { title: "Discounted cash flow", tasks: ["Forecast free cash flow", "Estimate terminal value", "Test a DCF with two discount rates"], money: "Paid work" },
  { title: "Project finance", tasks: ["Model construction and operations", "Calculate debt service coverage", "Stress-test a 1 MW solar plant"], money: "List the solar template on Gumroad" },
  { title: "Leveraged buyouts", tasks: ["Set up sources and uses", "Estimate the sponsor equity check", "Build an opening LBO balance sheet"], money: "Goal: CFA fee earned (USD 1,140)" },
  { title: "LBO returns", tasks: ["Create a debt schedule", "Calculate equity returns at exit", "Run an exit multiple sensitivity table"], money: "Paid work" },
  { title: "Fund mechanics", tasks: ["Trace capital calls and distributions", "Model management fees", "Build a simple distribution waterfall"], money: "Paid work" },
  { title: "Deal analysis", tasks: ["Describe the investment thesis", "Rank downside risks", "Reconcile base and downside returns"], money: "Paid work" },
  { title: "Investment memo", tasks: ["Summarize the business and valuation", "Defend your recommendation", "Submit the deal memo and model"], money: "Register for CFA Level 1" },
];

export const XP_FOR: Record<QuestType, number> = { learn: 20, practice: 40, earn: 120 };

export function questType(i: number, count: number): QuestType {
  if (i === 0) return "learn";
  if (i === count - 1) return "earn";
  return "practice";
}

export function seedQuests(): Quest[] {
  return WEEKS.flatMap((w, wi) =>
    w.tasks.map((title, i) => {
      const type = questType(i, w.tasks.length);
      return {
        id: `w${String(wi + 1).padStart(2, "0")}-${i + 1}`,
        week: wi + 1, type, title, xp: XP_FOR[type],
        status: "open" as const, doneAt: "", proof: "",
      };
    }),
  );
}

export const SEED_CARDS: Omit<Card, "next" | "interval" | "reviews">[] = [
  { id: "c01", topic: "Cash flow", q: "Accounts receivable rises by $20. What happens to operating cash flow, all else equal?", a: "It falls by $20.", why: "Customers owe you more. That $20 of revenue is not collected yet, so you subtract it when you go from net income to cash." },
  { id: "c02", topic: "Three statements", q: "Where does net income go after you work it out on the income statement?", a: "To cash flow and retained earnings.", why: "It starts the cash flow statement and adds to retained earnings on the balance sheet, before dividends." },
  { id: "c03", topic: "Non-cash expenses", q: "Why do you add depreciation back to net income in the cash flow statement?", a: "Depreciation uses no cash this period.", why: "It reduced profit, but the cash went out when the asset was bought." },
  { id: "c04", topic: "Working capital", q: "Inventory falls by $12 while payables rise by $8. What is the total effect on operating cash flow?", a: "Operating cash flow rises by $20.", why: "Less inventory frees $12, and more unpaid bills keeps another $8." },
  { id: "c05", topic: "Balance sheet", q: "A company buys $50 of equipment with cash. What happens to total assets?", a: "Total assets stay the same.", why: "Cash falls by $50 and equipment rises by $50. One asset replaces another." },
  { id: "c06", topic: "Bonds", q: "Interest rates go up. What happens to the price of a bond you already hold?", a: "The price falls.", why: "Your bond pays fixed amounts. New bonds now pay more, so buyers only take yours at a lower price." },
  { id: "c07", topic: "Valuation", q: "What do you add to equity value to get enterprise value?", a: "Net debt (debt minus cash), plus other claims such as preferred stock.", why: "Enterprise value is the value of the whole business to everyone who funds it, not only to shareholders." },
  { id: "c08", topic: "LBO returns", q: "What does MOIC measure?", a: "Cash returned divided by cash invested.", why: "A MOIC of 2.5x means every $1 became $2.50. It ignores time, so funds also look at IRR." },
];
