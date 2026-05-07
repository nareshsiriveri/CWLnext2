// Monthly Review — User Story 3
// Case Owner performs mandatory monthly review of active Watchlist cases.
// Trend indicator + financial commentary + risk trend assessment required.
const { useState: useMR, useMemo: useMRM } = React;

// ─── Trend Indicator ──────────────────────────────────────────────
function TrendBadge({ trend }) {
  if (!trend) return <span className="muted">—</span>;
  const m = MR_TREND[trend];
  const color = trend === "improving" ? "var(--ok)" : trend === "deteriorating" ? "var(--severe)" : "var(--ink-2)";
  return (
    <span className="chip" style={{ background: "transparent", border: `1px solid ${color}`, color }}>
      <span style={{ marginRight: 4 }}>{m.icon}</span>{m.label}
    </span>
  );
}

function MRStatusPill({ status }) {
  const m = MR_STATUS[status]; if (!m) return null;
  return <span className={`status-pill ${m.cls}`}>{m.label}</span>;
}

// ─── List Page ────────────────────────────────────────────────────
function MonthlyReviewQueue({ go, cases, setCases, role }) {
  const [tab, setTab] = useMR("due");
  const [q, setQ] = useMR("");
  const [openCase, setOpenCase] = useMR(null);
  const [selected, setSelected] = useMR(() => new Set());
  const [bulkConfirm, setBulkConfirm] = useMR(false);
  const [bulkToast, setBulkToast] = useMR(null);

  // Scope by role: Officer sees their own; Approver sees submitted queue
  const myName = role === "approver" ? "S. Chen" : "R. Marlow";
  const scoped = useMRM(() => {
    return cases.filter(c => {
      if (!getMonthlyReview(c).required) return false;
      if (role === "approver") return true; // approvers see all
      return c.owner === myName;
    });
  }, [cases, role]);

  const buckets = useMRM(() => {
    const b = { overdue: [], due: [], submitted: [], approved: [] };
    for (const c of scoped) {
      const s = getMonthlyReview(c).status;
      if (b[s]) b[s].push(c);
    }
    return b;
  }, [scoped]);

  const items = useMRM(() => {
    let arr = buckets[tab] || [];
    if (q) {
      const ql = q.toLowerCase();
      arr = arr.filter(c =>
        c.entity.toLowerCase().includes(ql) ||
        c.id.toLowerCase().includes(ql) ||
        c.entityCode.toLowerCase().includes(ql)
      );
    }
    return arr;
  }, [buckets, tab, q]);

  const tabs = [
    { id: "overdue",   l: "Overdue",       n: buckets.overdue.length,   tone: "severe" },
    { id: "due",       l: "Due This Month", n: buckets.due.length,       tone: "warn"   },
    { id: "submitted", l: "Submitted",     n: buckets.submitted.length, tone: "accent" },
    { id: "approved",  l: "Approved",      n: buckets.approved.length,  tone: "ok"     },
  ];

  const totalActive = scoped.length;
  const completion = totalActive ? Math.round((buckets.approved.length + buckets.submitted.length) / totalActive * 100) : 0;

  // ─── Bulk select ────────────────────────────────────────
  // Bulk is only available to Case Owner on Due/Overdue tabs (rows that need a submission).
  const bulkEnabled = role !== "approver" && (tab === "due" || tab === "overdue");
  const eligibleIds = useMRM(() => bulkEnabled ? items.map(c => c.id) : [], [items, bulkEnabled]);
  const selectedInView = useMRM(() => eligibleIds.filter(id => selected.has(id)), [eligibleIds, selected]);
  const allSelected = eligibleIds.length > 0 && selectedInView.length === eligibleIds.length;
  const someSelected = selectedInView.length > 0 && !allSelected;

  // Clear selection when leaving an eligible tab or switching role
  React.useEffect(() => {
    if (!bulkEnabled && selected.size > 0) setSelected(new Set());
  }, [bulkEnabled]);

  function toggleRow(id) {
    setSelected(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }
  function toggleAll() {
    if (allSelected) {
      setSelected(prev => {
        const n = new Set(prev);
        eligibleIds.forEach(id => n.delete(id));
        return n;
      });
    } else {
      setSelected(prev => {
        const n = new Set(prev);
        eligibleIds.forEach(id => n.add(id));
        return n;
      });
    }
  }
  function clearSelection() { setSelected(new Set()); }

  function applyBulkNoUpdate() {
    const ids = Array.from(selected);
    if (!ids.length) return;
    setCases(prev => prev.map(x => {
      if (!selected.has(x.id)) return x;
      const mr0 = getMonthlyReview(x);
      if (mr0.status !== "due" && mr0.status !== "overdue") return x; // safety
      const lastTrend = mr0.history?.[mr0.history.length - 1]?.trend || "stable";
      const mr = { ...mr0 };
      mr.status = "submitted";
      mr.current = {
        month: CURRENT_MONTH,
        submittedOn: "2026-04-26",
        submittedBy: x.owner,
        approvedBy: null,
        trend: lastTrend,                   // ← trend flag UNCHANGED (carried forward)
        commentary: "No material update — bulk attestation. Position vs. prior month is unchanged; mitigation plan and exit criteria remain in force.",
        riskAssessment: "No change to risk assessment. Trend indicator carried forward from prior period.",
        outcome: "pending",
        bulk: true,                         // marker for audit
      };
      return { ...x, monthlyReview: mr, flag: x.flag }; // case flag explicitly unchanged
    }));
    setBulkToast({ count: ids.length });
    setSelected(new Set());
    setBulkConfirm(false);
    setTimeout(() => setBulkToast(null), 4500);
  }

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Monthly Reviews</h1>
          <div className="page-h-sub">
            Mandatory monthly review of active Watchlist cases · period <strong className="mono">{CURRENT_MONTH}</strong> · deadline <strong className="mono">2026-05-04</strong>
          </div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <button className="btn btn-ghost">{Icon.download} Export period summary</button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="kpis" style={{ marginBottom: 16 }}>
        <div className="kpi-card">
          <div className="label">Active Cases (in scope)</div>
          <div className="value">{totalActive.toLocaleString()}</div>
          <div className="meta">{role === "approver" ? "all owners" : "owned by you"}</div>
        </div>
        <div className="kpi-card">
          <div className="label">Overdue</div>
          <div className="value" style={{ color: "var(--severe)" }}>{buckets.overdue.length.toLocaleString()}</div>
          <div className="meta">past EoM + 2 business days</div>
        </div>
        <div className="kpi-card">
          <div className="label">Due This Month</div>
          <div className="value" style={{ color: "var(--warn-ink)" }}>{buckets.due.length.toLocaleString()}</div>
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
        <div className="row" style={{ padding: "10px 14px", gap: 12, alignItems: "center", borderBottom: "1px solid var(--line)" }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            {tabs.map(t => (
              <button key={t.id} className={`tab ${tab === t.id ? "is-on" : ""}`} onClick={() => setTab(t.id)}>
                {t.l}
                <span className={`chip tone-${t.tone}`} style={{ marginLeft: 6, fontSize: 10 }}>{t.n}</span>
              </button>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          <input className="input" style={{ width: 280 }} placeholder="Filter by entity, code or case ID…" value={q} onChange={e => setQ(e.target.value)} />
        </div>

        {/* Bulk action bar */}
        {bulkEnabled && selectedInView.length > 0 && (
          <div className="row" style={{
            padding: "10px 14px", gap: 10, alignItems: "center",
            borderBottom: "1px solid var(--line)",
            background: "var(--accent-2)", color: "var(--accent-ink)",
          }}>
            <strong style={{ fontSize: 13 }}>{selectedInView.length} selected</strong>
            <span style={{ fontSize: 12, opacity: 0.85 }}>
              · Bulk attestation will mark each as <em>submitted with no material update</em> — trend flag carried forward from prior period, case flag unchanged.
            </span>
            <span style={{ flex: 1 }} />
            <button className="btn btn-ghost" onClick={clearSelection}>Clear</button>
            <button className="btn btn-accent" onClick={() => setBulkConfirm(true)}>
              Mark as “No material update” →
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)" }}>
            {tab === "overdue" ? "No overdue reviews — nicely done." :
             tab === "due"     ? "Nothing due in this period." :
             tab === "submitted" ? "Nothing in the approver queue." :
                                 "No completed reviews yet this period."}
          </div>
        ) : (
          <table className="table">
            <thead><tr>
              {bulkEnabled && (
                <th style={{ width: 32 }}>
                  <input
                    type="checkbox"
                    aria-label="Select all eligible rows"
                    checked={allSelected}
                    ref={el => { if (el) el.indeterminate = someSelected; }}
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
            </tr></thead>
            <tbody>{items.map(c => {
              const mr = getMonthlyReview(c);
              const lastTrend = mr.history?.[mr.history.length - 1]?.trend;
              const canBulk = bulkEnabled && (mr.status === "due" || mr.status === "overdue");
              const isSel = selected.has(c.id);
              return (
                <tr key={c.id} style={isSel ? { background: "color-mix(in oklch, var(--accent) 6%, transparent)" } : undefined}>
                  {bulkEnabled && (
                    <td onClick={e => e.stopPropagation()}>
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
                  <td><FlagChip f={c.flag} /></td>
                  <td>
                    <div className="mono muted" style={{ fontSize: 10.5 }}>{c.group}</div>
                    <div style={{ fontWeight: 500 }}>{c.entity}</div>
                  </td>
                  <td className="mono">{c.id}</td>
                  <td><TrendBadge trend={lastTrend} /></td>
                  <td><MRStatusPill status={mr.status} /></td>
                  <td>{c.owner}</td>
                  <td className="mono" style={{ fontSize: 11.5, color: mr.status === "overdue" ? "var(--severe)" : "var(--ink-2)" }}>{mr.dueDate || "—"}</td>
                  <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(c.exposure)}</td>
                  <td>
                    {(mr.status === "due" || mr.status === "overdue") && role !== "approver" ? (
                      <button className="btn btn-accent" onClick={() => setOpenCase(c)}>Start review</button>
                    ) : mr.status === "submitted" && role === "approver" ? (
                      <button className="btn btn-accent" onClick={() => setOpenCase(c)}>Review →</button>
                    ) : (
                      <button className="btn btn-ghost" onClick={() => setOpenCase(c)}>View</button>
                    )}
                  </td>
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </div>

      {openCase && (
        <MonthlyReviewModal
          c={openCase}
          role={role}
          onClose={() => setOpenCase(null)}
          onSubmit={(payload) => {
            setCases(prev => prev.map(x => {
              if (x.id !== openCase.id) return x;
              const mr = { ...getMonthlyReview(x) };
              mr.status = "submitted";
              mr.current = {
                month: CURRENT_MONTH,
                submittedOn: "2026-04-26",
                submittedBy: x.owner, approvedBy: null,
                trend: payload.trend,
                commentary: payload.commentary,
                riskAssessment: payload.riskAssessment,
                outcome: "pending",
              };
              return { ...x, monthlyReview: mr };
            }));
            setOpenCase(null);
          }}
        />
      )}

      {/* Bulk confirmation modal */}
      {bulkConfirm && (
        <div className="modal-backdrop" onClick={() => setBulkConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ width: "min(560px, 96vw)" }}>
            <div className="modal-h">
              <div>
                <div className="muted mono" style={{ fontSize: 11 }}>Bulk monthly review · {CURRENT_MONTH}</div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>Mark {selectedInView.length} case{selectedInView.length === 1 ? "" : "s"} as “No material update”</div>
              </div>
              <span style={{ flex: 1 }} />
              <button className="btn btn-ghost" onClick={() => setBulkConfirm(false)}>✕</button>
            </div>
            <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55 }}>
                You are attesting there is <strong>no material update</strong> for the selected cases this period. For each:
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.7 }}>
                <li>Status moves to <strong>Submitted</strong> for approver confirmation.</li>
                <li>Trend indicator is <strong>carried forward unchanged</strong> from the prior period.</li>
                <li>Case <strong>flag remains unchanged</strong>.</li>
                <li>Commentary records this as a bulk attestation (auditable).</li>
              </ul>
              <div style={{ padding: 12, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 6, maxHeight: 180, overflow: "auto" }}>
                {selectedInView.map(id => {
                  const cs = items.find(c => c.id === id);
                  if (!cs) return null;
                  const lt = getMonthlyReview(cs).history?.[getMonthlyReview(cs).history.length - 1]?.trend;
                  return (
                    <div key={id} className="row" style={{ gap: 8, padding: "3px 0", fontSize: 12, alignItems: "center" }}>
                      <span className="mono muted" style={{ width: 84 }}>{cs.id}</span>
                      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cs.entity}</span>
                      <TrendBadge trend={lt} />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="modal-f">
              <span style={{ flex: 1 }} />
              <button className="btn btn-ghost" onClick={() => setBulkConfirm(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={applyBulkNoUpdate}>Confirm bulk attestation</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {bulkToast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 60,
          padding: "12px 16px", background: "var(--ink)", color: "var(--surface)",
          borderRadius: 8, boxShadow: "0 8px 24px rgba(0,0,0,.18)", fontSize: 13,
        }}>
          ✓ {bulkToast.count} case{bulkToast.count === 1 ? "" : "s"} marked “No material update” — trend flags carried forward.
        </div>
      )}
    </div>
  );
}

// ─── Form Modal ───────────────────────────────────────────────────
function MonthlyReviewModal({ c, role, onClose, onSubmit }) {
  const mr = getMonthlyReview(c);
  const isReadOnly = mr.status === "approved" || mr.status === "submitted" || role === "approver";
  const existing = mr.current;
  const [trend, setTrend] = useMR(existing?.trend || "stable");
  const [commentary, setCommentary] = useMR(existing?.commentary || "");
  const [riskAssessment, setRiskAssessment] = useMR(existing?.riskAssessment || "");
  const [confirm, setConfirm] = useMR(false);

  const valid = commentary.trim().length >= 40 && riskAssessment.trim().length >= 30 && trend && confirm;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ width: "min(880px, 96vw)", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
        <div className="modal-h">
          <div>
            <div className="muted mono" style={{ fontSize: 11 }}>Monthly Review · {CURRENT_MONTH}</div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>{c.entity}</div>
            <div className="muted mono" style={{ fontSize: 11 }}>{c.id} · {c.group} · {c.entityCode}</div>
          </div>
          <span style={{ flex: 1 }} />
          <MRStatusPill status={mr.status} />
          <button className="btn btn-ghost" onClick={onClose} style={{ marginLeft: 8 }}>✕</button>
        </div>

        <div style={{ overflow: "auto", padding: "16px 20px" }}>
          {/* Snapshot */}
          <div className="card" style={{ background: "var(--surface-2)", marginBottom: 16 }}>
            <div className="card-b" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              <div><div className="muted" style={{ fontSize: 10.5 }}>Exposure</div><div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>{fmtMoney(c.exposure)}</div></div>
              <div><div className="muted" style={{ fontSize: 10.5 }}>PD Rating</div><div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>{c.pdRating}</div></div>
              <div><div className="muted" style={{ fontSize: 10.5 }}>DPD</div><div className="mono" style={{ fontSize: 14, fontWeight: 600, color: c.dpd >= 30 ? "var(--severe)" : c.dpd > 0 ? "var(--warn-ink)" : "var(--ink)" }}>{c.dpd} d</div></div>
              <div><div className="muted" style={{ fontSize: 10.5 }}>LTV</div><div className="mono" style={{ fontSize: 14, fontWeight: 600 }}>{c.ltv}%</div></div>
            </div>
          </div>

          {/* Trend */}
          <div className="section-title" style={{ marginTop: 0 }}>Risk Trend Indicator <span style={{ color: "var(--severe)" }}>*</span></div>
          <div className="row" style={{ gap: 8, marginBottom: 18 }}>
            {Object.entries(MR_TREND).map(([k, m]) => {
              const sel = trend === k;
              const color = k === "improving" ? "var(--ok)" : k === "deteriorating" ? "var(--severe)" : "var(--ink-2)";
              return (
                <button key={k} className="trend-pick"
                  disabled={isReadOnly}
                  onClick={() => !isReadOnly && setTrend(k)}
                  style={{
                    flex: 1, padding: "12px 14px", border: `1.5px solid ${sel ? color : "var(--line)"}`,
                    background: sel ? `color-mix(in oklch, ${color} 8%, transparent)` : "var(--surface)",
                    borderRadius: 8, textAlign: "left", cursor: isReadOnly ? "default" : "pointer",
                    transition: "all 0.12s ease",
                  }}>
                  <div className="row" style={{ gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 18, color, fontWeight: 700 }}>{m.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{m.label}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 11.5 }}>
                    {k === "improving" && "Trend metrics moved favourably vs. prior month."}
                    {k === "stable" && "No material change vs. prior month."}
                    {k === "deteriorating" && "Trend metrics weakened vs. prior month."}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Financial commentary */}
          <label className="f" style={{ marginBottom: 16 }}>
            <span style={{ fontWeight: 500 }}>Financial Commentary <span style={{ color: "var(--severe)" }}>*</span></span>
            <span className="muted" style={{ fontSize: 11, marginLeft: 6 }}>Latest financials, covenant headroom, liquidity, key drivers (min. 40 chars)</span>
            <textarea className="input" rows={5} disabled={isReadOnly}
              value={commentary} onChange={e => setCommentary(e.target.value)}
              placeholder="e.g. Q1 EBITDA $42M (-12% YoY) on softer volumes; net leverage at 4.1x vs covenant 4.5x; RCF utilization 78%. Receivables aging stable…" />
            <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>{commentary.length} chars</div>
          </label>

          {/* Risk trend assessment */}
          <label className="f" style={{ marginBottom: 16 }}>
            <span style={{ fontWeight: 500 }}>Risk Trend Assessment <span style={{ color: "var(--severe)" }}>*</span></span>
            <span className="muted" style={{ fontSize: 11, marginLeft: 6 }}>Recommended actions, flag colour review, escalation triggers (min. 30 chars)</span>
            <textarea className="input" rows={4} disabled={isReadOnly}
              value={riskAssessment} onChange={e => setRiskAssessment(e.target.value)}
              placeholder="e.g. Maintain amber flag; no change to PD/LGD inputs. Recommend escalation to high if leverage breaches 4.4x next quarter…" />
            <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>{riskAssessment.length} chars</div>
          </label>

          {/* Attachments */}
          <div className="row" style={{ gap: 10, marginBottom: 12 }}>
            <button className="btn btn-ghost" disabled={isReadOnly}>{Icon.upload || "📎"} Attach financials / model</button>
            <span className="muted" style={{ fontSize: 11 }}>Optional — links to financial spreads or rating model snapshot.</span>
          </div>

          {/* Confirmation */}
          {!isReadOnly && (
            <label className="row" style={{ gap: 8, padding: "12px 14px", border: "1px solid var(--line)", borderRadius: 8, background: "var(--surface-2)", cursor: "pointer" }}>
              <input type="checkbox" checked={confirm} onChange={e => setConfirm(e.target.checked)} />
              <span style={{ fontSize: 12.5 }}>
                I confirm the financial information and risk trend assessment above reflect the most current available data, and have been reviewed against the case's mitigation plan.
              </span>
            </label>
          )}

          {/* History */}
          <div className="section-title" style={{ marginTop: 22 }}>Review History</div>
          <table className="table">
            <thead><tr><th>Period</th><th>Trend</th><th>Submitted</th><th>By</th><th>Approved by</th><th>Outcome</th></tr></thead>
            <tbody>
              {[...mr.history].reverse().map(h => (
                <tr key={h.month}>
                  <td className="mono">{h.month}</td>
                  <td><TrendBadge trend={h.trend} /></td>
                  <td className="mono" style={{ fontSize: 11.5 }}>{h.submittedOn}</td>
                  <td>{h.submittedBy}</td>
                  <td>{h.approvedBy || <span className="muted">—</span>}</td>
                  <td><span className={`chip tone-${h.outcome === "approved" ? "ok" : "warn"}`}>{h.outcome}</span></td>
                </tr>
              ))}
              {mr.history.length === 0 && (
                <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 20 }}>No prior reviews on file.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="modal-f">
          <span className="muted" style={{ fontSize: 11.5 }}>
            Deadline <span className="mono">{mr.dueDate}</span> · regulatory requirement
          </span>
          <span style={{ flex: 1 }} />
          <button className="btn btn-ghost" onClick={onClose}>{isReadOnly ? "Close" : "Save draft"}</button>
          {!isReadOnly && (
            <button className="btn btn-accent" disabled={!valid}
              onClick={() => onSubmit({ trend, commentary, riskAssessment })}>
              Submit for confirmation
            </button>
          )}
          {role === "approver" && mr.status === "submitted" && (
            <button className="btn btn-accent">Confirm review</button>
          )}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MonthlyReviewQueue, MonthlyReviewModal, TrendBadge, MRStatusPill });
