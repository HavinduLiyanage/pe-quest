"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { WEEKS } from "@/lib/curriculum";
import {
  addDays, currentWeek, dueCards, greeting, isOfficeDay, level, longDate, streak, totalXp,
  weekOf, weekQuests, weekStart, weeklyGoal,
} from "@/lib/engine";
import type { Act, Card, Data, Quest as QuestT } from "@/lib/types";
import { Empty, Gear, Heading, Icon, Logo, Meter, Patch, Portrait, Tick } from "./art";

type Route = "today" | "review" | "map" | "proof" | "week" | "connections";
const NAV: [Route, string, string, string][] = [
  ["today", "sun", "Today", "Today"],
  ["review", "cards", "Daily review", "Review"],
  ["map", "map", "Quest map", "Map"],
  ["proof", "proof", "Submit proof", "Proof"],
  ["week", "calendar", "Weekly check-in", "Check-in"],
];
const ROUTES: Route[] = ["today", "review", "map", "proof", "week", "connections"];
const pad = (n: number) => String(n).padStart(2, "0");

type Server = { data: Data; today: string; sheet: boolean };

export default function Quest() {
  const [srv, setSrv] = useState<Server | null>(null);
  const [locked, setLocked] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [route, setRoute] = useState<Route>("today");
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<null | { kind: "task"; quest: QuestT } | { kind: "profile" } | { kind: "stats" }>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/data", { cache: "no-store" });
    if (res.status === 401) { setLocked(true); return; }
    const out = await res.json();
    if (!out.ok) { setLoadError(out.error || "Could not load your data."); return; }
    setLocked(false); setLoadError("");
    setSrv({ data: out.data, today: out.today, sheet: out.sheet });
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1) as Route;
      setRoute(ROUTES.includes(h) ? h : "today");
      setModal(null);
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const notify = (text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2700);
  };

  /** Send an action. Returns an error text, or "" when it worked. */
  const act = async (a: Act): Promise<string> => {
    const res = await fetch("/api/act", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(a) });
    const out = await res.json().catch(() => ({ ok: false, error: "No answer from the server." }));
    if (!out.ok) return out.error || "Something went wrong.";
    setSrv((s) => (s ? { ...s, data: out.data } : s));
    if (out.message) notify(out.message);
    return "";
  };

  if (locked) return <PinScreen onDone={load} />;
  if (loadError) return <main className="wrap narrow" style={{ paddingTop: 60 }}><Heading kicker="Connection" title="Could not load." desc={loadError} /><button className="cta" onClick={load}>Try again</button></main>;
  if (!srv) return <main className="wrap" style={{ paddingTop: 60 }}><p>Loading your quest…</p></main>;

  const ctx: Ctx = { ...srv, act, notify, open: setModal, reload: load };
  const pages: Record<Route, () => React.ReactNode> = {
    today: () => <Today {...ctx} />,
    review: () => <Review {...ctx} />,
    map: () => <QuestMap {...ctx} />,
    proof: () => <Proof {...ctx} />,
    week: () => <Week {...ctx} />,
    connections: () => <Connections {...ctx} />,
  };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <div className="wrap top">
          <a className="brand" aria-label="PE Quest home" href="#today"><Logo />PE Quest</a>
          <nav aria-label="Main navigation">
            {NAV.map(([url, g, label, short]) => (
              <a key={url} href={`#${url}`} aria-current={route === url ? "page" : undefined}>
                <Icon name={g} /><span className="long">{label}</span><span className="short">{short}</span>
              </a>
            ))}
          </nav>
          <div className="tools">
            <a className="mock" href="#connections"><i style={srv.sheet ? { background: "#287760" } : undefined} />{srv.sheet ? "Sheet connected" : "Demo data"}</a>
            <button className="avatar" onClick={() => setModal({ kind: "profile" })} aria-label="Your progress and badges"><Portrait /></button>
          </div>
        </div>
      </header>
      <main className="wrap" id="main" tabIndex={-1} ref={mainRef}>{pages[route]()}</main>
      <footer className="wrap">
        <span>PE Quest &nbsp; / &nbsp; {srv.sheet ? "Live from your Google Sheet" : "Demo mode"}</span>
        <a href="#connections" style={{ textDecoration: "underline", textUnderlineOffset: 3, minHeight: 44, display: "flex", alignItems: "center" }}>Drive and Duet connections</a>
      </footer>
      <Modal ctx={ctx} modal={modal} close={() => setModal(null)} />
      <div className={`toast ${toast ? "visible" : ""}`} role="status">{toast}</div>
    </>
  );
}

type Ctx = Server & {
  act: (a: Act) => Promise<string>;
  notify: (t: string) => void;
  open: (m: { kind: "task"; quest: QuestT } | { kind: "profile" } | { kind: "stats" } | null) => void;
  reload: () => Promise<void>;
};

/* ---------------- Today ---------------- */

function useStats(c: Ctx) {
  return useMemo(() => {
    const { data, today } = c;
    const cw = currentWeek(data.quests, today);
    const xp = totalXp(data);
    return {
      cw, xp, lvl: level(xp), st: streak(data.activity, today),
      goal: weeklyGoal(data.quests, cw), due: dueCards(data.cards, today).length,
    };
  }, [c]);
}

function Today(c: Ctx) {
  const { data, today } = c;
  const s = useStats(c);
  const list = weekQuests(data.quests, s.cw);
  const open = list.filter((q) => q.status !== "done");
  const shown = [...list.filter((q) => q.status === "done" && q.doneAt === today), ...open].slice(0, 3);
  const tasks = shown.length ? shown : list.slice(-3);
  const feed = [...data.activity].filter((a) => a.date === today).reverse().slice(0, 4);
  const recent = feed.length ? feed : [...data.activity].slice(-3).reverse();
  const first = data.xp.length === 0;

  return (
    <>
      <section className="hero" aria-labelledby="hello">
        <img src="/summit.jpg" alt="" className="range" />
        <div className="intro">
          <div className="eyebrow"><Icon name="date" size={16} /> {longDate(today)} · {isOfficeDay(today) ? "Office day" : "Home day"}</div>
          <h1 id="hello">{greeting()}, Havindu<span>.</span></h1>
          <p>{s.due ? <>You have <b>{s.due} {s.due === 1 ? "card" : "cards"} due</b> for review.</> : "You are all caught up on today's reviews."}{first ? " Your 12-week quest starts here." : ""}</p>
          <a href="#review" className="cta">{s.due ? "Start daily review" : "View review summary"} <Icon name="arrow" /></a>
        </div>
      </section>
      <div className="dashboard">
        <section>
          <div className="section-title"><h2>Today&apos;s plan</h2><a href="#map">Week {s.cw} of 12 <Icon name="arrow" size={17} /></a></div>
          <div className="sheet tasklist">
            {tasks.map((q) => <TaskRow key={q.id} q={q} c={c} />)}
          </div>
          <div className="callout"><b>Duet is watching your folder.</b><p>Save your work in Drive › PE Quest. If nothing moves for a block, Duet nudges you. You never need to report.</p></div>
        </section>
        <section>
          <div className="section-title"><h2>Your progress</h2><button aria-label="How progress works" onClick={() => c.open({ kind: "stats" })}><Icon name="info" size={19} /></button></div>
          <div className="sheet stats">
            <a className="stat" href="#week">
              <Gear id="fire" />
              <span><b>{s.st.days}-day streak</b><small>{s.st.frozen.length ? `${s.st.frozen.length} ${s.st.frozen.length === 1 ? "day" : "days"} protected` : "No freezes used"}</small></span>
              <span className="freeze"><Icon name="frost" size={16} /> {s.st.freezesLeft} {s.st.freezesLeft === 1 ? "freeze" : "freezes"}</span>
            </a>
            <a className="stat" href="#week">
              <Gear id="goal" />
              <span><span className="spread"><b>Weekly goal</b><small><strong>{s.goal.done}</strong> / {s.goal.total} tasks</small></span><Meter n={s.goal.done} total={s.goal.total} label="Weekly tasks" parts /></span>
            </a>
            <button className="stat" onClick={() => c.open({ kind: "profile" })}>
              <Gear id="level" />
              <span><span className="spread"><b>Level {s.lvl.n} <span className="dot">·</span> {s.lvl.title}</b><small><strong>{s.lvl.into}</strong> / {s.lvl.need} XP</small></span><Meter n={s.lvl.into} total={s.lvl.need} label="Level XP" /></span>
            </button>
          </div>
          <div className="section-title" style={{ marginTop: 22 }}><h2>What Claude saw</h2></div>
          <div className="sheet block feed" style={{ paddingTop: 8, paddingBottom: 8 }}>
            {recent.length ? recent.map((a, i) => (
              <div className="line" key={i} style={i === 0 ? { borderTop: 0 } : undefined}><time>{a.date === today ? a.time : a.date.slice(5)}</time><span>{a.detail}</span></div>
            )) : <p style={{ padding: "12px 0" }}>Nothing yet today. Your first review or task shows up here.</p>}
          </div>
        </section>
      </div>
    </>
  );
}

function TaskRow({ q, c }: { q: QuestT; c: Ctx }) {
  const done = q.status === "done";
  const label = { learn: "Learn", practice: "Practice", earn: "Earn" }[q.type];
  const onClick = () => (q.type === "earn" ? (location.hash = "proof") : c.open({ kind: "task", quest: q }));
  return (
    <button className={`task ${q.type}`} onClick={onClick}>
      <Gear id={q.type} />
      <span className="copy">
        <span className="eyebrow">{label} · Week {q.week}</span>
        <strong>{q.title}</strong>
        <span className={`evidence ${done ? "" : "wait"}`}>{done ? `Seen · ${q.proof}` : q.type === "earn" ? "Save it in Drive › PE Quest › 01 Models" : "Waiting · no proof yet"}</span>
      </span>
      {done ? <Tick /> : <span className="xp">+{q.xp} XP</span>}
      <Icon name="right" size={18} />
    </button>
  );
}

/* ---------------- Daily review ---------------- */

function Review(c: Ctx) {
  // Take the due cards once, so the queue does not change while you work.
  const [queue] = useState<Card[]>(() => dueCards(c.data.cards, c.today).slice(0, 10));
  const [results, setResults] = useState<boolean[]>([]);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const i = results.length;

  if (!queue.length || i >= queue.length) {
    const right = results.filter(Boolean).length;
    return (
      <div className="narrow">
        <Heading kicker={queue.length ? `Daily review · ${queue.length} of ${queue.length}` : "Daily review"} title={queue.length ? "Review complete." : "Nothing due."} />
        <div className="sheet block success">
          <Gear id="learn" />
          <h2>{queue.length ? `${right} recalled out of ${queue.length}` : "All caught up"}</h2>
          <p>Your next reviews are set from your ratings. Reviews keep your streak, but they earn no XP.</p>
          {queue.map((card, j) => <div className="line" key={card.id}><b>{card.topic}</b><span>{results[j] ? "Later" : results[j] === false ? "Tomorrow" : "Not reviewed"}</span></div>)}
          <a href="#today" className="cta">Back to today <Icon name="arrow" /></a>
        </div>
      </div>
    );
  }
  const card = queue[i];
  const rate = async (gotIt: boolean) => {
    if (busy) return;
    setBusy(true);
    const err = await c.act({ action: "rate", cardId: card.id, gotIt });
    setBusy(false);
    if (err) { c.notify(err); return; }
    setResults((r) => [...r, gotIt]); setShown(false); window.scrollTo(0, 0);
  };
  return (
    <div className="narrow">
      <Heading kicker="Spaced retrieval" title="Daily review" />
      <div className="spread meta"><b>Card {i + 1} of {queue.length}</b><span>{i} reviewed</span></div>
      <Meter n={i} total={queue.length} label="Cards reviewed" parts />
      <section className="sheet study block">
        <div className="eyebrow"><Icon name="cards" /> {card.topic}</div>
        <h2>{card.q}</h2>
        {shown ? (
          <>
            <div className="answer"><b>{card.a}</b><p>{card.why}</p></div>
            <p>How did you do?</p>
            <div className="choices">
              <button className="secondary" disabled={busy} onClick={() => rate(false)}>Try again <small>Tomorrow</small></button>
              <button className="cta" disabled={busy} onClick={() => rate(true)}>Got it <small>In {Math.max(3, card.interval)} days</small></button>
            </div>
          </>
        ) : (
          <><p>Recall the answer before you turn the card.</p><button className="cta" style={{ marginTop: 22 }} onClick={() => setShown(true)}>Show answer <Icon name="down" /></button></>
        )}
      </section>
      <div className="hint" style={{ textAlign: "center" }}>Your rating sets the next review date. Practice and project checks earn XP.</div>
    </div>
  );
}

/* ---------------- Quest map ---------------- */

function QuestMap(c: Ctx) {
  const cw = currentWeek(c.data.quests, c.today);
  const [sel, setSel] = useState(cw - 1);
  const detail = useRef<HTMLElement>(null);
  const items = weekQuests(c.data.quests, sel + 1);
  const pick = (i: number) => {
    setSel(i);
    if (matchMedia("(max-width: 799px)").matches) detail.current?.scrollIntoView({ block: "start" });
  };
  return (
    <>
      <Heading kicker="12-week learning plan" title="Quest map" desc="Select a week to see its tasks and project." />
      <div className="trail-layout">
        <div className="sheet trail">
          {WEEKS.map((w, i) => {
            const past = weekQuests(c.data.quests, i + 1).every((q) => q.status === "done") && i + 1 < cw;
            const here = i + 1 === cw;
            return (
              <button key={i} aria-pressed={sel === i} className={`step ${here ? "here" : ""} ${past ? "past" : ""}`} onClick={() => pick(i)}>
                <span className="node">{past ? <Icon name="check" size={15} /> : pad(i + 1)}</span>
                <span>{w.title}</span>
                {here ? <small>Current</small> : null}
                <Icon name="right" size={15} />
              </button>
            );
          })}
        </div>
        <section id="weekdetail" className="sheet" ref={detail} tabIndex={-1}>
          <div className="vista"><img src="/summit.jpg" alt="" /></div>
          <div className="block">
            <div className="eyebrow">Week {sel + 1} of 12 &nbsp; / &nbsp; {weekStart(sel + 1).slice(5)} &nbsp; / &nbsp; {sel + 1 < cw ? "Complete" : sel + 1 === cw ? "Current" : "Preview"}</div>
            <h2>{WEEKS[sel].title}</h2>
            {items.map((q) => <div className="line" key={q.id}>{q.status === "done" ? <Tick /> : <Empty />}<span>{q.title}</span><span className="xp" style={{ marginLeft: "auto" }}>+{q.xp} XP</span></div>)}
            <div className="line"><span className="pill warn">Money task</span><span>{WEEKS[sel].money}</span></div>
            {sel + 1 === cw ? <a href="#proof" className="cta">Submit proof <Icon name="arrow" /></a> : <button className="secondary" onClick={() => pick(cw - 1)}>Back to week {cw}</button>}
          </div>
        </section>
      </div>
    </>
  );
}

/* ---------------- Submit proof ---------------- */

const CHECKS = ["Assets equal liabilities plus equity.", "Closing cash matches the balance sheet.", "Net income flows into retained earnings."];

function Proof(c: Ctx) {
  const cw = currentWeek(c.data.quests, c.today);
  const q = weekQuests(c.data.quests, cw).find((x) => x.type === "earn");
  const [method, setMethod] = useState<"drive" | "file" | "link">("drive");
  const [file, setFile] = useState("");
  const [checks, setChecks] = useState([false, false, false]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const proofs = [...c.data.proofs].reverse();
  const log = (
    <section className="sheet block" style={{ marginTop: 32 }}>
      <div className="spread"><h2>Your proofs</h2><span className="pill">{proofs.length} in total</span></div>
      {proofs.length ? (
        <div className="scroll"><table className="table"><thead><tr><th style={{ width: "auto" }}>Date</th><th>Week</th><th>File</th><th>Result</th></tr></thead>
          <tbody>{proofs.map((p, i) => <tr key={i}><td style={{ width: "auto" }}>{p.date}</td><td>{p.week}</td><td>{p.file}</td><td><span className={`pill ${p.result === "passed" ? "ok" : "warn"}`}>{p.result}</span></td></tr>)}</tbody></table></div>
      ) : <p>No proofs yet. Your first model goes here.</p>}
      <p className="hint">Claude&apos;s full audit of each workbook (links, typed-in numbers, missing schedules) comes in version 2.</p>
    </section>
  );

  if (!q) return <><Heading kicker="Submit proof" title="Nothing to submit." desc="This week has no project." />{log}</>;
  if (q.status === "done") {
    return (
      <>
        <div className="narrow">
          <Heading kicker={`Week ${q.week} · Proof received`} title="Proof accepted." />
          <div className="sheet block success">
            <div className="badge"><Patch /></div>
            <div className="eyebrow">Surprise badge unlocked</div>
            <h2>Statement Summit</h2>
            <p>All three checks passed. You earned <b>{q.xp} XP</b> for this project.</p>
            <div className="line"><Icon name="proof" /><b>{q.proof}</b><Tick /></div>
            <a href="#today" className="cta">See my progress <Icon name="arrow" /></a>
          </div>
        </div>
        {log}
      </>
    );
  }
  const submit = async () => {
    setError("");
    const name = file.trim();
    if (method === "link" && !/^https?:\/\/\S+$/i.test(name)) { setError("Enter a full http or https link."); return; }
    setBusy(true);
    const err = await c.act({ action: "proof", questId: q.id, file: name, checks });
    setBusy(false);
    if (err) setError(err); else window.scrollTo(0, 0);
  };
  return (
    <>
      <Heading kicker={`Week ${q.week} · Excel project`} title="Submit proof" desc="Show how the three statements connect in your model." />
      <div className="split">
        <section className="sheet block">
          <div className="spread"><h2>{q.title}</h2><Gear id="practice" /></div>
          <div className="tabs" role="group" aria-label="Choose proof type">
            {(["drive", "file", "link"] as const).map((m, i) => (
              <button key={m} aria-pressed={method === m} onClick={() => { setMethod(m); setFile(""); setError(""); }}>{["From Drive", "File", "Link"][i]}</button>
            ))}
          </div>
          {method === "drive" && (
            <label className="field">File name in Drive › PE Quest › 01 Models
              <input type="text" style={{ fontFamily: "var(--mono)" }} value={file} placeholder={`W${pad(q.week)} three-statement model v1.xlsx`} onChange={(e) => setFile(e.target.value)} />
            </label>
          )}
          {method === "file" && (
            <label className="drop file"><Icon name="upload" size={30} /><b>{file || "Choose an Excel workbook"}</b><small>.xlsx or .xlsm · only the name is saved. Keep the file in Drive.</small>
              <input aria-label="Choose a model file" type="file" accept=".xlsx,.xlsm" onChange={(e) => { const n = e.target.files?.[0]?.name || ""; setFile(/\.xls[xm]$/i.test(n) ? n : ""); }} />
            </label>
          )}
          {method === "link" && (
            <label className="field">Workbook link<input type="url" placeholder="https://docs.google.com/…" value={file} onChange={(e) => setFile(e.target.value)} /></label>
          )}
          <p className="hint">Start the file name with the week, for example W{pad(q.week)}. Then Claude and Duet can match it to this task.</p>
        </section>
        <section className="sheet block">
          <div className="spread"><h2>Model checks</h2><span className="xp">+{q.xp} XP</span></div>
          <p>Confirm each check before submitting.</p>
          {CHECKS.map((label, i) => (
            <label className="line" key={i}><input type="checkbox" checked={checks[i]} onChange={() => { const n = [...checks]; n[i] = !n[i]; setChecks(n); setError(""); }} />{label}</label>
          ))}
          <div className="error" role="alert">{error}</div>
          <button className="cta" disabled={busy} onClick={submit}>{busy ? "Saving…" : "Submit proof"} <Icon name="arrow" /></button>
        </section>
      </div>
      {log}
    </>
  );
}

/* ---------------- Weekly check-in ---------------- */

function Week(c: Ctx) {
  const { data, today } = c;
  const cw = currentWeek(data.quests, today);
  const start = weekStart(Math.min(weekOf(today), 12));
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const st = streak(data.activity, today);
  const studied = new Set(data.activity.map((a) => a.date));
  const inWeek = data.activity.filter((a) => a.date >= start && a.date <= days[6]);
  const reviews = inWeek.filter((a) => a.kind === "review");
  const right = reviews.filter((a) => a.detail.endsWith("got it")).length;
  const list = weekQuests(data.quests, cw);
  const done = list.filter((q) => q.status === "done");
  const open = list.filter((q) => q.status !== "done");
  const next = weekQuests(data.quests, Math.min(12, cw + 1));
  const options = [...open.map((q) => `Finish: ${q.title}`), ...next.map((q) => q.title)].slice(0, 5);
  const saved = data.checkins.find((x) => Number(x.week) === cw);
  const [plan, setPlan] = useState<boolean[]>(() => options.map((o, i) => (saved ? saved.plan.split(" | ").includes(o) : i < 3)));
  const [duet, setDuet] = useState(saved ? saved.duet : true);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(Boolean(saved));
  const weak = [...new Set(inWeek.filter((a) => a.kind === "review" && a.detail.endsWith("try again")).map((a) => a.detail.split(":")[0]))];

  const save = async () => {
    setError("");
    const err = await c.act({ action: "checkin", week: cw, plan: options.filter((_, i) => plan[i]), duet });
    if (err) setError(err); else setIsSaved(true);
  };
  return (
    <>
      <Heading kicker={`Week ${cw} · ${start.slice(5)} to ${days[6].slice(5)}`} title="Weekly check-in" desc="Filled in from what Claude saw in your Drive folder and the app. You only approve next week." />
      <div className="split">
        <section className="sheet block">
          <h2>This week so far</h2>
          <div className="metrics">
            <div><b>{new Set(inWeek.map((a) => a.date)).size}</b> study days</div>
            <div><b>{reviews.length ? Math.round((100 * right) / reviews.length) : 0}%</b> review rate</div>
          </div>
          <div className="days">
            {days.map((d) => (
              <div key={d}>{st.frozen.includes(d) ? <span className="ice" aria-label="Freeze"><Icon name="frost" size={17} /></span> : studied.has(d) ? <Tick /> : <Empty />}
                {new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}</div>
            ))}
          </div>
          <p className="hint">{reviews.length} card reviews this week.{st.frozen.some((d) => d >= start) ? " A freeze covered a missed day." : ""}</p>
          <dl>
            <dt>Done</dt><dd>{done.length} of {list.length} tasks{done.length ? `: ${done.map((q) => q.title).join(", ")}` : ""}.</dd>
            <dt>Still open</dt><dd>{open.length ? open.map((q) => q.title).join(" · ") : "Nothing. Well done."}</dd>
            <dt>Weak spots</dt><dd>{weak.length ? weak.join(" · ") : "None this week."}</dd>
          </dl>
        </section>
        <section className="sheet block">
          <div className="eyebrow">Week {Math.min(12, cw + 1)} · {WEEKS[Math.min(11, cw)].title}</div>
          <h2>Next week&apos;s plan</h2>
          <p>Choose what to carry forward.</p>
          {options.map((label, i) => (
            <label className="line" key={label}><input type="checkbox" checked={plan[i]} onChange={() => { const n = [...plan]; n[i] = !n[i]; setPlan(n); setIsSaved(false); setError(""); }} />{label}</label>
          ))}
          <label className="duet"><Icon name="duet" size={25} /><span><b>Duet nudges</b><small>Let Claude Duet message you when a block has no proof by its end time.</small></span>
            <input type="checkbox" role="switch" aria-label="Duet nudges" checked={duet} onChange={() => { setDuet(!duet); setIsSaved(false); }} /></label>
          <div className="error" role="alert">{error}</div>
          <button className="cta" onClick={save}>{isSaved ? "Plan saved" : "Save plan"} <Icon name={isSaved ? "check" : "arrow"} /></button>
        </section>
      </div>
    </>
  );
}

/* ---------------- Connections ---------------- */

function Connections(c: Ctx) {
  const [busy, setBusy] = useState(false);
  const folders: [string, string, string][] = [
    ["sheet", "pe-quest-data", "Google Sheet · the app's data"],
    ["folder", "01 Models", "Excel models"],
    ["folder", "02 Memos", "Deal memos"],
    ["folder", "03 Notes", "Reports and journal"],
    ["folder", "04 Proof", "Screenshots and links"],
    ["folder", "05 Prep packs", "Claude's weekly packs"],
  ];
  const reset = async () => {
    setBusy(true);
    await fetch("/api/reset", { method: "POST" });
    await c.reload();
    setBusy(false);
    c.notify("Demo reset");
  };
  return (
    <>
      <Heading kicker="Settings" title="Connections" desc="No database server. Your work and your data live in one Google Drive folder that Claude and Duet can read." />
      <div className="split">
        <section className="sheet block folder">
          <div className="spread"><h2>Drive › PE Quest</h2><span className={`pill ${c.sheet ? "ok" : "warn"}`}>{c.sheet ? "Connected" : "Not connected"}</span></div>
          {folders.map(([i, n, d]) => <div className="line" key={n}><Icon name={i} /><b>{n}</b><span style={{ marginLeft: "auto", fontFamily: "inherit", color: "var(--muted)" }}>{d}</span></div>)}
          <div className="callout"><b>Name files with the week first</b><p>For example &quot;W04 three-statement model v2.xlsx&quot;. Then Claude can match each file to its block.</p></div>
        </section>
        <section className="sheet block">
          <h2>Status</h2>
          <div className="line" style={{ alignItems: "flex-start" }}><span style={{ flex: 1 }}><b>Google Sheet</b><small style={{ display: "block" }}>{c.sheet ? "Live. Every action writes a row." : "Demo data. Add SHEET_URL and SHEET_KEY in Vercel to go live."}</small></span><span className={`pill ${c.sheet ? "ok" : "warn"}`}>{c.sheet ? "Live" : "Demo"}</span></div>
          <div className="line" style={{ alignItems: "flex-start" }}><span style={{ flex: 1 }}><b>Claude Duet</b><small style={{ display: "block" }}>Reads the sheet and the folder. Set it up in Duet itself.</small></span><span className="pill warn">Set up</span></div>
          <div className="line" style={{ alignItems: "flex-start" }}><span style={{ flex: 1 }}><b>Claude audit and tutor</b><small style={{ display: "block" }}>Model checks, new cards, next week&apos;s plan.</small></span><span className="pill">Version 2</span></div>
          <div className="line"><span>Today in the app</span><b style={{ marginLeft: "auto" }}>{c.today}</b></div>
          {!c.sheet && <button className="secondary" disabled={busy} onClick={reset}>Reset demo data</button>}
        </section>
      </div>
    </>
  );
}

/* ---------------- Dialogs ---------------- */

function Modal({ ctx, modal, close }: { ctx: Ctx; modal: null | { kind: "task"; quest: QuestT } | { kind: "profile" } | { kind: "stats" }; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (modal && !d.open) d.showModal();
    if (!modal && d.open) d.close();
  }, [modal]);
  return (
    <dialog ref={ref} id="panel" aria-labelledby="panelTitle" onClose={close}
      onClick={(e) => { if (e.target === ref.current) { const r = ref.current.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); } }}>
      {modal && <button className="close" onClick={close} aria-label="Close"><Icon name="close" /></button>}
      {modal?.kind === "task" && <TaskDialog c={ctx} q={ctx.data.quests.find((x) => x.id === modal.quest.id) || modal.quest} close={close} />}
      {modal?.kind === "profile" && <ProfileDialog c={ctx} />}
      {modal?.kind === "stats" && (
        <>
          <h2 id="panelTitle">How progress works</h2>
          <p><b>Streaks</b> count days you study. A freeze covers a missed day. You get two each week.</p>
          <p><b>Weekly goal</b> counts the tasks of your current week.</p>
          <p><b>XP</b> comes only from proof: a file, a link or a short note for each task, and checked project models. Opening the app or time on a screen earns nothing.</p>
          <a href="#week" className="cta" onClick={close}>Weekly check-in <Icon name="arrow" /></a>
        </>
      )}
    </dialog>
  );
}

function TaskDialog({ c, q, close }: { c: Ctx; q: QuestT; close: () => void }) {
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const label = { learn: "Learn", practice: "Practice", earn: "Earn" }[q.type];
  const done = q.status === "done";
  const save = async () => {
    setBusy(true);
    const err = await c.act({ action: "complete", questId: q.id, proof });
    setBusy(false);
    if (err) setError(err); else close();
  };
  return (
    <>
      <h2 id="panelTitle">{q.title}</h2>
      <div className="eyebrow">{label} · Week {q.week} · {done ? `${q.xp} XP earned` : `+${q.xp} XP`}</div>
      {done ? (
        <><p>Done on {q.doneAt}.</p><div className="answer">Proof: {q.proof}</div><button className="secondary" onClick={close}>Close</button></>
      ) : (
        <>
          <p>{q.type === "learn" ? "Study this topic. Then write one line on what you learned, or link your notes." : "Do the exercise in Excel. Save it in Drive › PE Quest, then give the file name or a link."}</p>
          <label className="field">Your proof<input type="text" placeholder={q.type === "learn" ? "One line, or a link to your notes" : `W${pad(q.week)} ${q.title.toLowerCase()}.xlsx`} value={proof} onChange={(e) => { setProof(e.target.value); setError(""); }} /></label>
          <div className="error" role="alert">{error}</div>
          <button className="cta" disabled={busy} onClick={save}>{busy ? "Saving…" : "Mark as done"} <Icon name="arrow" /></button>
        </>
      )}
    </>
  );
}

function ProfileDialog({ c }: { c: Ctx }) {
  const xp = totalXp(c.data);
  const l = level(xp);
  const last = [...c.data.xp].reverse().slice(0, 5);
  return (
    <>
      <h2 id="panelTitle">Havindu Liyanage</h2>
      <div className="stat"><Gear id="level" /><span><b>Level {l.n} · {l.title}</b><small>{l.into} / {l.need} XP · {xp} XP in total</small><Meter n={l.into} total={l.need} label="Level XP" /></span></div>
      {last.map((e, i) => <div className="line" key={i}>{e.what} <b>{e.xp} XP</b></div>)}
      <p>Earn XP with proof: practice files, links, notes and checked models. Each reward counts once.</p>
    </>
  );
}

/* ---------------- PIN ---------------- */

function PinScreen({ onDone }: { onDone: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const go = async () => {
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
    if (res.ok) onDone(); else setError("Wrong PIN. Try again.");
  };
  return (
    <main className="wrap narrow" style={{ paddingTop: 60 }}>
      <Heading kicker="PE Quest" title="Enter your PIN" />
      <div className="sheet block">
        <label className="field">PIN<input type="password" inputMode="numeric" autoComplete="current-password" value={pin} onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} /></label>
        <div className="error" role="alert">{error}</div>
        <button className="cta" onClick={go}>Open <Icon name="arrow" /></button>
      </div>
    </main>
  );
}
