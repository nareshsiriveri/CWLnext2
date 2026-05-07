// Summary Dashboard — personal & role-based
const { useState: useDS } = React;

function Dashboard({ go, role, cases }) {
  const my = cases.filter(c => c.owner.includes("Marlow"));
  const drafts  = my.filter(c => c.status === "draft");
  const reworks = my.filter(c => c.status === "rework");
  const upd     = my.filter(c => c.status === "update-req");
  const mrDue   = my.filter(c => isMRDueOrOverdue(c));
  const mrOverdue = my.filter(c => getMonthlyReview(c).status === "overdue");
  const approverQueue = cases.filter(c => c.status === "pending");
  const closureQueue = cases.filter(c => c.status === "closure-pending");

  const flagSeg = ["green","amber","orange","red"].map(f => ({
    color: `var(--${f === "amber" ? "warn" : f === "orange" ? "high" : f === "red" ? "severe" : "ok"})`,
    label: FLAGS[f].label,
    value: cases.filter(c => c.flag === f).length,
  }));

  const totalExposure = cases.reduce((s, c) => s + c.exposure, 0);

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Good afternoon, R. Marlow</h1>
          <div className="page-h-sub">{cases.length.toLocaleString()} active cases across your portfolio · {role === "approver" ? "Approver view" : "Case Owner view"}</div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <button className="btn btn-ghost">Export snapshot</button>
          <button className="btn btn-accent" onClick={() => go("new")}>+ Open New Case</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpis">
        <div className="kpi-card">
          <div className="label">Active Cases</div>
          <div className="value">{cases.length.toLocaleString()}<span className="delta up">+2</span></div>
          <div className="meta">vs. last week</div>
        </div>
        <div className="kpi-card">
          <div className="label">Total Exposure</div>
          <div className="value">{fmtMoney(totalExposure)}</div>
          <div className="meta">across all watchlist cases</div>
        </div>
        <div className="kpi-card">
          <div className="label">Pending Your Approval</div>
          <div className="value" style={{ color: approverQueue.length ? "var(--accent)" : "var(--ink)" }}>{approverQueue.length + closureQueue.length}</div>
          <div className="meta">{approverQueue.length} new · {closureQueue.length} closure {closureQueue.length === 1 ? "request" : "requests"}</div>
        </div>
        <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => go("monthly")}>
          <div className="label">Monthly Reviews Due</div>
          <div className="value" style={{ color: mrOverdue.length ? "var(--severe)" : mrDue.length ? "var(--warn-ink)" : "var(--ink)" }}>
            {mrDue.length}
            {mrOverdue.length > 0 && <span className="delta" style={{ color: "var(--severe)", fontSize: 12 }}>{mrOverdue.length} overdue</span>}
          </div>
          <div className="meta">period {CURRENT_MONTH} · deadline 2026-05-04</div>
        </div>
      </div>

      {/* Stats row — moved up to sit directly after KPIs */}
      <div className="grid-3" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="card-h">Flag Distribution</div>
          <div className="card-b row" style={{ gap: 24, alignItems: "center" }}>
            <Donut segments={flagSeg} />
            <div className="col-stack" style={{ gap: 6, flex: 1 }}>
              {flagSeg.map(s => (
                <div key={s.label} className="row" style={{ fontSize: 12 }}>
                  <span className="flag-dot" style={{ background: s.color }} />
                  <span style={{ flex: 1 }}>{s.label}</span>
                  <span className="mono">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-h">New Cases — Trailing 8 Weeks</div>
          <div className="card-b">
            <BarChart data={[
              { label: "W12", value: 2 }, { label: "W13", value: 4 }, { label: "W14", value: 3 },
              { label: "W15", value: 6 }, { label: "W16", value: 5 }, { label: "W17", value: 7 },
              { label: "W18", value: 4 }, { label: "W19", value: 9 },
            ]} />
          </div>
        </div>
        <div className="card">
          <div className="card-h">Avg Resolution Time (days)</div>
          <div className="card-b" style={{ position: "relative" }}>
            <div style={{ fontSize: 28, fontWeight: 600, fontFamily: "var(--mono)", letterSpacing: "-0.02em" }}>
              42<span style={{ fontSize: 14, color: "var(--ok)", marginLeft: 8 }}>↓ 6d</span>
            </div>
            <div className="muted" style={{ fontSize: 11.5, marginBottom: 6 }}>vs. trailing quarter</div>
            <Spark data={[58, 54, 51, 49, 47, 44, 43, 42]} />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 18 }}>
        {/* My To-Dos */}
        <div className="card">
          <div className="card-h">
            My To-Do List
            <span className="h-sub">{drafts.length + reworks.length + upd.length + mrDue.length} items</span>
          </div>
          <div style={{ padding: "0" }}>
            <ToDoSection title="Monthly Review Due" badge="status-update-req" items={mrDue} go={go} hint="Mandatory monthly cycle — submit before 2026-05-04" target="monthly" />
            <ToDoSection title="Draft" badge="status-draft" items={drafts} go={go} hint="Continue authoring" />
            <ToDoSection title="Rework" badge="status-rework" items={reworks} go={go} hint="Approver returned for changes" />
            <ToDoSection title="Update Required" badge="status-update-req" items={upd} go={go} hint="Quarterly review due" />
            {drafts.length + reworks.length + upd.length + mrDue.length === 0 && (
              <div style={{ padding: 24, textAlign: "center", color: "var(--ink-3)" }}>You're all caught up.</div>
            )}
          </div>
        </div>

        {/* Approver To-Do */}
        <div className="card">
          <div className="card-h">
            Approver To-Do
            <span className="h-sub">For S. Chen, Head of Credit Risk</span>
          </div>
          <div>
            {approverQueue.length === 0 && <div style={{ padding: 24, textAlign: "center", color: "var(--ink-3)" }}>No pending reviews.</div>}
            {approverQueue.map(c => (
              <div key={c.id} className="row" style={{ padding: "10px 16px", borderTop: "1px solid var(--line)", gap: 12 }}>
                <FlagChip f={c.flag} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{c.entity}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-2)" }} className="mono">{c.id} · {c.reason}</div>
                </div>
                <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-2)" }}>{fmtMoney(c.exposure)}</div>
                <button className="btn btn-ghost" onClick={() => { window.__activeCase = c.id; go("review"); }}>Review →</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToDoSection({ title, badge, items, go, hint, target }) {
  if (items.length === 0) return null;
  return (
    <div>
      <div className="row" style={{ padding: "10px 16px", borderTop: "1px solid var(--line)", background: "var(--surface-2)" }}>
        <span className={`status-pill ${badge}`}>{title}</span>
        <span className="muted" style={{ fontSize: 11.5 }}>{hint}</span>
        <span className="right mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>{items.length}</span>
      </div>
      {items.slice(0, 6).map(c => (
        <div key={c.id} className="row" style={{ padding: "8px 16px", borderTop: "1px solid var(--line)", gap: 12 }}>
          <FlagChip f={c.flag} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{c.entity}</div>
            <div className="mono muted" style={{ fontSize: 11 }}>{c.id} · {c.reason}</div>
          </div>
          <button className="btn btn-ghost" onClick={() => { window.__activeCase = c.id; go(target || "case"); }}>
            {target === "monthly" ? "Review" : "Open"}
          </button>
        </div>
      ))}
      {items.length > 6 && (
        <div className="row" style={{ padding: "8px 16px", borderTop: "1px solid var(--line)", justifyContent: "center" }}>
          <button className="btn btn-ghost" onClick={() => go(target || "list")} style={{ fontSize: 11.5 }}>
            +{items.length - 6} more →
          </button>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Dashboard });
