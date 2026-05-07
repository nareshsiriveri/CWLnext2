"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useCases, useCurrentUser } from "@/lib/api/hooks";
import { api } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import FlagChip from "@/components/primitives/FlagChip";
import type { CaseOut, MonthlyReviewOut } from "@/lib/api/types";
import { Download, Paperclip } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const CURRENT_MONTH = "2026-05";
const DEADLINE = "2026-05-04";

const MR_TREND: Record<string, { icon: string; label: string; desc: string }> = {
  improving: { icon: "↗", label: "Improving", desc: "Trend metrics moved favourably vs. prior month." },
  stable: { icon: "→", label: "Stable", desc: "No material change vs. prior month." },
  deteriorating: { icon: "↘", label: "Deteriorating", desc: "Trend metrics weakened vs. prior month." },
};

function trendColor(t: string) {
  return t === "improving" ? "var(--ok)" : t === "deteriorating" ? "var(--severe)" : "var(--ink-2)";
}

function TrendBadge({ trend }: { trend?: string }) {
  if (!trend) return <span className="muted">—</span>;
  const m = MR_TREND[trend];
  if (!m) return <span className="muted">—</span>;
  const color = trendColor(trend);
  return (
    <span className="chip" style={{ background: "transparent", border: `1px solid ${color}`, color }}>
      <span style={{ marginRight: 4 }}>{m.icon}</span>{m.label}
    </span>
  );
}

type MRStatus = "overdue" | "due" | "submitted" | "approved";

function getMRStatus(c: CaseOut): MRStatus {
  if (["draft", "closed", "declined"].includes(c.status)) return "approved";
  const reviews = c.monthly_reviews ?? [];
  const current = reviews.find((r) => r.month === CURRENT_MONTH);
  if (!current) return "due";
  if (current.outcome === "approved") return "approved";
  if (current.outcome === "pending") return "submitted";
  return "due";
}

function getLastTrend(c: CaseOut): string | undefined {
  const reviews = c.monthly_reviews ?? [];
  if (reviews.length === 0) return undefined;
  return reviews[reviews.length - 1]?.trend;
}

const TABS: { id: MRStatus; label: string; tone: string }[] = [
  { id: "overdue", label: "Overdue", tone: "severe" },
  { id: "due", label: "Due This Month", tone: "warn" },
  { id: "submitted", label: "Submitted", tone: "accent" },
  { id: "approved", label: "Approved", tone: "ok" },
];

// ─── Page ─────────────────────────────────────────────────────────

export default function MonthlyReviewPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch } = useCases({ page_size: 200 });
  const { data: user } = useCurrentUser();
  const cases = data?.items ?? [];

  const [tab, setTab] = useState<MRStatus>("due");
  const [q, setQ] = useState("");
  const [openCase, setOpenCase] = useState<CaseOut | null>(null);

  // Bulk selection state
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [bulkToast, setBulkToast] = useState<{ count: number } | null>(null);

  const active = useMemo(
    () => cases.filter((c) => !["draft", "closed", "declined"].includes(c.status)),
    [cases],
  );

  const buckets = useMemo(() => {
    const b: Record<MRStatus, CaseOut[]> = { overdue: [], due: [], submitted: [], approved: [] };
    for (const c of active) b[getMRStatus(c)].push(c);
    return b;
  }, [active]);

  const items = useMemo(() => {
    let arr = buckets[tab] ?? [];
    if (q) {
      const ql = q.toLowerCase();
      arr = arr.filter(
        (c) =>
          c.entity.toLowerCase().includes(ql) ||
          c.id.toLowerCase().includes(ql) ||
          c.entity_code.toLowerCase().includes(ql),
      );
    }
    return arr;
  }, [buckets, tab, q]);

  const completion = active.length
    ? Math.round(((buckets.approved.length + buckets.submitted.length) / active.length) * 100)
    : 0;

  const isApprover = user?.role === "approver" || user?.role === "head_credit_risk";

  // ── Bulk select helpers ──
  const bulkEnabled = !isApprover && (tab === "due" || tab === "overdue");
  const eligibleIds = useMemo(() => (bulkEnabled ? items.map((c) => c.id) : []), [items, bulkEnabled]);
  const selectedInView = useMemo(() => eligibleIds.filter((id) => selected.has(id)), [eligibleIds, selected]);
  const allSelected = eligibleIds.length > 0 && selectedInView.length === eligibleIds.length;
  const someSelected = selectedInView.length > 0 && !allSelected;

  const masterRef = useCallback(
    (el: HTMLInputElement | null) => {
      if (el) el.indeterminate = someSelected;
    },
    [someSelected],
  );

  function toggleRow(id: string) {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }
  function toggleAll() {
    if (allSelected) {
      setSelected((prev) => {
        const n = new Set(prev);
        eligibleIds.forEach((id) => n.delete(id));
        return n;
      });
    } else {
      setSelected((prev) => {
        const n = new Set(prev);
        eligibleIds.forEach((id) => n.add(id));
        return n;
      });
    }
  }
  function clearSelection() {
    setSelected(new Set());
  }

  async function applyBulkNoUpdate() {
    const ids = Array.from(selected).filter((id) => {
      const c = cases.find((x) => x.id === id);
      if (!c) return false;
      const s = getMRStatus(c);
      return s === "due" || s === "overdue";
    });
    if (!ids.length) return;

    let count = 0;
    for (const id of ids) {
      const c = cases.find((x) => x.id === id)!;
      const lastTrend = getLastTrend(c) || "stable";
      try {
        await api.reviews.submit(id, {
          trend: lastTrend,
          commentary:
            "No material update — bulk attestation. Position vs. prior month is unchanged; mitigation plan and exit criteria remain in force.",
          risk_assessment:
            "No change to risk assessment. Trend indicator carried forward from prior period.",
        });
        count++;
      } catch {
        // skip failures silently for bulk
      }
    }

    setBulkToast({ count });
    setSelected(new Set());
    setBulkConfirm(false);
    refetch();
    setTimeout(() => setBulkToast(null), 4500);
  }

  if (isLoading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)" }}>
        Loading monthly reviews…
      </div>
    );
  }

  return (
    <>
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Monthly Reviews</h1>
          <div className="page-h-sub">
            Mandatory monthly review of active Watchlist cases · period{" "}
            <strong className="mono">{CURRENT_MONTH}</strong> · deadline{" "}
            <strong className="mono">{DEADLINE}</strong>
          </div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <button className="btn btn-ghost">
            <Download size={14} /> Export period summary
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="kpis" style={{ marginBottom: 16 }}>
        <div className="kpi-card">
          <div className="label">Active Cases (in scope)</div>
          <div className="value">{active.length.toLocaleString()}</div>
          <div className="meta">{isApprover ? "all owners" : "owned by you"}</div>
        </div>
        <div className="kpi-card">
          <div className="label">Overdue</div>
          <div className="value" style={{ color: "var(--severe)" }}>
            {buckets.overdue.length.toLocaleString()}
          </div>
          <div className="meta">past EoM + 2 business days</div>
        </div>
        <div className="kpi-card">
          <div className="label">Due This Month</div>
          <div className="value" style={{ color: "var(--warn-ink)" }}>
            {buckets.due.length.toLocaleString()}
          </div>
          <div className="meta">awaiting submission</div>
        </div>
        <div className="kpi-card">
          <div className="label">Period Completion</div>
          <div className="value">{completion}%</div>
          <div className="meta">submitted or approved</div>
        </div>
      </div>

      {/* Tabs + search */}
      <div className="card" style={{ marginBottom: 0 }}>
        <div
          className="row"
          style={{
            padding: "10px 14px",
            gap: 12,
            alignItems: "center",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div className="tabs" style={{ marginBottom: 0 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`tab ${tab === t.id ? "is-on" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                <span className={`chip tone-${t.tone}`} style={{ marginLeft: 6, fontSize: 10 }}>
                  {buckets[t.id].length}
                </span>
              </button>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          <input
            className="input"
            style={{ width: 280 }}
            placeholder="Filter by entity, code or case ID…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {/* Bulk action bar */}
        {bulkEnabled && selectedInView.length > 0 && (
          <div
            className="row"
            style={{
              padding: "10px 14px",
              gap: 10,
              alignItems: "center",
              borderBottom: "1px solid var(--line)",
              background: "var(--accent-2)",
              color: "var(--accent-ink)",
            }}
          >
            <strong style={{ fontSize: 13 }}>{selectedInView.length} selected</strong>
            <span style={{ fontSize: 12, opacity: 0.85 }}>
              · Bulk attestation will mark each as <em>submitted with no material update</em> — trend
              flag carried forward from prior period, case flag unchanged.
            </span>
            <span style={{ flex: 1 }} />
            <button className="btn btn-ghost" onClick={clearSelection}>
              Clear
            </button>
            <button className="btn btn-accent" onClick={() => setBulkConfirm(true)}>
              Mark as &quot;No material update&quot; →
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)" }}>
            {tab === "overdue"
              ? "No overdue reviews — nicely done."
              : tab === "due"
                ? "Nothing due in this period."
                : tab === "submitted"
                  ? "Nothing in the approver queue."
                  : "No completed reviews yet this period."}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                {bulkEnabled && (
                  <th style={{ width: 32 }}>
                    <input
                      type="checkbox"
                      aria-label="Select all eligible rows"
                      checked={allSelected}
                      ref={masterRef}
                      onChange={toggleAll}
                    />
                  </th>
                )}
                <th style={{ width: 36 }}></th>
                <th>Group / Counterparty</th>
                <th>Case ID</th>
                <th>Last Trend</th>
                <th>This Month</th>
                <th>Owner</th>
                <th>Due</th>
                <th style={{ textAlign: "right" }}>Exposure</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => {
                const mrStatus = getMRStatus(c);
                const lastTrend = getLastTrend(c);
                const canBulk = bulkEnabled && (mrStatus === "due" || mrStatus === "overdue");
                const isSel = selected.has(c.id);
                return (
                  <tr
                    key={c.id}
                    style={
                      isSel
                        ? { background: "color-mix(in oklch, var(--accent) 6%, transparent)" }
                        : undefined
                    }
                  >
                    {bulkEnabled && (
                      <td onClick={(e) => e.stopPropagation()}>
                        {canBulk ? (
                          <input
                            type="checkbox"
                            aria-label={`Select ${c.id}`}
                            checked={isSel}
                            onChange={() => toggleRow(c.id)}
                          />
                        ) : null}
                      </td>
                    )}
                    <td>
                      <FlagChip flag={c.flag} />
                    </td>
                    <td>
                      <div className="mono muted" style={{ fontSize: 10.5 }}>
                        {c.group_name}
                      </div>
                      <div style={{ fontWeight: 500 }}>{c.entity}</div>
                    </td>
                    <td className="mono">{c.id}</td>
                    <td>
                      <TrendBadge trend={lastTrend} />
                    </td>
                    <td>
                      <MRStatusPill status={mrStatus} />
                    </td>
                    <td>{c.owner?.name ?? c.owner_id}</td>
                    <td
                      className="mono"
                      style={{
                        fontSize: 11.5,
                        color: mrStatus === "overdue" ? "var(--severe)" : "var(--ink-2)",
                      }}
                    >
                      {DEADLINE}
                    </td>
                    <td className="mono" style={{ textAlign: "right" }}>
                      {formatMoney(c.exposure)}
                    </td>
                    <td>
                      {(mrStatus === "due" || mrStatus === "overdue") && !isApprover ? (
                        <button className="btn btn-accent" onClick={() => setOpenCase(c)}>
                          Start review
                        </button>
                      ) : mrStatus === "submitted" && isApprover ? (
                        <button className="btn btn-accent" onClick={() => setOpenCase(c)}>
                          Review →
                        </button>
                      ) : (
                        <button className="btn btn-ghost" onClick={() => setOpenCase(c)}>
                          View
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Monthly Review Modal */}
      {openCase && (
        <MonthlyReviewModal
          c={openCase}
          isApprover={!!isApprover}
          onClose={() => setOpenCase(null)}
          onDone={() => {
            setOpenCase(null);
            refetch();
          }}
        />
      )}

      {/* Bulk confirmation modal */}
      {bulkConfirm && (
        <div className="modal-backdrop" onClick={() => setBulkConfirm(false)}>
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            style={{ width: "min(560px, 96vw)" }}
          >
            <div className="modal-h">
              <div>
                <div className="muted mono" style={{ fontSize: 11 }}>
                  Bulk monthly review · {CURRENT_MONTH}
                </div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>
                  Mark {selectedInView.length} case{selectedInView.length === 1 ? "" : "s"} as
                  &quot;No material update&quot;
                </div>
              </div>
              <span style={{ flex: 1 }} />
              <button className="btn btn-ghost" onClick={() => setBulkConfirm(false)}>
                ✕
              </button>
            </div>
            <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                You are attesting there is <strong>no material update</strong> for the selected cases
                this period. For each:
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.7 }}>
                <li>
                  Status moves to <strong>Submitted</strong> for approver confirmation.
                </li>
                <li>
                  Trend indicator is <strong>carried forward unchanged</strong> from the prior period.
                </li>
                <li>
                  Case <strong>flag remains unchanged</strong>.
                </li>
                <li>Commentary records this as a bulk attestation (auditable).</li>
              </ul>
              <div
                style={{
                  padding: 12,
                  background: "var(--surface-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 6,
                  maxHeight: 180,
                  overflow: "auto",
                }}
              >
                {selectedInView.map((id) => {
                  const cs = items.find((c) => c.id === id);
                  if (!cs) return null;
                  const lt = getLastTrend(cs);
                  return (
                    <div
                      key={id}
                      className="row"
                      style={{ gap: 8, padding: "3px 0", fontSize: 12, alignItems: "center" }}
                    >
                      <span className="mono muted" style={{ width: 84 }}>
                        {cs.id}
                      </span>
                      <span
                        style={{
                          flex: 1,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {cs.entity}
                      </span>
                      <TrendBadge trend={lt} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="modal-f">
              <span style={{ flex: 1 }} />
              <button className="btn btn-ghost" onClick={() => setBulkConfirm(false)}>
                Cancel
              </button>
              <button className="btn btn-accent" onClick={applyBulkNoUpdate}>
                Confirm bulk attestation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {bulkToast && (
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
          ✓ {bulkToast.count} case{bulkToast.count === 1 ? "" : "s"} marked &quot;No material
          update&quot; — trend flags carried forward.
        </div>
      )}
    </>
  );
}

// ─── Monthly Review Modal ──────────────────────────────────────────

function MonthlyReviewModal({
  c,
  isApprover,
  onClose,
  onDone,
}: {
  c: CaseOut;
  isApprover: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const reviews = c.monthly_reviews ?? [];
  const mrStatus = getMRStatus(c);
  const isReadOnly = mrStatus === "approved" || mrStatus === "submitted" || isApprover;
  const existing = reviews.find((r) => r.month === CURRENT_MONTH);

  const [trend, setTrend] = useState(existing?.trend || "stable");
  const [commentary, setCommentary] = useState(existing?.commentary || "");
  const [riskAssessment, setRiskAssessment] = useState(existing?.risk_assessment || "");
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid =
    commentary.trim().length >= 40 && riskAssessment.trim().length >= 30 && !!trend && confirm;

  async function handleSubmit() {
    if (!valid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.reviews.submit(c.id, {
        trend,
        commentary: commentary.trim(),
        risk_assessment: riskAssessment.trim(),
      });
      onDone();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApprove() {
    if (!existing) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.reviews.approve(existing.id);
      onDone();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Approval failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(880px, 96vw)",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div className="modal-h">
          <div>
            <div className="muted mono" style={{ fontSize: 11 }}>
              Monthly Review · {CURRENT_MONTH}
            </div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>{c.entity}</div>
            <div className="muted mono" style={{ fontSize: 11 }}>
              {c.id} · {c.group_name} · {c.entity_code}
            </div>
          </div>
          <span style={{ flex: 1 }} />
          <MRStatusPill status={mrStatus} />
          <button className="btn btn-ghost" onClick={onClose} style={{ marginLeft: 8 }}>
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ overflow: "auto", padding: "16px 20px" }}>
          {/* Snapshot KPIs */}
          <div className="card" style={{ background: "var(--surface-2)", marginBottom: 16 }}>
            <div
              className="card-b"
              style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}
            >
              <div>
                <div className="muted" style={{ fontSize: 10.5 }}>
                  Exposure
                </div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
                  {formatMoney(c.exposure)}
                </div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 10.5 }}>
                  PD Rating
                </div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
                  {c.pd_rating}
                </div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 10.5 }}>
                  DPD
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color:
                      c.dpd >= 30
                        ? "var(--severe)"
                        : c.dpd > 0
                          ? "var(--warn-ink)"
                          : "var(--ink)",
                  }}
                >
                  {c.dpd} d
                </div>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 10.5 }}>
                  LTV
                </div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
                  {c.ltv}%
                </div>
              </div>
            </div>
          </div>

          {/* Trend Picker */}
          <div className="section-title" style={{ marginTop: 0 }}>
            Risk Trend Indicator <span style={{ color: "var(--severe)" }}>*</span>
          </div>
          <div className="row" style={{ gap: 8, marginBottom: 18 }}>
            {Object.entries(MR_TREND).map(([k, m]) => {
              const sel = trend === k;
              const color = trendColor(k);
              return (
                <button
                  key={k}
                  disabled={isReadOnly}
                  onClick={() => !isReadOnly && setTrend(k)}
                  style={{
                    flex: 1,
                    padding: "12px 14px",
                    border: `1.5px solid ${sel ? color : "var(--line)"}`,
                    background: sel ? `color-mix(in oklch, ${color} 8%, transparent)` : "var(--surface)",
                    borderRadius: 8,
                    textAlign: "left",
                    cursor: isReadOnly ? "default" : "pointer",
                    transition: "all 0.12s ease",
                  }}
                >
                  <div className="row" style={{ gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 18, color, fontWeight: 700 }}>{m.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{m.label}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 11.5 }}>
                    {m.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Financial commentary */}
          <label className="f" style={{ marginBottom: 16, display: "block" }}>
            <span style={{ fontWeight: 500 }}>
              Financial Commentary <span style={{ color: "var(--severe)" }}>*</span>
            </span>
            <span className="muted" style={{ fontSize: 11, marginLeft: 6 }}>
              Latest financials, covenant headroom, liquidity, key drivers (min. 40 chars)
            </span>
            <textarea
              className="input"
              rows={5}
              disabled={isReadOnly}
              value={commentary}
              onChange={(e) => setCommentary(e.target.value)}
              placeholder="e.g. Q1 EBITDA $42M (-12% YoY) on softer volumes; net leverage at 4.1x vs covenant 4.5x; RCF utilization 78%. Receivables aging stable…"
              style={{ marginTop: 6, width: "100%" }}
            />
            <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
              {commentary.length} chars
              {commentary.length > 0 && commentary.trim().length < 40 && (
                <span style={{ color: "var(--severe)", marginLeft: 6 }}>
                  ({40 - commentary.trim().length} more needed)
                </span>
              )}
            </div>
          </label>

          {/* Risk trend assessment */}
          <label className="f" style={{ marginBottom: 16, display: "block" }}>
            <span style={{ fontWeight: 500 }}>
              Risk Trend Assessment <span style={{ color: "var(--severe)" }}>*</span>
            </span>
            <span className="muted" style={{ fontSize: 11, marginLeft: 6 }}>
              Recommended actions, flag colour review, escalation triggers (min. 30 chars)
            </span>
            <textarea
              className="input"
              rows={4}
              disabled={isReadOnly}
              value={riskAssessment}
              onChange={(e) => setRiskAssessment(e.target.value)}
              placeholder="e.g. Maintain amber flag; no change to PD/LGD inputs. Recommend escalation to high if leverage breaches 4.4x next quarter…"
              style={{ marginTop: 6, width: "100%" }}
            />
            <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
              {riskAssessment.length} chars
              {riskAssessment.length > 0 && riskAssessment.trim().length < 30 && (
                <span style={{ color: "var(--severe)", marginLeft: 6 }}>
                  ({30 - riskAssessment.trim().length} more needed)
                </span>
              )}
            </div>
          </label>

          {/* Attachments */}
          <div className="row" style={{ gap: 10, marginBottom: 12 }}>
            <button className="btn btn-ghost" disabled={isReadOnly}>
              <Paperclip size={13} /> Attach financials / model
            </button>
            <span className="muted" style={{ fontSize: 11 }}>
              Optional — links to financial spreads or rating model snapshot.
            </span>
          </div>

          {/* Confirmation checkbox */}
          {!isReadOnly && (
            <label
              className="row"
              style={{
                gap: 8,
                padding: "12px 14px",
                border: "1px solid var(--line)",
                borderRadius: 8,
                background: "var(--surface-2)",
                cursor: "pointer",
              }}
            >
              <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
              <span style={{ fontSize: 12.5 }}>
                I confirm the financial information and risk trend assessment above reflect the most
                current available data, and have been reviewed against the case&apos;s mitigation plan.
              </span>
            </label>
          )}

          {error && (
            <div style={{ marginTop: 12, padding: "8px 12px", background: "var(--severe-bg)", color: "var(--severe)", borderRadius: 6, fontSize: 12.5 }}>
              {error}
            </div>
          )}

          {/* Review History */}
          <div className="section-title" style={{ marginTop: 22 }}>
            Review History
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Trend</th>
                <th>Submitted</th>
                <th>By</th>
                <th>Approved by</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="muted" style={{ textAlign: "center", padding: 20 }}>
                    No prior reviews on file.
                  </td>
                </tr>
              ) : (
                [...reviews].reverse().map((h) => (
                  <tr key={h.id}>
                    <td className="mono">{h.month}</td>
                    <td>
                      <TrendBadge trend={h.trend} />
                    </td>
                    <td className="mono" style={{ fontSize: 11.5 }}>
                      {h.submitted_on?.slice(0, 10)}
                    </td>
                    <td>{h.submitted_by_id}</td>
                    <td>{h.approved_by_id || <span className="muted">—</span>}</td>
                    <td>
                      <span
                        className={`chip tone-${h.outcome === "approved" ? "ok" : "warn"}`}
                      >
                        {h.outcome}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="modal-f">
          <span className="muted" style={{ fontSize: 11.5 }}>
            Deadline <span className="mono">{DEADLINE}</span> · regulatory requirement
          </span>
          <span style={{ flex: 1 }} />
          <button className="btn btn-ghost" onClick={onClose}>
            {isReadOnly ? "Close" : "Save draft"}
          </button>
          {!isReadOnly && (
            <button
              className="btn btn-accent"
              disabled={!valid || submitting}
              onClick={handleSubmit}
            >
              {submitting ? "Submitting…" : "Submit for confirmation"}
            </button>
          )}
          {isApprover && mrStatus === "submitted" && existing && (
            <button
              className="btn btn-accent"
              disabled={submitting}
              onClick={handleApprove}
            >
              {submitting ? "Confirming…" : "Confirm review"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Status Pill ────────────────────────────────────────────────────

function MRStatusPill({ status }: { status: MRStatus }) {
  const MAP: Record<MRStatus, { label: string; cls: string }> = {
    overdue: { label: "Overdue", cls: "status-declined" },
    due: { label: "Due", cls: "status-update-req" },
    submitted: { label: "Submitted", cls: "status-pending" },
    approved: { label: "Approved", cls: "status-approved" },
  };
  const m = MAP[status];
  return <span className={`status-pill ${m.cls}`}>{m.label}</span>;
}
