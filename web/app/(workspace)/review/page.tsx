"use client";

import { useState, useMemo } from "react";
import { useCases } from "@/lib/api/hooks";
import { formatMoney } from "@/lib/format";
import FlagChip from "@/components/primitives/FlagChip";
import StatusPill from "@/components/primitives/StatusPill";
import type { CaseOut } from "@/lib/api/types";

export default function ReviewPage() {
  const { data, isLoading } = useCases({ page_size: 200 });
  const cases = data?.items ?? [];

  const newQueue = useMemo(
    () => cases.filter((c) => c.status === "pending"),
    [cases]
  );
  const closureQueue = useMemo(
    () => cases.filter((c) => c.status === "closure-pending"),
    [cases]
  );

  const [tab, setTab] = useState<"new" | "closure">("new");
  const queue = tab === "closure" ? closureQueue : newQueue;
  const [activeId, setActiveId] = useState<string | null>(null);
  const active =
    queue.find((c) => c.id === activeId) ?? queue[0] ?? null;
  const [comment, setComment] = useState("");

  if (isLoading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)" }}>
        Loading review queue…
      </div>
    );
  }

  if (newQueue.length === 0 && closureQueue.length === 0) {
    return (
      <>
        <div className="page-h">
          <div>
            <h1 className="page-h-title">Review Queue</h1>
            <div className="page-h-sub">No cases pending approval.</div>
          </div>
        </div>
        <div className="card">
          <div
            className="card-b"
            style={{ textAlign: "center", padding: 56, color: "var(--ink-3)" }}
          >
            You&apos;re all caught up.
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Review Queue</h1>
          <div className="page-h-sub">
            {newQueue.length + closureQueue.length} pending · SLA 2 business
            days
          </div>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 14 }}>
        <button
          className={`tab ${tab === "new" ? "is-on" : ""}`}
          onClick={() => {
            setTab("new");
            setActiveId(null);
            setComment("");
          }}
        >
          New / Update Approvals{" "}
          <span
            className="chip"
            style={{ marginLeft: 6, padding: "1px 7px", fontSize: 10.5 }}
          >
            {newQueue.length}
          </span>
        </button>
        <button
          className={`tab ${tab === "closure" ? "is-on" : ""}`}
          onClick={() => {
            setTab("closure");
            setActiveId(null);
            setComment("");
          }}
        >
          Closure Requests{" "}
          <span
            className="chip"
            style={{ marginLeft: 6, padding: "1px 7px", fontSize: 10.5 }}
          >
            {closureQueue.length}
          </span>
        </button>
      </div>

      {!active ? (
        <div className="card">
          <div
            className="card-b"
            style={{ textAlign: "center", padding: 56, color: "var(--ink-3)" }}
          >
            No items in this queue.
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "320px 1fr",
            gap: 16,
          }}
        >
          {/* Left gallery */}
          <div className="col-stack" style={{ gap: 10 }}>
            <div
              className="muted"
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontWeight: 600,
              }}
            >
              {tab === "closure" ? "Closure Requests" : "Pending Cases"}
            </div>
            {queue.map((q) => (
              <div
                key={q.id}
                className={`case-tile ${q.id === active.id ? "is-active" : ""}`}
                onClick={() => {
                  setActiveId(q.id);
                  setComment("");
                }}
                style={{ cursor: "pointer" }}
              >
                <div className="topline">
                  <FlagChip flag={q.flag} />
                  <span
                    className="name"
                    style={{ flex: 1, fontSize: 13 }}
                  >
                    {q.entity}
                  </span>
                  <span className="id">{q.id}</span>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <span className="chip">
                    {tab === "closure" ? "Closure" : q.reason}
                  </span>
                  <span className="chip mono right">
                    {formatMoney(q.exposure)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right pane */}
          <div className="col-stack">
            {tab === "closure" ? (
              <ClosureReviewPane c={active} />
            ) : (
              <NewCaseReviewPane c={active} />
            )}

            <div className="card">
              <div className="card-h">Decision</div>
              <div className="card-b col-stack">
                {tab === "closure" ? (
                  <>
                    <label className="f">
                      <span className="row">
                        Decision note{" "}
                        <span
                          className="muted"
                          style={{
                            fontSize: 10.5,
                            textTransform: "none",
                            letterSpacing: 0,
                            fontWeight: 400,
                          }}
                        >
                          (required to decline)
                        </span>
                      </span>
                      <textarea
                        className="textarea"
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Confirm exit conditions or explain why closure is declined…"
                      />
                    </label>
                    <div
                      className="row"
                      style={{ gap: 8, justifyContent: "flex-end" }}
                    >
                      <button
                        className="btn btn-danger"
                        disabled={!comment.trim()}
                      >
                        Decline closure — case stays active
                      </button>
                      <button className="btn btn-success">
                        Approve closure
                      </button>
                    </div>
                    <div
                      className="muted"
                      style={{ fontSize: 11, textAlign: "right" }}
                    >
                      Approval makes the case read-only · Decline returns it to
                      Approved &amp; Active with the reason logged in the audit
                      trail.
                    </div>
                  </>
                ) : (
                  <>
                    <label className="f">
                      Comment (required for Rework / Decline)
                      <textarea
                        className="textarea"
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Approval rationale or required changes…"
                      />
                    </label>
                    <div
                      className="row"
                      style={{ gap: 8, justifyContent: "flex-end" }}
                    >
                      <button
                        className="btn btn-danger"
                        disabled={!comment.trim()}
                      >
                        Decline
                      </button>
                      <button
                        className="btn btn-warn"
                        disabled={!comment.trim()}
                      >
                        Send for Rework
                      </button>
                      <button className="btn btn-success">Approve</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function NewCaseReviewPane({ c }: { c: CaseOut }) {
  return (
    <div className="card">
      <div className="card-h">
        <FlagChip flag={c.flag} />
        <span style={{ fontWeight: 600 }}>{c.entity}</span>
        <span className="mono muted" style={{ fontSize: 11 }}>
          {c.id}
        </span>
        <StatusPill status={c.status} />
        <span className="right">
          <span className="muted" style={{ fontSize: 11.5 }}>
            Submitted by {c.owner?.name ?? c.owner_id} on{" "}
            {c.created_at?.slice(0, 10)}
          </span>
        </span>
      </div>
      <div className="card-b">
        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div>
            <div
              className="muted"
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Exposure
            </div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
              {formatMoney(c.exposure)}
            </div>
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
              PD Rating
            </div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
              {c.pd_rating}
            </div>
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
              DPD
            </div>
            <div
              className="mono"
              style={{
                fontSize: 18,
                fontWeight: 600,
                color:
                  c.dpd > 30
                    ? "var(--severe)"
                    : c.dpd > 0
                      ? "var(--warn-ink)"
                      : "var(--ink)",
              }}
            >
              {c.dpd}
            </div>
          </div>
        </div>

        <div className="section-title" style={{ margin: "0 0 8px" }}>
          Background Rationale
        </div>
        <p
          style={{
            margin: 0,
            padding: 12,
            background: "var(--surface-2)",
            border: "1px solid var(--line)",
            borderRadius: 6,
            lineHeight: 1.6,
            fontSize: 13,
          }}
        >
          {c.entity} placed on watch on {c.since_date} due to{" "}
          {c.reason.toLowerCase()}. Latest financial reporting indicates
          deterioration in covenant headroom and increasing reliance on RCF
          drawdowns. Independent advisor engaged to validate the 13-week cash
          flow.
        </p>

        <div className="section-title">Mitigation &amp; Remediation</div>
        <pre
          style={{
            margin: 0,
            padding: 12,
            background: "var(--surface-2)",
            border: "1px solid var(--line)",
            borderRadius: 6,
            whiteSpace: "pre-wrap",
            fontFamily: "var(--font)",
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          {`1. Tightened reporting cadence — weekly liquidity, monthly covenant
2. Standstill on incremental drawings under the RCF
3. Negotiating covenant reset with 75bps margin step-up
4. Pursuing additional collateral`}
        </pre>

        <div className="section-title">Risk Outlook</div>
        <p
          style={{
            margin: 0,
            padding: 12,
            background: "var(--surface-2)",
            border: "1px solid var(--line)",
            borderRadius: 6,
            lineHeight: 1.6,
            fontSize: 13,
          }}
        >
          Stabilizing in the near term subject to covenant amendment by end-Q2.
          Medium-term outlook hinges on sector pricing.
        </p>

        <div
          className="muted"
          style={{ marginTop: 12, fontSize: 11.5, fontStyle: "italic" }}
        >
          Read-only review. Open the case to make changes.
        </div>
      </div>
    </div>
  );
}

function ClosureReviewPane({ c }: { c: CaseOut }) {
  const checks = [
    { id: "covenant", label: "No covenant breach in last 3 monthly reviews" },
    {
      id: "liquidity",
      label: "Liquidity headroom restored above policy threshold",
    },
    { id: "ratings", label: "PD rating stable or improved over last 90 days" },
    {
      id: "dpd",
      label: "Days-past-due at zero across all in-scope facilities",
    },
    {
      id: "rmSignoff",
      label: "Relationship Manager confirmed normalized relationship",
    },
  ];
  const exit =
    (c.closure_exit_criteria as Record<string, boolean> | null) ?? {};

  return (
    <div className="card">
      <div className="card-h">
        <FlagChip flag={c.flag} />
        <span style={{ fontWeight: 600 }}>{c.entity}</span>
        <span className="mono muted" style={{ fontSize: 11 }}>
          {c.id}
        </span>
        <StatusPill status={c.status} />
        <span className="right">
          <span className="muted" style={{ fontSize: 11.5 }}>
            Closure requested by {c.owner?.name ?? c.owner_id} on{" "}
            {c.closure_requested_on?.slice(0, 10) ?? c.updated_at?.slice(0, 10)}
          </span>
        </span>
      </div>
      <div className="card-b">
        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div>
            <div
              className="muted"
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Exposure at request
            </div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
              {formatMoney(c.exposure)}
            </div>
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
              Current PD
            </div>
            <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>
              {c.pd_rating}
            </div>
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
              On watch since
            </div>
            <div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
              {c.since_date}
            </div>
          </div>
        </div>

        <div className="section-title" style={{ margin: "0 0 8px" }}>
          Case Owner&apos;s justification
        </div>
        <p
          style={{
            margin: 0,
            padding: 12,
            background: "var(--surface-2)",
            border: "1px solid var(--line)",
            borderRadius: 6,
            lineHeight: 1.6,
            fontSize: 13,
            whiteSpace: "pre-wrap",
          }}
        >
          {c.closure_justification ?? "—"}
        </p>

        <div className="section-title">
          Exit criteria attested by case owner
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            padding: "0 0 6px",
          }}
        >
          {checks.map((ck) => {
            const ok = !!exit[ck.id];
            return (
              <div
                key={ck.id}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  padding: "6px 10px",
                  border: "1px solid var(--line)",
                  borderRadius: 4,
                  background: ok ? "var(--ok-bg)" : "var(--severe-bg)",
                  fontSize: 12.5,
                }}
              >
                <span
                  style={{
                    fontWeight: 600,
                    color: ok ? "var(--ok)" : "var(--severe)",
                  }}
                >
                  {ok ? "✓" : "✗"}
                </span>
                <span style={{ flex: 1 }}>{ck.label}</span>
                <span className="muted" style={{ fontSize: 11 }}>
                  {ok ? "confirmed" : "not confirmed"}
                </span>
              </div>
            );
          })}
        </div>

        <div
          className="muted"
          style={{ marginTop: 12, fontSize: 11.5, fontStyle: "italic" }}
        >
          Approving will close the case and lock it as read-only. Declining
          returns it to Approved &amp; Active and logs your reason in the audit
          trail.
        </div>
      </div>
    </div>
  );
}
