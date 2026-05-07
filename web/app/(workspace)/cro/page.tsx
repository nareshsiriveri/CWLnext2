"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useEscalationQueue, useEscalation, useCurrentUser } from "@/lib/api/hooks";
import { api } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import FlagChip from "@/components/primitives/FlagChip";
import StatusPill from "@/components/primitives/StatusPill";
import { CRO_DIRECTIONS, ESCALATION_TRIGGERS } from "@/lib/constants";
import type { CaseOut } from "@/lib/api/types";
import { useQueryClient } from "@tanstack/react-query";

function daysSince(d?: string): number {
  if (!d) return 0;
  const t = new Date(d).getTime();
  return Math.max(0, Math.round((Date.now() - t) / 86_400_000));
}

export default function CROReviewPage() {
  const [trigFilter, setTrigFilter] = useState("all");
  const { data: allCases, isLoading } = useEscalationQueue(
    trigFilter === "all" ? undefined : trigFilter
  );
  const { data: user } = useCurrentUser();

  const queue = useMemo(() => {
    const cases = allCases ?? [];
    return cases
      .filter(
        (c) =>
          c.escalation && !c.escalation.resolved &&
          !["closed", "declined"].includes(c.status)
      )
      .sort((a, b) => {
        const sev: Record<string, number> = { high: 0, medium: 1, low: 2 };
        const sa = sev[a.escalation?.severity ?? "medium"] ?? 1;
        const sb = sev[b.escalation?.severity ?? "medium"] ?? 1;
        if (sa !== sb) return sa - sb;
        return 0;
      });
  }, [allCases]);

  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = queue.find((c) => c.id === activeId) ?? queue[0] ?? null;
  const [toast, setToast] = useState<string | null>(null);

  const visible =
    trigFilter === "all"
      ? queue
      : queue.filter(
          (c) => c.escalation?.trigger_type === trigFilter
        );

  const counts = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const c of queue) {
      const t = c.escalation?.trigger_type ?? "—";
      acc[t] = (acc[t] ?? 0) + 1;
    }
    return acc;
  }, [queue]);

  const totalExposure = queue.reduce((s, c) => s + (c.exposure ?? 0), 0);
  const sevHigh = queue.filter(
    (c) => c.escalation?.severity === "high"
  ).length;

  if (isLoading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)" }}>
        Loading escalations…
      </div>
    );
  }

  if (queue.length === 0) {
    return (
      <>
        <div className="page-h">
          <div>
            <h1 className="page-h-title">CRO Escalations</h1>
            <div className="page-h-sub">
              Senior Risk Management review queue — heightened risks needing CRO
              attention.
            </div>
          </div>
        </div>
        <div className="card">
          <div
            className="card-b"
            style={{
              textAlign: "center",
              padding: 56,
              color: "var(--ink-3)",
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>—</div>
            <div style={{ fontSize: 14, color: "var(--ink-2)" }}>
              No open escalations.
            </div>
            <div style={{ fontSize: 12, marginTop: 6 }}>
              Cases will appear here when severity thresholds, material changes
              or prolonged tenure trigger CRO review.
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-h">
        <div>
          <h1 className="page-h-title">CRO Escalations</h1>
          <div className="page-h-sub">
            Senior Risk Management review · {queue.length} open ·{" "}
            {formatMoney(totalExposure)} aggregate exposure
          </div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <span className="chip tone-severe" style={{ fontSize: 11 }}>
            {sevHigh} high-severity
          </span>
        </div>
      </div>

      {/* Trigger filter strip */}
      <div
        className="row"
        style={{ gap: 6, marginBottom: 14, flexWrap: "wrap" }}
      >
        <button
          className={`chip ${trigFilter === "all" ? "tone-accent" : ""}`}
          style={{
            cursor: "pointer",
            border: "1px solid",
            borderColor:
              trigFilter === "all" ? "var(--accent)" : "var(--line)",
            padding: "4px 10px",
            fontSize: 11.5,
          }}
          onClick={() => setTrigFilter("all")}
        >
          All triggers{" "}
          <span
            className="mono"
            style={{ marginLeft: 6, opacity: 0.7 }}
          >
            {queue.length}
          </span>
        </button>
        {Object.entries(ESCALATION_TRIGGERS).map(([k, meta]) => (
          <button
            key={k}
            className={`chip ${trigFilter === k ? meta.cls : ""}`}
            style={{
              cursor: "pointer",
              border: "1px solid",
              borderColor:
                trigFilter === k ? "currentColor" : "var(--line)",
              padding: "4px 10px",
              fontSize: 11.5,
              opacity: counts[k] ? 1 : 0.4,
            }}
            disabled={!counts[k]}
            onClick={() => setTrigFilter(k)}
          >
            {meta.label}{" "}
            <span
              className="mono"
              style={{ marginLeft: 6, opacity: 0.7 }}
            >
              {counts[k] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "340px 1fr",
          gap: 16,
        }}
      >
        {/* Left: escalation gallery */}
        <div className="col-stack" style={{ gap: 10 }}>
          {visible.map((c) => (
            <EscalationTile
              key={c.id}
              c={c}
              active={c.id === active?.id}
              onClick={() => setActiveId(c.id)}
            />
          ))}
          {visible.length === 0 && (
            <div
              className="muted"
              style={{
                fontSize: 12,
                padding: 16,
                textAlign: "center",
                border: "1px dashed var(--line-2)",
                borderRadius: 6,
              }}
            >
              No escalations match this trigger.
            </div>
          )}
        </div>

        {/* Right: detail + direction */}
        {active && active.escalation && (
          <div className="col-stack">
            <EscalationDetail c={active} />
            <DirectionForm
              c={active}
              isCRO={user?.role === "cro"}
              userName={user?.name}
              onSubmitted={() => {
                setToast("Direction logged — case returned to normal workflow.");
                setTimeout(() => setToast(null), 4500);
                queryClient.invalidateQueries({ queryKey: ["escalation-queue"] });
                queryClient.invalidateQueries({ queryKey: ["escalation", active.id] });
                const next = queue.filter((x) => x.id !== active.id)[0];
                if (next) setActiveId(next.id);
              }}
            />
            <CaseContext c={active} />
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 60,
            padding: "12px 16px",
            background: "var(--ink)",
            color: "var(--surface)",
            borderRadius: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,.18)",
            fontSize: 13,
          }}
        >
          ✓ {toast}
        </div>
      )}
    </>
  );
}

function EscalationTile({
  c,
  active,
  onClick,
}: {
  c: CaseOut;
  active: boolean;
  onClick: () => void;
}) {
  const e = c.escalation!;
  const trigKey = (e.trigger_type ?? "") as keyof typeof ESCALATION_TRIGGERS;
  const trig = ESCALATION_TRIGGERS[trigKey];
  const days = daysSince(e.triggered_on);

  return (
    <div
      className={`case-tile ${active ? "is-active" : ""}`}
      onClick={onClick}
      style={{
        cursor: "pointer",
        borderLeft: `3px solid ${e.severity === "high" ? "var(--severe)" : "var(--warn)"}`,
      }}
    >
      <div className="topline">
        <FlagChip flag={c.flag} />
        <span className="name" style={{ flex: 1, fontSize: 13 }}>
          {c.entity}
        </span>
        <span className="id">{c.id}</span>
      </div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
        <span className={`chip ${trig?.cls ?? ""}`} style={{ fontSize: 10.5 }}>
          {trig?.label ?? e.trigger_type}
        </span>
        <span
          className="chip mono"
          style={{ marginLeft: "auto", fontSize: 10.5 }}
        >
          {formatMoney(c.exposure)}
        </span>
      </div>
      <div className="stats" style={{ paddingTop: 8 }}>
        <span className="k">Triggered</span>
        <span className="v">
          {e.triggered_on?.slice(0, 10)} · {days}d
        </span>
        <span className="k">DPD</span>
        <span
          className="v"
          style={{
            color:
              c.dpd >= 30
                ? "var(--severe)"
                : c.dpd > 0
                  ? "var(--warn-ink)"
                  : "var(--ink)",
          }}
        >
          {c.dpd}
        </span>
      </div>
    </div>
  );
}

function EscalationDetail({ c }: { c: CaseOut }) {
  const e = c.escalation!;
  const { data: fullEscalation } = useEscalation(c.id);
  const trigKey = (e.trigger_type ?? "") as keyof typeof ESCALATION_TRIGGERS;
  const trig = ESCALATION_TRIGGERS[trigKey];
  const days = daysSince(e.triggered_on);
  const sevColor =
    e.severity === "high" ? "var(--severe)" : "var(--warn)";

  const signals = fullEscalation?.signals ?? [];
  const directions = fullEscalation?.directions ?? [];

  return (
    <div className="card" style={{ borderTop: `3px solid ${sevColor}` }}>
      <div className="card-h">
        <FlagChip flag={c.flag} />
        <span style={{ fontWeight: 600 }}>{c.entity}</span>
        <span className="mono muted" style={{ fontSize: 11 }}>
          {c.id}
        </span>
        <StatusPill status={c.status} />
        <span className={`chip ${trig?.cls ?? ""}`} style={{ fontSize: 11 }}>
          {trig?.label ?? e.trigger_type}
        </span>
        <span className="right">
          <span className="muted" style={{ fontSize: 11.5 }}>
            Escalated {e.triggered_on?.slice(0, 10)} · {days}d ago · by{" "}
            {fullEscalation?.triggered_by ?? "—"}
          </span>
        </span>
      </div>
      <div className="card-b">
        {/* Reason banner */}
        <div
          style={{
            padding: 12,
            background:
              e.severity === "high"
                ? "var(--severe-bg)"
                : "var(--warn-bg)",
            border: "1px solid",
            borderColor: sevColor,
            borderLeft: `3px solid ${sevColor}`,
            borderRadius: 6,
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              fontWeight: 600,
              color: sevColor,
              marginBottom: 6,
            }}
          >
            Why this case escalated
          </div>
          <div
            style={{ fontSize: 13, lineHeight: 1.55, color: "var(--ink)" }}
          >
            {fullEscalation?.reason ?? "—"}
          </div>
        </div>

        {/* KPIs */}
        <div
          className="grid-3"
          style={{ marginTop: 14, marginBottom: 14 }}
        >
          <KPI label="Exposure" value={formatMoney(c.exposure)} />
          <KPI label="PD Rating" value={c.pd_rating} />
          <KPI
            label="DPD"
            value={String(c.dpd)}
            tone={
              c.dpd >= 30 ? "severe" : c.dpd > 0 ? "warn" : undefined
            }
          />
          <KPI label="LTV" value={c.ltv + "%"} />
          <KPI label="On Watch Since" value={c.since_date ?? "—"} small />
          <KPI
            label="Owner"
            value={c.owner?.name ?? c.owner_id}
            small
          />
        </div>

        {/* Trigger signals */}
        {signals.length > 0 && (
          <>
            <div
              className="section-title"
              style={{ margin: "0 0 8px" }}
            >
              Trigger signals
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 8,
              }}
            >
              {signals.map((s, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "10px 12px",
                      border: "1px solid var(--line)",
                      borderRadius: 6,
                      background: "var(--surface-2)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10.5,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: "var(--ink-3)",
                        fontWeight: 600,
                      }}
                    >
                      {s.label}
                    </div>
                    <div
                      className="mono row"
                      style={{
                        gap: 6,
                        marginTop: 4,
                        fontSize: 13,
                        fontWeight: 500,
                      }}
                    >
                      <span style={{ color: "var(--ink-3)" }}>
                        {s.before}
                      </span>
                      <span
                        style={{
                          color:
                            s.direction === "down"
                              ? "var(--severe)"
                              : s.direction === "up"
                                ? "var(--ok)"
                                : "var(--ink-3)",
                        }}
                      >
                        {s.direction === "down"
                          ? "↓"
                          : s.direction === "up"
                            ? "↑"
                            : "→"}
                      </span>
                      <span
                        style={{
                          color:
                            s.direction === "down"
                              ? "var(--severe)"
                              : "var(--ink)",
                          fontWeight: 600,
                        }}
                      >
                        {s.after}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </>
        )}

        {/* Monthly trend strip */}
        {(c.monthly_reviews ?? []).length > 0 && (
          <>
            <div className="section-title">Recent monthly review trend</div>
            <div className="row" style={{ gap: 4, flexWrap: "nowrap", overflowX: "auto" }}>
              {(c.monthly_reviews ?? []).slice(-6).map((h) => {
                const t = h.trend;
                const bg = t === "improving" ? "var(--ok-bg)" : t === "deteriorating" ? "var(--severe-bg)" : "var(--bg-2)";
                const ink = t === "improving" ? "var(--ok)" : t === "deteriorating" ? "var(--severe)" : "var(--ink-2)";
                return (
                  <div
                    key={h.id}
                    style={{
                      flex: 1,
                      minWidth: 76,
                      padding: "8px 10px",
                      borderRadius: 4,
                      background: bg,
                      color: ink,
                      border: "1px solid transparent",
                    }}
                  >
                    <div className="mono" style={{ fontSize: 10.5, opacity: 0.8 }}>{h.month}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2, textTransform: "capitalize" }}>{t}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Past CRO directions */}
        {directions.length > 0 && (
          <>
            <div className="section-title">
              Prior CRO directions on this escalation
            </div>
            <div className="col-stack" style={{ gap: 6 }}>
              {directions.map((d, i) => (
                <div
                  key={i}
                  style={{
                    padding: "10px 12px",
                    border: "1px solid var(--line)",
                    borderRadius: 6,
                    background: "var(--surface-2)",
                  }}
                >
                  <div className="row" style={{ gap: 8 }}>
                    <span
                      style={{ fontWeight: 600, fontSize: 12.5 }}
                    >
                      {d.direction_label}
                    </span>
                    <span
                      className="muted"
                      style={{ fontSize: 11 }}
                    >
                      · by {d.actor_id}
                    </span>
                    <span
                      className="right mono muted"
                      style={{ fontSize: 11 }}
                    >
                      {d.ts?.slice(0, 10)}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      marginTop: 6,
                      lineHeight: 1.55,
                    }}
                  >
                    {d.note}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function KPI({
  label,
  value,
  tone,
  small,
}: {
  label: string;
  value: string;
  tone?: string;
  small?: boolean;
}) {
  const color =
    tone === "severe"
      ? "var(--severe)"
      : tone === "warn"
        ? "var(--warn-ink)"
        : "var(--ink)";
  return (
    <div>
      <div
        className="muted"
        style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </div>
      <div
        className="mono"
        style={{
          fontSize: small ? 13 : 18,
          fontWeight: 600,
          color,
          marginTop: 2,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function DirectionForm({
  c,
  isCRO,
  userName,
  onSubmitted,
}: {
  c: CaseOut;
  isCRO: boolean;
  userName?: string;
  onSubmitted?: () => void;
}) {
  const [direction, setDirection] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirMeta = CRO_DIRECTIONS.find((d) => d.id === direction);
  const noteValid = note.trim().length >= 10;
  const canSubmit = !!direction && noteValid && !submitting;

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.escalations.logDirection(c.id, {
        direction_id: direction,
        note: note.trim(),
      });
      setDirection("");
      setNote("");
      onSubmitted?.();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isCRO) {
    return (
      <div className="card">
        <div className="card-h">CRO Direction</div>
        <div
          className="card-b muted"
          style={{ textAlign: "center", padding: 24 }}
        >
          Only the CRO can log a direction on an escalated case.
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-h">
        Log CRO Direction
        <span className="h-sub">
          Direction will be logged in the audit trail; case returns to its
          normal workflow.
        </span>
      </div>
      <div className="card-b col-stack">
        <div>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "var(--ink-2)",
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Select direction
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 8,
            }}
          >
            {CRO_DIRECTIONS.map((d) => {
              const on = direction === d.id;
              const accent =
                d.tone === "severe"
                  ? "var(--severe)"
                  : d.tone === "warn"
                    ? "var(--warn)"
                    : d.tone === "ok"
                      ? "var(--ok)"
                      : "var(--accent)";
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDirection(d.id)}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    border: "1px solid",
                    borderColor: on ? accent : "var(--line)",
                    background: on
                      ? "var(--surface)"
                      : "var(--surface-2)",
                    boxShadow: on
                      ? `0 0 0 3px ${accent}25`
                      : "none",
                    borderRadius: 6,
                    cursor: "pointer",
                    color: "var(--ink)",
                  }}
                >
                  <div className="row" style={{ gap: 8 }}>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: accent,
                        flexShrink: 0,
                        marginTop: 5,
                      }}
                    />
                    <span
                      style={{ fontSize: 12.5, fontWeight: 600 }}
                    >
                      {d.label}
                    </span>
                  </div>
                  <div
                    className="muted"
                    style={{
                      fontSize: 11.5,
                      marginTop: 4,
                      lineHeight: 1.4,
                      paddingLeft: 16,
                    }}
                  >
                    {d.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <label className="f">
          <span className="row">
            CRO direction note{" "}
            <span
              className="muted"
              style={{
                fontSize: 10.5,
                textTransform: "none",
                letterSpacing: 0,
                fontWeight: 400,
                marginLeft: 4,
              }}
            >
              (min 10 chars · required)
            </span>
          </span>
          <textarea
            className="textarea"
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              dirMeta
                ? `Provide direction for the case owner — ${dirMeta.hint.toLowerCase()}`
                : "Select a direction above, then add justification…"
            }
          />
        </label>

        <div
          className="row"
          style={{ gap: 8, justifyContent: "flex-end" }}
        >
          <span
            className="muted"
            style={{ fontSize: 11.5, marginRight: "auto" }}
          >
            Logged as{" "}
            <strong style={{ color: "var(--ink-2)" }}>
              {userName ?? "CRO"}, CRO
            </strong>{" "}
            · case returns to normal workflow on submit
          </span>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setDirection("");
              setNote("");
            }}
            disabled={!direction && !note}
          >
            Reset
          </button>
          <button
            className="btn btn-accent"
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            {submitting ? "Submitting…" : "Submit direction"}
          </button>
        </div>
        {error && (
          <div style={{ fontSize: 12, color: "var(--severe)", padding: "4px 0" }}>
            {error}
          </div>
        )}
        {direction && !noteValid && (
          <div
            className="muted"
            style={{ fontSize: 11.5, color: "var(--warn-ink)" }}
          >
            Add at least 10 characters of justification before submitting.
          </div>
        )}
      </div>
    </div>
  );
}

function CaseContext({ c }: { c: CaseOut }) {
  return (
    <div className="card">
      <div className="card-h">
        Case context
        <span className="h-sub">
          {c.group_name} · {c.industry} · {c.domicile}
        </span>
      </div>
      <div className="card-b">
        <div className="grid-2">
          <div>
            <div
              className="muted"
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Watch reason
            </div>
            <div style={{ fontSize: 13, marginTop: 2 }}>{c.reason}</div>
          </div>
          <div>
            <div
              className="muted"
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Approver
            </div>
            <div style={{ fontSize: 13, marginTop: 2 }}>
              {c.approver?.name ?? c.approver_id ?? "—"}
            </div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 14 }}>
          <Link
            href={`/cases/${c.id}`}
            className="btn btn-ghost"
          >
            Open full case →
          </Link>
          <span
            className="right muted"
            style={{ fontSize: 11.5 }}
          >
            Last update {c.updated_at?.slice(0, 10)}
          </span>
        </div>
      </div>
    </div>
  );
}
