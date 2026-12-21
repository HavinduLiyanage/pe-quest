import { art, glyphs, logo, patch, portrait, ridge } from "./graphics";

const extra: Record<string, string> = {
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M3 15h18M9 3v18"/>',
};

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: glyphs[name] || extra[name] || "" }} />
  );
}

export function Gear({ id }: { id: string }) {
  return (
    <svg className={`gear ${id}`} viewBox="0 0 72 72" aria-hidden="true" stroke="#183347" strokeLinecap="round"
      strokeLinejoin="round" strokeWidth="2.6" dangerouslySetInnerHTML={{ __html: art[id] || "" }} />
  );
}

function Raw({ html }: { html: string }) {
  return <span style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
export const Logo = () => <Raw html={logo} />;
export const Portrait = () => <Raw html={portrait} />;
export const Ridge = () => <Raw html={ridge} />;
export const Patch = () => <Raw html={patch} />;

export function Tick() {
  return <span className="tick" aria-label="Completed"><Icon name="check" size={17} /></span>;
}
export function Empty() {
  return <span className="empty" />;
}

export function Meter({ n, total, label, parts = false }: { n: number; total: number; label: string; parts?: boolean }) {
  return (
    <div className={`meter ${parts ? "parts" : ""}`} role="progressbar" aria-label={label} aria-valuenow={n} aria-valuemin={0} aria-valuemax={total}>
      {parts
        ? Array.from({ length: total }, (_, i) => <i key={i} className={i < n ? "on" : ""} />)
        : <i style={{ width: `${Math.min(100, (100 * n) / Math.max(1, total))}%` }} />}
    </div>
  );
}

export function Heading({ kicker, title, desc }: { kicker: string; title: string; desc?: string }) {
  return (
    <div className="head">
      <Ridge />
      <div className="eyebrow">{kicker}</div>
      <h1>{title}</h1>
      {desc ? <p>{desc}</p> : null}
    </div>
  );
}
