// Shared icons & small UI primitives
const Icon = {
  dash: <svg className="icon" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4"/><rect x="9" y="8" width="5" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/></svg>,
  list: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M3 4h10M3 8h10M3 12h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  case: <svg className="icon" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="3.5" width="11" height="9" rx="1" stroke="currentColor" strokeWidth="1.4"/><path d="M6 3.5V2.5h4v1" stroke="currentColor" strokeWidth="1.4"/></svg>,
  plus: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>,
  review: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  chart: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M2 13V3M2 13h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M5 10l3-3 2 2 3-4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round"/></svg>,
  cog: <svg className="icon" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/><path d="M8 1.5v2M8 12.5v2M14.5 8h-2M3.5 8h-2M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4M12.6 12.6l-1.4-1.4M4.8 4.8L3.4 3.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  bell: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M4 11V8a4 4 0 018 0v3l1 1.5H3L4 11z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M6.5 13.5a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.4"/></svg>,
  search: <svg viewBox="0 0 16 16" width="14" height="14" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4"/><path d="M10.5 10.5L13.5 13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  filter: <svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M2 4h12l-4.5 5V13l-3 1.5V9L2 4z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>,
  download: <svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M8 2v8m0 0l-3-3m3 3l3-3M3 13h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  chev: <svg viewBox="0 0 10 10" width="10" height="10" fill="none"><path d="M3 1l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  sun: <svg className="icon" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4"/><path d="M8 1.5v1.5M8 13v1.5M14.5 8H13M3 8H1.5M12.5 3.5l-1 1M4.5 11.5l-1 1M12.5 12.5l-1-1M4.5 4.5l-1-1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  moon: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M13 9.5A5 5 0 016.5 3a5 5 0 106.5 6.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>,
  cal: <svg className="icon" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="3.5" width="11" height="10" rx="1" stroke="currentColor" strokeWidth="1.4"/><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
  upload: <svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M8 12V4m0 0L5 7m3-3l3 3M3 13h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  escalate: <svg className="icon" viewBox="0 0 16 16" fill="none"><path d="M8 1.5L14 13H2L8 1.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M8 6v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="8" cy="11" r="0.8" fill="currentColor"/></svg>,
};

function StatusPill({ s }) {
  const meta = STATUSES[s] || { label: s, cls: "status-draft" };
  return <span className={`status-pill ${meta.cls}`}>{meta.label}</span>;
}
function FlagChip({ f, withLabel }) {
  const meta = FLAGS[f] || FLAGS.green;
  return (
    <span className="row" style={{ gap: 6 }}>
      <span className={`flag-dot ${meta.cls}`} />
      {withLabel && <span style={{ fontSize: 12 }}>{meta.label}</span>}
    </span>
  );
}

// SVG sparkline
function Spark({ data, color = "var(--accent)", height = 36 }) {
  const w = 120, h = height, pad = 2;
  const max = Math.max(...data), min = Math.min(...data);
  const span = max - min || 1;
  const pts = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((d - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const area = `M${pad},${h} L ${pts.split(" ").join(" L ")} L ${w - pad},${h} Z`;
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <path d={area} fill={color} opacity="0.12" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Bar chart (simple)
function BarChart({ data, color = "var(--accent)" }) {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120, padding: "8px 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
            <div style={{ width: "100%", height: `${(d.value / max) * 100}%`, background: color, borderRadius: "3px 3px 0 0", minHeight: 2, opacity: 0.85 }} />
          </div>
          <div style={{ fontSize: 10, color: "var(--ink-3)", fontFamily: "var(--mono)" }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

// Donut chart
function Donut({ segments, size = 120 }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg-2)" strokeWidth="14" />
      {segments.map((s, i) => {
        const len = (s.value / total) * c;
        const dash = `${len} ${c - len}`;
        const offset = -acc;
        acc += len;
        return <circle key={i} cx={size/2} cy={size/2} r={r} fill="none" stroke={s.color} strokeWidth="14" strokeDasharray={dash} strokeDashoffset={offset} transform={`rotate(-90 ${size/2} ${size/2})`} />;
      })}
      <text x={size/2} y={size/2 - 2} textAnchor="middle" fontFamily="var(--mono)" fontSize="20" fontWeight="600" fill="var(--ink)">{total}</text>
      <text x={size/2} y={size/2 + 14} textAnchor="middle" fontSize="10" fill="var(--ink-3)">total</text>
    </svg>
  );
}

Object.assign(window, { Icon, StatusPill, FlagChip, Spark, BarChart, Donut });
