// MI & Reporting + Admin & Master Data
const { useState: useMS } = React;

function MIReporting({ cases }) {
  const [tab, setTab] = useMS("trends");
  const totalExp = cases.reduce((s, c) => s + c.exposure, 0);
  const byDiv = {};
  for (const c of cases) byDiv[c.division] = (byDiv[c.division] || 0) + c.exposure;
  const byInd = {};
  for (const c of cases) byInd[c.industry] = (byInd[c.industry] || 0) + 1;

  const dq = [
    { id: "DQ-001", entity: "Cascadia OpCo", issue: "Collateral valuation > 90 days old", severity: "high" },
    { id: "DQ-002", entity: "Halberd Polymers SA", issue: "Missing LEI", severity: "medium" },
    { id: "DQ-003", entity: "Polaris Maritime Group", issue: "Industry classification mismatch", severity: "low" },
    { id: "DQ-004", entity: "Atlas Construction PLC", issue: "Approver not assigned", severity: "high" },
  ];

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Management Information & Reporting</h1>
          <div className="page-h-sub">Configurable global and local parameters · Trends · Data Quality</div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <button className="btn btn-ghost">{Icon.cog} Configure parameters</button>
          <button className="btn btn-ghost">{Icon.download} Export report</button>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 16 }}>
        {[{ id: "trends", l: "Trend & Development" }, { id: "dq", l: "Data Quality" }, { id: "params", l: "Parameters" }].map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? "is-on" : ""}`} onClick={() => setTab(t.id)}>{t.l}</button>
        ))}
      </div>

      {tab === "trends" && (<>
        <div className="kpis">
          <div className="kpi-card"><div className="label">Watchlist Coverage</div><div className="value">{fmtMoney(totalExp)}</div><div className="meta">total exposure on watch</div></div>
          <div className="kpi-card"><div className="label">% of Book on Watch</div><div className="value">3.4%<span className="delta up">+0.6%</span></div><div className="meta">vs. Q1</div></div>
          <div className="kpi-card"><div className="label">New Cases This Qtr</div><div className="value">23</div><div className="meta">+8 vs. prior qtr</div></div>
          <div className="kpi-card"><div className="label">Avg Time to Resolve</div><div className="value">42d</div><div className="meta">trailing 90 days</div></div>
        </div>
        <div className="grid-2" style={{ marginTop: 16 }}>
          <div className="card"><div className="card-h">Watchlist Inflows / Outflows</div><div className="card-b">
            <BarChart data={[
              { label: "Jan", value: 8 },{ label: "Feb", value: 11 },{ label: "Mar", value: 6 },
              { label: "Apr", value: 14 },{ label: "May", value: 9 },{ label: "Jun", value: 12 },
            ]} />
          </div></div>
          <div className="card"><div className="card-h">Exposure by Division</div><div className="card-b">
            {Object.entries(byDiv).map(([k, v]) => (
              <div key={k} style={{ marginBottom: 10 }}>
                <div className="row" style={{ fontSize: 12, marginBottom: 4 }}><span style={{ flex: 1 }}>{k}</span><span className="mono">{fmtMoney(v)}</span></div>
                <div className="bar"><i style={{ width: `${(v / totalExp) * 100}%` }} /></div>
              </div>
            ))}
          </div></div>
          <div className="card"><div className="card-h">Cases by Industry</div><div className="card-b">
            {Object.entries(byInd).sort((a,b) => b[1] - a[1]).map(([k, v]) => (
              <div key={k} className="row" style={{ fontSize: 12.5, padding: "6px 0", borderTop: "1px solid var(--line)" }}>
                <span style={{ flex: 1 }}>{k}</span>
                <div className="bar" style={{ width: 120 }}><i style={{ width: `${(v / cases.length) * 100}%` }} /></div>
                <span className="mono" style={{ width: 32, textAlign: "right" }}>{v}</span>
              </div>
            ))}
          </div></div>
          <div className="card"><div className="card-h">Resolution Distribution</div><div className="card-b row" style={{ gap: 24, alignItems: "center" }}>
            <Donut segments={[
              { value: 12, color: "var(--ok)" }, { value: 6, color: "var(--warn)" },
              { value: 3, color: "var(--high)" }, { value: 2, color: "var(--severe)" },
            ]} />
            <div className="col-stack" style={{ gap: 6, flex: 1, fontSize: 12 }}>
              <div className="row"><span className="flag-dot flag-green" /><span style={{ flex: 1 }}>Approved → Resolved</span><span className="mono">12</span></div>
              <div className="row"><span className="flag-dot flag-amber" /><span style={{ flex: 1 }}>Approved → Active</span><span className="mono">6</span></div>
              <div className="row"><span className="flag-dot flag-orange" /><span style={{ flex: 1 }}>Handover to Recovery</span><span className="mono">3</span></div>
              <div className="row"><span className="flag-dot flag-red" /><span style={{ flex: 1 }}>Default / Loss</span><span className="mono">2</span></div>
            </div>
          </div></div>
        </div>
      </>)}

      {tab === "dq" && (
        <div className="card"><div className="card-h">Data Quality Issues<span className="h-sub">{dq.length} unresolved</span></div>
          <table className="table">
            <thead><tr><th>ID</th><th>Entity</th><th>Issue</th><th>Severity</th><th>Action</th></tr></thead>
            <tbody>{dq.map(d => (
              <tr key={d.id}>
                <td className="mono">{d.id}</td>
                <td>{d.entity}</td>
                <td>{d.issue}</td>
                <td><span className={`chip tone-${d.severity === "high" ? "severe" : d.severity === "medium" ? "warn" : "ok"}`}>{d.severity}</span></td>
                <td><button className="btn btn-ghost">Resolve</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {tab === "params" && (
        <div className="grid-2">
          <div className="card"><div className="card-h">Global Parameters</div><div className="card-b col-stack">
            <label className="f">Watchlist exposure threshold<input className="input mono" defaultValue="$50M" /></label>
            <label className="f">DPD trigger (auto-flag)<input className="input mono" defaultValue="14 days" /></label>
            <label className="f">Review SLA (approver)<input className="input mono" defaultValue="2 business days" /></label>
            <label className="f">Default review frequency<select className="select" defaultValue="Monthly"><option>Weekly</option><option>Monthly</option><option>Quarterly</option></select></label>
          </div></div>
          <div className="card"><div className="card-h">Local Parameters (per division)</div><div className="card-b">
            {["Corporate Banking","Commercial Banking","Investment Banking"].map(d => (
              <div key={d} style={{ padding: "10px 0", borderTop: "1px solid var(--line)" }}>
                <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6 }}>{d}</div>
                <div className="row" style={{ gap: 10, fontSize: 12 }}>
                  <span className="chip">Threshold: $25M</span>
                  <span className="chip">Cycle: Monthly</span>
                  <span className="chip">Approver: Head of CR</span>
                  <button className="btn btn-ghost right" style={{ fontSize: 11 }}>Edit</button>
                </div>
              </div>
            ))}
          </div></div>
        </div>
      )}
    </div>
  );
}

function Admin() {
  const [tab, setTab] = useMS("users");
  const [uq, setUq] = useMS("");
  const [uRole, setURole] = useMS("all");
  const [uDiv, setUDiv] = useMS("all");
  const [uStatus, setUStatus] = useMS("all");
  const [uPage, setUPage] = useMS(1);
  const [uPageSize, setUPageSize] = useMS(25);

  const filteredUsers = React.useMemo(() => {
    return USERS.filter(u => {
      if (uq) {
        const q = uq.toLowerCase();
        if (!u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q) && !u.id.toLowerCase().includes(q)) return false;
      }
      if (uRole !== "all" && u.role !== uRole) return false;
      if (uDiv !== "all" && u.division !== uDiv) return false;
      if (uStatus !== "all" && u.status !== uStatus) return false;
      return true;
    });
  }, [uq, uRole, uDiv, uStatus]);

  const uTotalPages = Math.max(1, Math.ceil(filteredUsers.length / uPageSize));
  const uSafePage = Math.min(uPage, uTotalPages);
  const uStart = (uSafePage - 1) * uPageSize;
  const uEnd = Math.min(uStart + uPageSize, filteredUsers.length);
  const userPage = filteredUsers.slice(uStart, uEnd);
  React.useEffect(() => { setUPage(1); }, [uq, uRole, uDiv, uStatus, uPageSize]);

  const allRoles = React.useMemo(() => Array.from(new Set(USERS.map(u => u.role))).sort(), []);
  const allDivs = React.useMemo(() => Array.from(new Set(USERS.map(u => u.division))).sort(), []);
  const activeCount = React.useMemo(() => USERS.filter(u => u.status === "Active").length, []);

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Administration & Master Data</h1>
          <div className="page-h-sub">Reference data, users, roles, workflow configuration</div>
        </div>
      </div>
      <div className="tabs" style={{ marginBottom: 16 }}>
        {[{ id: "users", l: "Users & Roles" },{ id: "ref", l: "Reference Data" },{ id: "wf", l: "Workflow" },{ id: "audit", l: "System Audit" }].map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? "is-on" : ""}`} onClick={() => setTab(t.id)}>{t.l}</button>
        ))}
      </div>

      {tab === "users" && (<>
        <div className="kpis" style={{ marginBottom: 12 }}>
          <div className="kpi-card"><div className="label">Total Users</div><div className="value">{USERS.length.toLocaleString()}</div><div className="meta">across all divisions</div></div>
          <div className="kpi-card"><div className="label">Active</div><div className="value">{activeCount.toLocaleString()}</div><div className="meta">{((activeCount / USERS.length) * 100).toFixed(1)}% of base</div></div>
          <div className="kpi-card"><div className="label">Distinct Roles</div><div className="value">{allRoles.length}</div><div className="meta">{allDivs.length} divisions</div></div>
          <div className="kpi-card"><div className="label">In Result</div><div className="value">{filteredUsers.length.toLocaleString()}</div><div className="meta">matching filters</div></div>
        </div>
        <div className="card">
          <div className="card-b" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 10, alignItems: "end" }}>
            <label className="f">Search<input className="input" value={uq} onChange={e => setUq(e.target.value)} placeholder="Name, email, or login…" /></label>
            <label className="f">Role<select className="select" value={uRole} onChange={e => setURole(e.target.value)}>
              <option value="all">All</option>
              {allRoles.map(r => <option key={r} value={r}>{r}</option>)}
            </select></label>
            <label className="f">Division<select className="select" value={uDiv} onChange={e => setUDiv(e.target.value)}>
              <option value="all">All</option>
              {allDivs.map(d => <option key={d} value={d}>{d}</option>)}
            </select></label>
            <label className="f">Status<select className="select" value={uStatus} onChange={e => setUStatus(e.target.value)}>
              <option value="all">All</option>
              <option>Active</option><option>On leave</option><option>Disabled</option>
            </select></label>
            <button className="btn btn-accent" style={{ height: 32 }}>+ Add User</button>
          </div>
          <table className="table">
            <thead><tr>
              <th style={{ width: 36 }}></th>
              <th>Name</th><th>Login</th><th>Role</th><th>Division</th><th>Region</th>
              <th style={{ textAlign: "right" }}>Cases</th>
              <th>Last Active</th><th>Status</th><th></th>
            </tr></thead>
            <tbody>{userPage.map(u => (
              <tr key={u.id}>
                <td><span className="avatar avatar-sm" style={{ background: "var(--accent-pale)", color: "var(--accent-ink)", width: 26, height: 26, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10.5, fontWeight: 600 }}>{u.initials}</span></td>
                <td style={{ fontWeight: 500 }}>{u.name}<div className="mono muted" style={{ fontSize: 10.5 }}>{u.email}</div></td>
                <td className="mono" style={{ fontSize: 11 }}>{u.id}</td>
                <td>{u.role}</td>
                <td>{u.division}</td>
                <td>{u.region}</td>
                <td className="mono" style={{ textAlign: "right" }}>{u.casesOwned}</td>
                <td className="mono" style={{ fontSize: 11 }}>{u.lastActive}</td>
                <td><span className={`chip ${u.status === "Active" ? "tone-ok" : u.status === "On leave" ? "tone-warn" : "tone-severe"}`}>{u.status}</span></td>
                <td><button className="btn btn-ghost">Edit</button></td>
              </tr>
            ))}</tbody>
          </table>
          <div className="row" style={{ padding: "10px 14px", borderTop: "1px solid var(--line)", fontSize: 12, alignItems: "center", gap: 12 }}>
            <span className="muted">
              {filteredUsers.length === 0
                ? "No matches"
                : <>Showing <strong>{(uStart + 1).toLocaleString()}–{uEnd.toLocaleString()}</strong> of <strong>{filteredUsers.length.toLocaleString()}</strong></>}
            </span>
            <span className="muted" style={{ marginLeft: 12 }}>Per page</span>
            <div className="seg">
              {[25, 50, 100].map(n => (
                <button key={n} className={uPageSize === n ? "is-on" : ""} onClick={() => setUPageSize(n)}>{n}</button>
              ))}
            </div>
            <span style={{ flex: 1 }} />
            <button className="btn btn-ghost" disabled={uSafePage <= 1} onClick={() => setUPage(1)}>« First</button>
            <button className="btn btn-ghost" disabled={uSafePage <= 1} onClick={() => setUPage(uSafePage - 1)}>‹ Prev</button>
            <span className="mono" style={{ minWidth: 90, textAlign: "center" }}>Page {uSafePage} / {uTotalPages}</span>
            <button className="btn btn-ghost" disabled={uSafePage >= uTotalPages} onClick={() => setUPage(uSafePage + 1)}>Next ›</button>
            <button className="btn btn-ghost" disabled={uSafePage >= uTotalPages} onClick={() => setUPage(uTotalPages)}>Last »</button>
          </div>
        </div>
      </>)}

      {tab === "ref" && (
        <div className="grid-2">
          <div className="card"><div className="card-h">Watchlist Reasons<span className="h-sub">{REASONS.length}</span></div>
            <div className="card-b" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {REASONS.map(r => <span key={r} className="chip">{r}</span>)}
              <button className="btn btn-ghost">+ Add</button>
            </div>
          </div>
          <div className="card"><div className="card-h">Flag Definitions</div>
            <div className="card-b">
              {Object.entries(FLAGS).map(([k,m]) => (
                <div key={k} className="row" style={{ padding: "8px 0", borderTop: "1px solid var(--line)" }}>
                  <span className={`flag-dot ${m.cls}`} /><span style={{ flex: 1 }}>{m.label}</span>
                  <span className="muted" style={{ fontSize: 11 }}>Order {m.ord}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card"><div className="card-h">Booking Entities</div>
            <div className="card-b" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["London","New York","Singapore","Tokyo","Frankfurt","Zurich","Hong Kong"].map(e => <span key={e} className="chip">{e}</span>)}
            </div>
          </div>
          <div className="card"><div className="card-h">Industry Taxonomy</div>
            <div className="card-b" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Aerospace","Shipping","Oil & Gas","Chemicals","Retail","Telecom","Biotech","Construction","Renewables"].map(e => <span key={e} className="chip">{e}</span>)}
            </div>
          </div>
        </div>
      )}

      {tab === "wf" && (
        <div className="card"><div className="card-h">Workflow Configuration</div>
          <div className="card-b col-stack">
            <div className="section-title" style={{ marginTop: 0 }}>Approval chain</div>
            <div className="steps">
              <div className="step is-done"><span className="num">1</span>Author</div>
              <div className="step is-done"><span className="num">2</span>Head of Credit Risk</div>
              <div className="step is-on"><span className="num">3</span>Risk Committee (≥ $250M)</div>
              <div className="step"><span className="num">4</span>Active</div>
            </div>
            <div className="muted" style={{ fontSize: 12 }}>Cases above $250M require Risk Committee endorsement. Configurable per division.</div>
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="card"><div className="card-h">System Audit Log</div>
          <table className="table">
            <thead><tr><th>Timestamp</th><th>User</th><th>Event</th><th>Details</th></tr></thead>
            <tbody>{[
              ["2026-04-26 14:08","R. Marlow","Updated case","WL-2026-0118 mitigation plan"],
              ["2026-04-26 13:44","S. Chen","Sent for Rework","WL-2026-0102"],
              ["2026-04-26 11:22","System","Auto-flag","WL-2026-0151 — DPD trigger"],
              ["2026-04-26 09:14","T. Okafor","Approved","WL-2025-0287"],
            ].map((r,i) => (<tr key={i}><td className="mono" style={{ fontSize: 11 }}>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td className="muted">{r[3]}</td></tr>))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { MIReporting, Admin });
