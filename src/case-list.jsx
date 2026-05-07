// Case List View — grouping by status, advanced filters, gallery
const { useState: useLS, useMemo: useLM } = React;

function CaseList({ go, cases, setCases }) {
  const [view, setView] = useLS("gallery"); // gallery | table
  const [grouping, setGrouping] = useLS("status"); // status | flag | division | none
  const [showFilters, setShowFilters] = useLS(true);
  const [filters, setFilters] = useLS({
    q: "", flag: "all", status: "all", division: "all", reason: "all",
    dpd: "all", expMin: 0, owner: "all", zone: "all",
  });
  const [page, setPage] = useLS(1);
  const [pageSize, setPageSize] = useLS(50);

  const filtered = useLM(() => {
    return cases.filter(c => {
      if (filters.q) {
        const q = filters.q.toLowerCase();
        if (!c.entity.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q) && !c.entityCode.toLowerCase().includes(q)) return false;
      }
      if (filters.flag !== "all" && c.flag !== filters.flag) return false;
      if (filters.status !== "all" && c.status !== filters.status) return false;
      if (filters.division !== "all" && c.division !== filters.division) return false;
      if (filters.reason !== "all" && c.reason !== filters.reason) return false;
      if (filters.zone !== "all" && c.zone !== filters.zone) return false;
      if (filters.dpd === "yes" && c.dpd === 0) return false;
      if (filters.dpd === "no" && c.dpd > 0) return false;
      if (filters.expMin > 0 && c.exposure < filters.expMin * 1e6) return false;
      return true;
    });
  }, [cases, filters]);

  // Reset to page 1 whenever filters or page-size change
  React.useEffect(() => { setPage(1); }, [filters, pageSize, grouping]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, filtered.length);
  const pageItems = useLM(() => filtered.slice(pageStart, pageEnd), [filtered, pageStart, pageEnd]);

  const grouped = useLM(() => {
    if (grouping === "none") return [["All Cases", pageItems]];
    const g = {};
    for (const c of pageItems) {
      const key = grouping === "status" ? STATUSES[c.status]?.label
               : grouping === "flag"   ? FLAGS[c.flag]?.label
               : grouping === "group"  ? c.group
               : c[grouping];
      (g[key] ||= []).push(c);
    }
    return Object.entries(g);
  }, [pageItems, grouping]);

  const setF = (k, v) => setFilters({ ...filters, [k]: v });

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Case List</h1>
          <div className="page-h-sub">
            {filtered.length === cases.length
              ? <>{cases.length.toLocaleString()} cases · grouped by {grouping}</>
              : <>{filtered.length.toLocaleString()} of {cases.length.toLocaleString()} cases · grouped by {grouping}</>}
          </div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <div className="seg">
            <button className={view === "gallery" ? "is-on" : ""} onClick={() => setView("gallery")}>Gallery</button>
            <button className={view === "table" ? "is-on" : ""} onClick={() => setView("table")}>Table</button>
          </div>
          <button className="btn btn-ghost" onClick={() => setShowFilters(!showFilters)}>{Icon.filter} Filters</button>
          <button className="btn btn-ghost">{Icon.download} Export</button>
          <button className="btn btn-accent" onClick={() => go("new")}>+ Open New Case</button>
        </div>
      </div>

      {showFilters && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-b" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 1fr", gap: 10, alignItems: "end" }}>
            <label className="f">Search<input className="input" value={filters.q} onChange={e => setF("q", e.target.value)} placeholder="Entity, code or case ID…" /></label>
            <label className="f">Status<select className="select" value={filters.status} onChange={e => setF("status", e.target.value)}>
              <option value="all">All</option>
              {Object.entries(STATUSES).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
            </select></label>
            <label className="f">Flag<select className="select" value={filters.flag} onChange={e => setF("flag", e.target.value)}>
              <option value="all">All</option>
              {Object.entries(FLAGS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
            </select></label>
            <label className="f">Reason<select className="select" value={filters.reason} onChange={e => setF("reason", e.target.value)}>
              <option value="all">All</option>
              {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select></label>
            <label className="f">Division<select className="select" value={filters.division} onChange={e => setF("division", e.target.value)}>
              <option value="all">All</option>
              <option>Corporate Banking</option><option>Commercial Banking</option><option>Investment Banking</option>
            </select></label>
            <label className="f">DPD<select className="select" value={filters.dpd} onChange={e => setF("dpd", e.target.value)}>
              <option value="all">Any</option>
              <option value="yes">DPD &gt; 0</option>
              <option value="no">No DPD</option>
            </select></label>
            <label className="f">Zone<select className="select" value={filters.zone} onChange={e => setF("zone", e.target.value)}>
              <option value="all">All</option>
              <option value="green">Green Zone</option>
              <option value="red">Red Zone</option>
            </select></label>
          </div>
          <div className="row" style={{ padding: "0 16px 14px", gap: 10 }}>
            <span className="muted" style={{ fontSize: 11.5 }}>Group by:</span>
            <div className="seg">
              {["status","flag","group","division","none"].map(g =>
                <button key={g} className={grouping === g ? "is-on" : ""} onClick={() => setGrouping(g)}>{g === "none" ? "Off" : g[0].toUpperCase() + g.slice(1)}</button>
              )}
            </div>
            <span className="right">
              <button className="btn btn-ghost" onClick={() => setFilters({ q: "", flag: "all", status: "all", division: "all", reason: "all", dpd: "all", expMin: 0, owner: "all", zone: "all" })}>Reset</button>
            </span>
          </div>
        </div>
      )}

      {grouped.map(([label, items]) => (
        <div key={label} style={{ marginBottom: 22 }}>
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="section-title" style={{ margin: 0 }}>{label}</div>
            <span className="chip mono" style={{ fontSize: 10 }}>{items.length}</span>
          </div>

          {view === "gallery" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {items.map(c => (
                <div key={c.id} className="case-tile" onClick={() => { window.__activeCase = c.id; go("case"); }}>
                  <div className="topline">
                    <FlagChip f={c.flag} />
                    <span className="name" style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.entity}</span>
                    <span className="id">{c.id}</span>
                  </div>
                  <div className="meta mono" style={{ fontSize: 10.5, color: "var(--ink-3)" }}>
                    {c.level === "group" ? <>GROUP · {c.groupId}</> : <>{c.group} › {c.entityCode}</>}
                  </div>
                  <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                    <StatusPill s={c.status} />
                    <span className="chip">{c.reason}</span>
                    {isEscalated(c) && <span className="chip tone-severe" title="Escalated to CRO">⚑ Escalated</span>}
                    {(() => {
                      const facs = facilitiesForCase(c);
                      return c.cascade
                        ? <span className="chip tone-accent">All facilities ({facs.length})</span>
                        : <span className="chip">{facs.length} facilit{facs.length === 1 ? "y" : "ies"}</span>;
                    })()}
                    {c.zone === "red" && <span className="zone-badge zone-red">Red Zone</span>}
                  </div>
                  <div className="meta">{c.industry} · {c.domicile}</div>
                  <div className="stats">
                    <div><div className="k">Exposure</div><div className="v">{fmtMoney(c.exposure)}</div></div>
                    <div><div className="k">PD Rating</div><div className="v">{c.pdRating}</div></div>
                    <div><div className="k">DPD</div><div className="v" style={{ color: c.dpd >= 30 ? "var(--severe)" : c.dpd > 0 ? "var(--warn-ink)" : "var(--ink-2)" }}>{c.dpd} d</div></div>
                    <div><div className="k">LTV</div><div className="v">{c.ltv}%</div></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card" style={{ overflow: "hidden" }}>
              <table className="table">
                <thead><tr>
                  <th style={{ width: 40 }}></th>
                  <th>Group / Counterparty</th><th>Case ID</th><th>Status</th><th>Reason</th><th>Scope</th>
                  <th style={{ textAlign: "right" }}>Exposure</th><th>DPD</th><th>PD</th><th>Owner</th>
                </tr></thead>
                <tbody>
                  {items.map(c => (
                    <tr key={c.id} onClick={() => { window.__activeCase = c.id; go("case"); }} style={{ cursor: "pointer" }}>
                      <td><FlagChip f={c.flag} /></td>
                      <td>
                        <div className="mono muted" style={{ fontSize: 10.5 }}>{c.group}</div>
                        <div style={{ fontWeight: 500 }}>{c.entity}</div>
                        <div className="mono muted" style={{ fontSize: 10.5 }}>{c.entityCode}</div>
                      </td>
                      <td className="mono">{c.id}</td>
                      <td><StatusPill s={c.status} /></td>
                      <td>{c.reason}</td>
                      <td>{c.cascade
                        ? <span className="chip tone-accent">Cascade ({facilitiesForCase(c).length})</span>
                        : <span className="chip">{facilitiesForCase(c).length} fac.</span>}</td>
                      <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(c.exposure)}</td>
                      <td className="mono">{c.dpd}</td>
                      <td className="mono">{c.pdRating}</td>
                      <td>{c.owner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}

      {/* Pager */}
      <div className="card" style={{ marginTop: 12, padding: "10px 14px" }}>
        <div className="row" style={{ gap: 12, alignItems: "center", fontSize: 12 }}>
          <span className="muted">
            {filtered.length === 0
              ? "No matches"
              : <>Showing <strong>{(pageStart + 1).toLocaleString()}–{pageEnd.toLocaleString()}</strong> of <strong>{filtered.length.toLocaleString()}</strong></>}
          </span>
          <span className="muted" style={{ marginLeft: 12 }}>Per page</span>
          <div className="seg">
            {[25, 50, 100, 200].map(n => (
              <button key={n} className={pageSize === n ? "is-on" : ""} onClick={() => setPageSize(n)}>{n}</button>
            ))}
          </div>
          <span className="page-h-grow" style={{ flex: 1 }} />
          <button className="btn btn-ghost" disabled={safePage <= 1} onClick={() => setPage(1)}>« First</button>
          <button className="btn btn-ghost" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>‹ Prev</button>
          <span className="mono" style={{ minWidth: 90, textAlign: "center" }}>
            Page {safePage} / {totalPages}
          </span>
          <button className="btn btn-ghost" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>Next ›</button>
          <button className="btn btn-ghost" disabled={safePage >= totalPages} onClick={() => setPage(totalPages)}>Last »</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CaseList });
