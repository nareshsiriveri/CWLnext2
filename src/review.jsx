// Review Screen — approver gallery for both new-case approvals and closure requests
const { useState: useRS } = React;

function Review({ go, cases, setCases }) {
  const newQueue = cases.filter(c => c.status === "pending");
  const closureQueue = cases.filter(c => c.status === "closure-pending");
  const [tab, setTab] = useRS(window.__reviewTab || (newQueue.length === 0 && closureQueue.length > 0 ? "closure" : "new"));
  const queue = tab === "closure" ? closureQueue : newQueue;
  const [activeId, setActiveId] = useRS(window.__activeCase || queue[0]?.id);
  const c = queue.find(x => x.id === activeId) || queue[0];
  const [comment, setComment] = useRS("");

  React.useEffect(() => { setActiveId(queue[0]?.id); setComment(""); }, [tab]);

  function decide(status) {
    const today = new Date().toISOString().slice(0,10);
    const ts = today + " " + new Date().toTimeString().slice(0,5);
    const approverName = "S. Chen";
    const isScopeChange = !!c.pendingScopeChange && (
      (c.pendingScopeChange.additions || []).length > 0 ||
      (c.pendingScopeChange.exclusions || []).length > 0
    );
    setCases(cases.map(x => {
      if (x.id !== c.id) return x;
      // ── Standard new-case approval (no pending scope change) ──
      if (!isScopeChange) {
        return { ...x, status, lastUpdate: today };
      }

      // ── Scope-change decision: apply additions/exclusions or revert ──
      const psc = x.pendingScopeChange || {};
      const before = psc.beforeState || {
        cascade: !!x.cascade,
        selectedFacilityIds: Array.isArray(x.selectedFacilityIds) ? [...x.selectedFacilityIds] : [],
      };
      const scopeHistory = Array.isArray(x.scopeHistory) ? [...x.scopeHistory] : [];
      const adds = psc.additions || [];
      const rems = psc.exclusions || [];

      if (status === "approved") {
        // Apply changes to selectedFacilityIds
        const set = new Set(before.selectedFacilityIds);
        adds.forEach(a => set.add(a.facId));
        rems.forEach(r => set.delete(r.facId));
        const afterIds = Array.from(set);
        scopeHistory.push({
          ts, decision: "approved", decidedBy: approverName, decisionNote: comment.trim() || null,
          requestedBy: psc.requestedBy || x.owner,
          requestedOn: psc.requestedOn || x.lastUpdate,
          submittedOn: psc.submittedOn || x.lastUpdate,
          additions: adds, exclusions: rems,
          before, after: { cascade: before.cascade, selectedFacilityIds: afterIds },
        });
        return {
          ...x,
          status: "approved",          // case returns to active
          lastUpdate: today,
          selectedFacilityIds: afterIds,
          pendingScopeChange: null,
          scopeHistory,
        };
      }
      // declined / rework → leave scope as-is, clear pending, log audit
      scopeHistory.push({
        ts, decision: status === "declined" ? "declined" : "rework",
        decidedBy: approverName, decisionNote: comment.trim() || null,
        requestedBy: psc.requestedBy || x.owner,
        requestedOn: psc.requestedOn || x.lastUpdate,
        submittedOn: psc.submittedOn || x.lastUpdate,
        additions: adds, exclusions: rems,
        before, after: before,           // unchanged
      });
      return {
        ...x,
        status: "approved",              // case is still active; only the change was rejected
        lastUpdate: today,
        pendingScopeChange: null,
        scopeHistory,
      };
    }));
    setComment("");
    const next = queue.filter(x => x.id !== c.id)[0];
    if (next) setActiveId(next.id);
    else go("dash");
  }

  function decideClosure(approve) {
    const today = new Date().toISOString().slice(0,10);
    setCases(cases.map(x => {
      if (x.id !== c.id) return x;
      const cr = { ...(x.closureRequest || {}), decision: approve ? "approved" : "declined", decisionBy: "S. Chen", decisionOn: today, decisionNote: comment.trim() };
      return { ...x, status: approve ? "closed" : "approved", lastUpdate: today, closureRequest: cr };
    }));
    setComment("");
    const next = queue.filter(x => x.id !== c.id)[0];
    if (next) setActiveId(next.id);
    else go("dash");
  }

  if (newQueue.length === 0 && closureQueue.length === 0) {
    return (
      <div className="page">
        <div className="page-h"><div><h1 className="page-h-title">Review Queue</h1><div className="page-h-sub">No cases pending approval.</div></div></div>
        <div className="card"><div className="card-b" style={{ textAlign: "center", padding: 56, color: "var(--ink-3)" }}>You're all caught up.</div></div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Review Queue</h1>
          <div className="page-h-sub">{newQueue.length + closureQueue.length} pending · SLA 2 business days</div>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 14 }}>
        <button className={`tab ${tab === "new" ? "is-on" : ""}`} onClick={() => setTab("new")}>
          New / Update Approvals <span className="chip" style={{ marginLeft: 6, padding: "1px 7px", fontSize: 10.5 }}>{newQueue.length}</span>
        </button>
        <button className={`tab ${tab === "closure" ? "is-on" : ""}`} onClick={() => setTab("closure")}>
          Closure Requests <span className="chip" style={{ marginLeft: 6, padding: "1px 7px", fontSize: 10.5 }}>{closureQueue.length}</span>
        </button>
      </div>

      {!c ? (
        <div className="card"><div className="card-b" style={{ textAlign: "center", padding: 56, color: "var(--ink-3)" }}>No items in this queue.</div></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 16 }}>
          {/* Action gallery */}
          <div className="col-stack" style={{ gap: 10 }}>
            <div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
              {tab === "closure" ? "Closure Requests" : "Pending Cases"}
            </div>
            {queue.map(q => (
              <div key={q.id} className={`case-tile ${q.id === c.id ? "is-active" : ""}`} onClick={() => setActiveId(q.id)}>
                <div className="topline">
                  <FlagChip f={q.flag} />
                  <span className="name" style={{ flex: 1, fontSize: 13 }}>{q.entity}</span>
                  <span className="id">{q.id}</span>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <span className="chip">{tab === "closure" ? "Closure" : q.reason}</span>
                  <span className="chip mono right">{fmtMoney(q.exposure)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right pane */}
          <div className="col-stack">
            {tab === "closure" ? <ClosureReviewPane c={c} /> : <NewCaseReviewPane c={c} />}

            <div className="card">
              <div className="card-h">Decision</div>
              <div className="card-b col-stack">
                {tab === "closure" ? (
                  <>
                    <label className="f">
                      <span className="row">
                        Decision note <span className="muted" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>(required to decline)</span>
                      </span>
                      <textarea className="textarea" rows="3" value={comment} onChange={e => setComment(e.target.value)} placeholder="Confirm exit conditions or explain why closure is declined…" />
                    </label>
                    <div className="row" style={{ gap: 8, justifyContent: "flex-end" }}>
                      <button className="btn btn-danger" disabled={!comment.trim()} onClick={() => decideClosure(false)}>Decline closure — case stays active</button>
                      <button className="btn btn-success" onClick={() => decideClosure(true)}>Approve closure</button>
                    </div>
                    <div className="muted" style={{ fontSize: 11, textAlign: "right" }}>
                      Approval makes the case read-only · Decline returns it to Approved & Active with the reason logged in the audit trail.
                    </div>
                  </>
                ) : (
                  <>
                    <label className="f">Comment (required for Rework / Decline)
                      <textarea className="textarea" rows="3" value={comment} onChange={e => setComment(e.target.value)} placeholder="Approval rationale or required changes…" />
                    </label>
                    <div className="row" style={{ gap: 8, justifyContent: "flex-end" }}>
                      <button className="btn btn-danger" disabled={!comment.trim()} onClick={() => decide("declined")}>Decline</button>
                      <button className="btn btn-warn" disabled={!comment.trim()} onClick={() => decide("rework")}>Send for Rework</button>
                      <button className="btn btn-success" onClick={() => decide("approved")}>Approve</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NewCaseReviewPane({ c }) {
  const psc = c.pendingScopeChange;
  const isScopeChange = !!psc && (psc.additions?.length || psc.exclusions?.length);
  return (
    <div className="card">
      <div className="card-h">
        <FlagChip f={c.flag} />
        <span style={{ fontWeight: 600 }}>{c.entity}</span>
        <span className="mono muted" style={{ fontSize: 11 }}>{c.id}</span>
        <StatusPill s={c.status} />
        {isScopeChange && <span className="chip tone-warn">Scope change</span>}
        <span className="right">
          <span className="muted" style={{ fontSize: 11.5 }}>
            {isScopeChange ? `Scope change requested by ${psc.requestedBy || c.owner} on ${psc.requestedOn || c.lastUpdate}` : `Submitted by ${c.owner} on ${c.lastUpdate}`}
          </span>
        </span>
      </div>
      <div className="card-b">
        {isScopeChange && (
          <div style={{ marginBottom: 16, padding: 12, background: "var(--warn-bg)", border: "1px solid var(--warn-line, var(--line))", borderLeft: "3px solid var(--warn)", borderRadius: 6 }}>
            <div className="section-title" style={{ marginTop: 0, color: "var(--warn-ink)" }}>Proposed scope change</div>
            {(psc.additions || []).length > 0 && (
              <>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ok-ink, var(--ok))", marginBottom: 4 }}>+ Add to scope</div>
                {psc.additions.map(a => (
                  <div key={"a-" + a.facId} style={{ padding: "8px 10px", background: "var(--surface)", borderRadius: 4, marginBottom: 6, borderLeft: "3px solid var(--ok)" }}>
                    <div className="row" style={{ gap: 8 }}><span style={{ fontWeight: 600 }}>{a.name}</span><span className="mono muted" style={{ fontSize: 11 }}>{a.facId}</span></div>
                    <div style={{ fontSize: 12, marginTop: 4, color: "var(--ink-2)", lineHeight: 1.5 }}>{a.rationale}</div>
                  </div>
                ))}
              </>
            )}
            {(psc.exclusions || []).length > 0 && (
              <>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--severe)", marginBottom: 4, marginTop: (psc.additions||[]).length ? 10 : 0 }}>− Remove from scope</div>
                {psc.exclusions.map(r => (
                  <div key={"r-" + r.facId} style={{ padding: "8px 10px", background: "var(--surface)", borderRadius: 4, marginBottom: 6, borderLeft: "3px solid var(--severe)" }}>
                    <div className="row" style={{ gap: 8 }}><span style={{ fontWeight: 600 }}>{r.name}</span><span className="mono muted" style={{ fontSize: 11 }}>{r.facId}</span></div>
                    <div style={{ fontSize: 12, marginTop: 4, color: "var(--ink-2)", lineHeight: 1.5 }}>{r.rationale}</div>
                  </div>
                ))}
              </>
            )}
            <div className="muted" style={{ fontSize: 11, marginTop: 8, fontStyle: "italic" }}>
              Approving will apply the change to the active case. Declining returns the case to its prior scope and logs your reason.
            </div>
          </div>
        )}
        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div><div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Exposure</div><div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>{fmtMoney(c.exposure)}</div></div>
          <div><div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>PD Rating</div><div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>{c.pdRating}</div></div>
          <div><div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>DPD</div><div className="mono" style={{ fontSize: 18, fontWeight: 600, color: c.dpd > 30 ? "var(--severe)" : c.dpd > 0 ? "var(--warn-ink)" : "var(--ink)" }}>{c.dpd}</div></div>
        </div>
        <div className="section-title" style={{ margin: "0 0 8px" }}>Background Rationale</div>
        <p style={{ margin: 0, padding: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, lineHeight: 1.6, fontSize: 13 }}>
          {c.entity} placed on watch on {c.sinceDate} due to {c.reason.toLowerCase()}. Latest financial reporting indicates deterioration in covenant headroom and increasing reliance on RCF drawdowns. Independent advisor engaged to validate the 13-week cash flow.
        </p>
        <div className="section-title">Mitigation & Remediation</div>
        <pre style={{ margin: 0, padding: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, whiteSpace: "pre-wrap", fontFamily: "var(--font)", fontSize: 13, lineHeight: 1.6 }}>
{`1. Tightened reporting cadence — weekly liquidity, monthly covenant
2. Standstill on incremental drawings under the RCF
3. Negotiating covenant reset with 75bps margin step-up
4. Pursuing additional collateral`}
        </pre>
        <div className="section-title">Risk Outlook</div>
        <p style={{ margin: 0, padding: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, lineHeight: 1.6, fontSize: 13 }}>
          Stabilizing in the near term subject to covenant amendment by end-Q2. Medium-term outlook hinges on sector pricing.
        </p>
        <div className="muted" style={{ marginTop: 12, fontSize: 11.5, fontStyle: "italic" }}>Read-only review. Open the case to make changes.</div>
      </div>
    </div>
  );
}

function ClosureReviewPane({ c }) {
  const cr = c.closureRequest || {};
  const facs = facilitiesForCase ? facilitiesForCase(c) : [];
  const totalDrawn = facs.reduce((s, f) => s + (f.drawn || 0), 0);
  const checks = [
    { id: "covenant", label: "No covenant breach in last 3 monthly reviews" },
    { id: "liquidity", label: "Liquidity headroom restored above policy threshold" },
    { id: "ratings", label: "PD rating stable or improved over last 90 days" },
    { id: "dpd", label: "Days-past-due at zero across all in-scope facilities" },
    { id: "rmSignoff", label: "Relationship Manager confirmed normalized relationship" },
  ];
  const exit = cr.exitCriteria || {};
  return (
    <div className="card">
      <div className="card-h">
        <FlagChip f={c.flag} />
        <span style={{ fontWeight: 600 }}>{c.entity}</span>
        <span className="mono muted" style={{ fontSize: 11 }}>{c.id}</span>
        <StatusPill s={c.status} />
        <span className="right">
          <span className="muted" style={{ fontSize: 11.5 }}>Closure requested by {cr.requestedBy || c.owner} on {cr.requestedOn || c.lastUpdate}</span>
        </span>
      </div>
      <div className="card-b">
        <div className="grid-3" style={{ marginBottom: 14 }}>
          <div><div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Exposure at request</div><div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>{fmtMoney(totalDrawn || c.exposure)}</div></div>
          <div><div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Current PD</div><div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>{c.pdRating}</div></div>
          <div><div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>On watch since</div><div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>{c.sinceDate}</div></div>
        </div>

        <div className="section-title" style={{ margin: "0 0 8px" }}>Case Owner's justification</div>
        <p style={{ margin: 0, padding: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, lineHeight: 1.6, fontSize: 13, whiteSpace: "pre-wrap" }}>
          {cr.justification || "—"}
        </p>

        <div className="section-title">Exit criteria attested by case owner</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "0 0 6px" }}>
          {checks.map(ck => {
            const ok = !!exit[ck.id];
            return (
              <div key={ck.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 4, background: ok ? "var(--ok-bg)" : "var(--severe-bg)", fontSize: 12.5 }}>
                <span style={{ fontWeight: 600, color: ok ? "var(--ok)" : "var(--severe)" }}>{ok ? "✓" : "✗"}</span>
                <span style={{ flex: 1 }}>{ck.label}</span>
                <span className="muted" style={{ fontSize: 11 }}>{ok ? "confirmed" : "not confirmed"}</span>
              </div>
            );
          })}
        </div>

        {cr.lastReview && (
          <>
            <div className="section-title">Last monthly review summary</div>
            <p style={{ margin: 0, padding: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, lineHeight: 1.6, fontSize: 13 }}>{cr.lastReview}</p>
          </>
        )}

        <div className="muted" style={{ marginTop: 12, fontSize: 11.5, fontStyle: "italic" }}>
          Approving will close the case and lock it as read-only. Declining returns it to Approved &amp; Active and logs your reason in the audit trail.
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Review });
