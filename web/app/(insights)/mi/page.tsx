"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import type {
  TrendsOut,
  DataQualityIssueOut,
  ParameterOut,
  ResolutionSegment,
} from "@/lib/api/types";

/* ── inline SVG charts ─────────────────────────────────────────────── */

function BarChart({
  data,
  color = "var(--accent)",
}: {
  data: { label: string; value: number }[];
  color?: string;
}) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 6,
        height: 120,
        padding: "8px 4px",
      }}
    >
      {data.map((d, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
          }}
        >
          <div
            style={{
              flex: 1,
              width: "100%",
              display: "flex",
              alignItems: "flex-end",
            }}
          >
            <div
              style={{
                width: "100%",
                height: `${(d.value / max) * 100}%`,
                background: color,
                borderRadius: "3px 3px 0 0",
                minHeight: 2,
                opacity: 0.85,
              }}
            />
          </div>
          <div
            style={{
              fontSize: 10,
              color: "var(--ink-3)",
              fontFamily: "var(--mono)",
            }}
          >
            {d.label}
          </div>
        </div>
      ))}
    </div>
  );
}

function Donut({
  segments,
  size = 120,
}: {
  segments: ResolutionSegment[];
  size?: number;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--bg-2)"
        strokeWidth="14"
      />
      {segments.map((s, i) => {
        const len = (s.value / total) * c;
        const dash = `${len} ${c - len}`;
        const offset = -acc;
        acc += len;
        return (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth="14"
            strokeDasharray={dash}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        );
      })}
      <text
        x={size / 2}
        y={size / 2 - 2}
        textAnchor="middle"
        fontFamily="var(--mono)"
        fontSize="20"
        fontWeight="600"
        fill="var(--ink)"
      >
        {total}
      </text>
      <text
        x={size / 2}
        y={size / 2 + 14}
        textAnchor="middle"
        fontSize="10"
        fill="var(--ink-3)"
      >
        total
      </text>
    </svg>
  );
}

/* ── flag dots ─────────────────────────────────────────────────────── */

const FLAG_COLORS: Record<string, string> = {
  "Approved → Resolved": "var(--ok)",
  "Approved → Active": "var(--warn)",
  "Handover to Recovery": "var(--high)",
  "Default / Loss": "var(--severe)",
};

/* ── Tab 1: Trends ─────────────────────────────────────────────────── */

function TrendsTab({ data }: { data: TrendsOut }) {
  const { kpis, inflows_outflows, by_division, by_industry, resolution } = data;
  const totalExp = kpis.total_exposure;

  return (
    <>
      <div className="kpis">
        <div className="kpi-card">
          <div className="label">Watchlist Coverage</div>
          <div className="value">{formatMoney(totalExp)}</div>
          <div className="meta">total exposure on watch</div>
        </div>
        <div className="kpi-card">
          <div className="label">% of Book on Watch</div>
          <div className="value">
            {kpis.pct_on_watch}%
            <span className="delta up">+{kpis.pct_delta}%</span>
          </div>
          <div className="meta">vs. Q1</div>
        </div>
        <div className="kpi-card">
          <div className="label">New Cases This Qtr</div>
          <div className="value">{kpis.new_cases_qtr}</div>
          <div className="meta">+{kpis.new_cases_delta} vs. prior qtr</div>
        </div>
        <div className="kpi-card">
          <div className="label">Avg Time to Resolve</div>
          <div className="value">{kpis.avg_resolve_days}d</div>
          <div className="meta">trailing 90 days</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 16 }}>
        {/* Bar chart */}
        <div className="card">
          <div className="card-h">Watchlist Inflows / Outflows</div>
          <div className="card-b">
            <BarChart data={inflows_outflows} />
          </div>
        </div>

        {/* Exposure by Division */}
        <div className="card">
          <div className="card-h">Exposure by Division</div>
          <div className="card-b">
            {by_division.map((d) => (
              <div key={d.division} style={{ marginBottom: 10 }}>
                <div
                  className="row"
                  style={{ fontSize: 12, marginBottom: 4 }}
                >
                  <span style={{ flex: 1 }}>{d.division}</span>
                  <span className="mono">{formatMoney(d.exposure)}</span>
                </div>
                <div className="bar">
                  <i
                    style={{
                      width: `${(d.exposure / totalExp) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cases by Industry */}
        <div className="card">
          <div className="card-h">Cases by Industry</div>
          <div className="card-b">
            {by_industry.map((ind) => {
              const totalCases = by_industry.reduce(
                (s, x) => s + x.count,
                0
              );
              return (
                <div
                  key={ind.industry}
                  className="row"
                  style={{
                    fontSize: 12.5,
                    padding: "6px 0",
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <span style={{ flex: 1 }}>{ind.industry}</span>
                  <div className="bar" style={{ width: 120 }}>
                    <i
                      style={{
                        width: `${(ind.count / totalCases) * 100}%`,
                      }}
                    />
                  </div>
                  <span
                    className="mono"
                    style={{ width: 32, textAlign: "right" }}
                  >
                    {ind.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Resolution Distribution */}
        <div className="card">
          <div className="card-h">Resolution Distribution</div>
          <div
            className="card-b row"
            style={{ gap: 24, alignItems: "center" }}
          >
            <Donut segments={resolution} />
            <div
              className="col-stack"
              style={{ gap: 6, flex: 1, fontSize: 12 }}
            >
              {resolution.map((r) => {
                const flagClass =
                  r.color === "var(--ok)"
                    ? "flag-green"
                    : r.color === "var(--warn)"
                    ? "flag-amber"
                    : r.color === "var(--high)"
                    ? "flag-orange"
                    : "flag-red";
                return (
                  <div key={r.label} className="row">
                    <span className={`flag-dot ${flagClass}`} />
                    <span style={{ flex: 1 }}>{r.label}</span>
                    <span className="mono">{r.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Tab 2: Data Quality ───────────────────────────────────────────── */

function DataQualityTab({
  issues,
  onResolve,
}: {
  issues: DataQualityIssueOut[];
  onResolve: (id: string) => void;
}) {
  return (
    <div className="card">
      <div className="card-h">
        Data Quality Issues
        <span className="h-sub">{issues.length} unresolved</span>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Entity</th>
            <th>Issue</th>
            <th>Severity</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((d) => (
            <tr key={d.id}>
              <td className="mono">{d.id}</td>
              <td>{d.entity}</td>
              <td>{d.issue}</td>
              <td>
                <span
                  className={`chip tone-${
                    d.severity === "high"
                      ? "severe"
                      : d.severity === "medium"
                      ? "warn"
                      : "ok"
                  }`}
                >
                  {d.severity}
                </span>
              </td>
              <td>
                <button
                  className="btn btn-ghost"
                  onClick={() => onResolve(d.id)}
                >
                  Resolve
                </button>
              </td>
            </tr>
          ))}
          {issues.length === 0 && (
            <tr>
              <td colSpan={5} style={{ textAlign: "center", padding: 24, color: "var(--ink-3)" }}>
                No unresolved data quality issues.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ── Tab 3: Parameters ─────────────────────────────────────────────── */

function ParametersTab({ params }: { params: ParameterOut[] }) {
  const qc = useQueryClient();
  const globals = params.filter((p) => p.scope === "global");
  const divisions = [
    ...new Set(
      params.filter((p) => p.scope !== "global").map((p) => p.scope)
    ),
  ];

  const [editing, setEditing] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const labelMap: Record<string, string> = {
    exposure_threshold: "Watchlist exposure threshold",
    dpd_trigger: "DPD trigger (auto-flag)",
    review_sla: "Review SLA (approver)",
    review_frequency: "Default review frequency",
  };

  async function handleSave(scope: string, key: string, value: string) {
    setSaving(true);
    try {
      await api.parameters.update(scope, key, value);
      qc.invalidateQueries({ queryKey: ["parameters"] });
    } finally {
      setSaving(false);
      setEditing((prev) => {
        const next = { ...prev };
        delete next[`${scope}:${key}`];
        return next;
      });
    }
  }

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-h">Global Parameters</div>
        <div className="card-b col-stack">
          {globals.map((p) => {
            const editKey = `${p.scope}:${p.key}`;
            const isEditing = editKey in editing;
            if (p.key === "review_frequency") {
              return (
                <label key={p.key} className="f">
                  {labelMap[p.key] || p.key}
                  <select
                    className="select"
                    defaultValue={p.value}
                    onChange={(e) =>
                      handleSave(p.scope, p.key, e.target.value)
                    }
                  >
                    <option>Weekly</option>
                    <option>Monthly</option>
                    <option>Quarterly</option>
                  </select>
                </label>
              );
            }
            return (
              <label key={p.key} className="f">
                {labelMap[p.key] || p.key}
                <input
                  className="input mono"
                  defaultValue={p.value}
                  onBlur={(e) => {
                    if (e.target.value !== p.value) {
                      handleSave(p.scope, p.key, e.target.value);
                    }
                  }}
                />
              </label>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-h">Local Parameters (per division)</div>
        <div className="card-b">
          {divisions.map((div) => {
            const divParams = params.filter((p) => p.scope === div);
            return (
              <div
                key={div}
                style={{
                  padding: "10px 0",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6 }}>
                  {div}
                </div>
                <div className="row" style={{ gap: 10, fontSize: 12 }}>
                  {divParams.map((p) => (
                    <span key={p.key} className="chip">
                      {p.key.charAt(0).toUpperCase() + p.key.slice(1)}: {p.value}
                    </span>
                  ))}
                  <button
                    className="btn btn-ghost right"
                    style={{ fontSize: 11 }}
                  >
                    Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── Toast ──────────────────────────────────────────────────────────── */

function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useState(() => {
    const t = setTimeout(onDone, 4500);
    return () => clearTimeout(t);
  });
  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        background: "var(--nav-bg)",
        color: "#fff",
        padding: "12px 20px",
        borderRadius: 8,
        fontSize: 13,
        zIndex: 9999,
        boxShadow: "0 4px 16px rgba(0,0,0,.25)",
      }}
    >
      {msg}
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────────────────── */

type TabId = "trends" | "dq" | "params";
const TABS: { id: TabId; l: string }[] = [
  { id: "trends", l: "Trend & Development" },
  { id: "dq", l: "Data Quality" },
  { id: "params", l: "Parameters" },
];

export default function MIReportingPage() {
  const [tab, setTab] = useState<TabId>("trends");
  const [toast, setToast] = useState("");
  const qc = useQueryClient();

  const trendsQ = useQuery({
    queryKey: ["reporting", "trends"],
    queryFn: () => api.reporting.trends(),
    enabled: tab === "trends",
  });

  const dqQ = useQuery({
    queryKey: ["reporting", "data-quality"],
    queryFn: () => api.reporting.dataQuality(),
    enabled: tab === "dq",
  });

  const paramsQ = useQuery({
    queryKey: ["parameters"],
    queryFn: () => api.parameters.list(),
    enabled: tab === "params",
  });

  async function handleResolve(id: string) {
    await api.reporting.resolveIssue(id);
    qc.invalidateQueries({ queryKey: ["reporting", "data-quality"] });
    setToast("Issue resolved.");
  }

  return (
    <div>
      <div className="page-h">
        <div>
          <h1 className="page-h-title">
            Management Information &amp; Reporting
          </h1>
          <div className="page-h-sub">
            Configurable global and local parameters &middot; Trends &middot;
            Data Quality
          </div>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 16 }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab ${tab === t.id ? "is-on" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "trends" &&
        (trendsQ.isLoading ? (
          <p className="muted">Loading trends…</p>
        ) : trendsQ.data ? (
          <TrendsTab data={trendsQ.data} />
        ) : null)}

      {tab === "dq" &&
        (dqQ.isLoading ? (
          <p className="muted">Loading data quality…</p>
        ) : dqQ.data ? (
          <DataQualityTab issues={dqQ.data} onResolve={handleResolve} />
        ) : null)}

      {tab === "params" &&
        (paramsQ.isLoading ? (
          <p className="muted">Loading parameters…</p>
        ) : paramsQ.data ? (
          <ParametersTab params={paramsQ.data} />
        ) : null)}

      {toast && <Toast msg={toast} onDone={() => setToast("")} />}
    </div>
  );
}
