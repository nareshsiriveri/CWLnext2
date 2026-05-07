// New Case Creation: 3-step wizard (with Counterparty Group support)
//   1. Choose Coverage Level (Group | Counterparty), then pick the entity
//   2. Define hierarchy scope:
//      - At GROUP level: cascade vs. specific counterparties (and optionally
//        drill into specific facilities per counterparty)
//      - At COUNTERPARTY level: cascade vs. specific facilities
//   3. Initial details (date / flag / reason / background)
const { useState: useNS, useMemo: useNM } = React;

function NewCase({ go, cases, setCases }) {
  const [step, setStep] = useNS(1);
  // Coverage level — NEW: 'group' or 'counterparty'
  const [level, setLevel] = useNS("counterparty");
  // Picked entity — depending on level, either { group } or { group, counterparty }
  const [picked, setPicked] = useNS(null);
  // Cascade vs. specific scope
  const [cascade, setCascade] = useNS(true);
  // Group-level specific scope: which counterparties + (optionally) facilities under each
  const [selCp, setSelCp] = useNS([]);          // [cpId, ...]
  const [perCpFacs, setPerCpFacs] = useNS({});  // { [cpId]: [facId, ...] | null }  null/missing = all facs of that cp
  // Counterparty-level specific scope: which facilities
  const [selFac, setSelFac] = useNS([]);
  const [query, setQuery] = useNS("");
  const [expandedCp, setExpandedCp] = useNS({}); // { [cpId]: bool } — drill open in group step 2

  // ─── Search rows ────────────────────────────────────────────────
  const groupRows = useNM(() => {
    const q = query.trim().toLowerCase();
    return HIERARCHY.filter(g => {
      if (!q) return true;
      if (g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q)) return true;
      return g.counterparties.some(cp => cp.name.toLowerCase().includes(q) || cp.id.toLowerCase().includes(q));
    });
  }, [query]);

  const cpRows = useNM(() => {
    const out = [];
    for (const g of HIERARCHY) for (const cp of g.counterparties) out.push({ group: g, counterparty: cp });
    if (!query.trim()) return out;
    const q = query.toLowerCase();
    return out.filter(({ group, counterparty: cp }) =>
      cp.name.toLowerCase().includes(q) ||
      cp.id.toLowerCase().includes(q) ||
      group.name.toLowerCase().includes(q) ||
      group.id.toLowerCase().includes(q) ||
      (cp.lei || "").toLowerCase().includes(q)
    );
  }, [query]);

  // ─── Pick handlers ──────────────────────────────────────────────
  function pickGroup(group) {
    setPicked({ group });
    setCascade(true);
    setSelCp(group.counterparties.map(cp => cp.id));
    setPerCpFacs({});
  }
  function pickCp(row) {
    setPicked(row);
    setCascade(true);
    setSelFac([]);
  }
  function changeLevel(next) {
    setLevel(next);
    setPicked(null);
    setCascade(true);
    setSelCp([]); setSelFac([]); setPerCpFacs({});
    setStep(1);
  }

  // ─── Group-level scope helpers ──────────────────────────────────
  function toggleCp(cpId) {
    setSelCp(selCp.includes(cpId) ? selCp.filter(x => x !== cpId) : [...selCp, cpId]);
  }
  function togglePerCpFac(cpId, facId, allFacIds) {
    const cur = perCpFacs[cpId] ?? allFacIds; // missing = all
    const next = cur.includes(facId) ? cur.filter(x => x !== facId) : [...cur, facId];
    setPerCpFacs({ ...perCpFacs, [cpId]: next });
    if (next.length > 0 && !selCp.includes(cpId)) setSelCp([...selCp, cpId]);
  }
  function resetCpToAllFacs(cpId) {
    const { [cpId]: _, ...rest } = perCpFacs;
    setPerCpFacs(rest);
  }

  // ─── Counterparty-level scope helpers ───────────────────────────
  function toggleFac(id) {
    setSelFac(selFac.includes(id) ? selFac.filter(x => x !== id) : [...selFac, id]);
  }

  // ─── Compute scope rollup ───────────────────────────────────────
  const scope = useNM(() => {
    if (!picked) return { facilities: [], cpCount: 0, exposure: 0, dpd: 0, ltv: 0 };
    let facs = [];
    let cpCount = 0;

    if (level === "group") {
      const g = picked.group;
      if (cascade) {
        for (const cp of g.counterparties) facs = facs.concat(cp.facilities);
        cpCount = g.counterparties.length;
      } else {
        for (const cp of g.counterparties) {
          if (!selCp.includes(cp.id)) continue;
          const allIds = cp.facilities.map(f => f.id);
          const chosen = perCpFacs[cp.id] ?? allIds;
          facs = facs.concat(cp.facilities.filter(f => chosen.includes(f.id)));
        }
        cpCount = selCp.length;
      }
    } else {
      const cp = picked.counterparty;
      facs = cascade ? cp.facilities : cp.facilities.filter(f => selFac.includes(f.id));
      cpCount = 1;
    }
    const exposure = facs.reduce((s, f) => s + (f.drawn || 0), 0);
    const dpd = Math.max(0, ...facs.map(f => f.dpd || 0));
    const ltv = facs.length ? Math.round(facs.reduce((s, f) => s + (f.ltv || 0), 0) / facs.length) : 0;
    return { facilities: facs, cpCount, exposure, dpd, ltv };
  }, [picked, level, cascade, selCp, perCpFacs, selFac]);

  // ─── Create case ────────────────────────────────────────────────
  function createCase() {
    const id = `WL-2026-${String(200 + cases.length).padStart(4, "0")}`;
    const today = new Date().toISOString().slice(0,10);
    const base = {
      id, status: "draft", flag: "amber", reason: "Covenant Concern",
      sinceDate: today, lastUpdate: today,
      exposure: scope.exposure, dpd: scope.dpd, pdRating: "BB", ltv: scope.ltv || 70,
      owner: "R. Marlow", ownerInitials: "RM", approver: "—",
      zone: "green", level,
    };
    let newCase;
    if (level === "group") {
      const g = picked.group;
      // Aggregate industries/domiciles for display
      const industries = [...new Set(g.counterparties.map(cp => cp.industry))];
      const divisions  = [...new Set(g.counterparties.map(cp => cp.division || "Corporate Banking"))];
      newCase = {
        ...base,
        entity: g.name, entityCode: g.id,
        group: g.name, groupId: g.id,
        cascade, // group-cascade = all CPs + future
        selectedCounterpartyIds: cascade ? [] : selCp,
        selectedFacilityIds: [], // legacy field unused at group level
        perCpFacilityIds: cascade ? {} : perCpFacs,
        industry: industries.length === 1 ? industries[0] : `${industries.length} sectors`,
        domicile: g.domicile,
        division: divisions.length === 1 ? divisions[0] : "Multi-division",
      };
    } else {
      const { group: g, counterparty: cp } = picked;
      newCase = {
        ...base,
        entity: cp.name, entityCode: cp.id,
        group: g.name, groupId: g.id,
        cascade,
        selectedFacilityIds: cascade ? [] : selFac,
        industry: cp.industry, domicile: cp.domicile,
        division: cp.division || "Corporate Banking",
      };
    }
    setCases([newCase, ...cases]);
    window.__activeCase = id;
    go("case", { mode: "edit" });
  }

  // ─── Validation for "Continue" buttons ──────────────────────────
  const step2Valid = (() => {
    if (!picked) return false;
    if (cascade) return true;
    if (level === "group") {
      if (selCp.length === 0) return false;
      // Each selected CP must have at least one facility chosen
      const g = picked.group;
      return selCp.every(cpId => {
        const cp = g.counterparties.find(x => x.id === cpId);
        if (!cp) return false;
        const ids = perCpFacs[cpId] ?? cp.facilities.map(f => f.id);
        return ids.length > 0;
      });
    } else {
      return selFac.length > 0;
    }
  })();

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <div className="muted" style={{ fontSize: 12 }}>
            <a onClick={() => go("dash")} style={{ cursor: "pointer", color: "var(--ink-2)" }}>Dashboard</a>{" "}
            <span style={{ color: "var(--ink-3)" }}>/</span> Open New Case
          </div>
          <h1 className="page-h-title">Open New Watchlist Case</h1>
          <div className="page-h-sub">
            Step {step} of 3 ·{" "}
            {step === 1 ? `Coverage level & ${level === "group" ? "group" : "counterparty"}` :
             step === 2 ? "Define hierarchy scope" : "Initial details"}
          </div>
        </div>
        <div className="page-h-grow" />
        <button className="btn btn-ghost" onClick={() => go("dash")}>Cancel</button>
      </div>

      <div className="steps" style={{ marginBottom: 18, maxWidth: 760 }}>
        <div className={`step ${step === 1 ? "is-on" : step > 1 ? "is-done" : ""}`}><span className="num">1</span><span>Entity</span></div>
        <div className={`step ${step === 2 ? "is-on" : step > 2 ? "is-done" : ""}`}><span className="num">2</span><span>Hierarchy scope</span></div>
        <div className={`step ${step === 3 ? "is-on" : ""}`}><span className="num">3</span><span>Initial details</span></div>
        <div className="step"><span className="num">4</span><span>Author full case</span></div>
      </div>

      {/* ═══════════════════ STEP 1 ═══════════════════ */}
      {step === 1 && (
        <div className="card">
          <div className="card-h">
            Coverage Level & Entity
            <span className="h-sub">Open a case at the Group or Counterparty level</span>
          </div>

          <div style={{ padding: 16, borderBottom: "1px solid var(--line)" }}>
            <label className="f" style={{ marginBottom: 8 }}>Open case at level</label>
            <div className="seg" style={{ marginBottom: 6 }}>
              <button className={level === "counterparty" ? "is-on" : ""} onClick={() => changeLevel("counterparty")}>
                Counterparty
              </button>
              <button className={level === "group" ? "is-on" : ""} onClick={() => changeLevel("group")}>
                Counterparty Group
              </button>
            </div>
            <div className="muted" style={{ fontSize: 11.5, marginTop: 4, maxWidth: 720 }}>
              {level === "group"
                ? "A group-level case rolls up every counterparty (and their facilities) in the group. Use this for parent / family-wide watchlist actions where exposure must be monitored holistically."
                : "A counterparty-level case scopes to one legal entity. Choose this for issues isolated to a single obligor."}
            </div>
          </div>

          <div style={{ padding: 16 }}>
            <div className="topbar-search" style={{ width: "100%", marginBottom: 12 }}>
              {Icon.search}
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={level === "group" ? "Group name, ID…" : "Group, counterparty, code, LEI…"}
                autoFocus
              />
            </div>

            {/* GROUP LIST */}
            {level === "group" && (
              <table className="table">
                <thead><tr>
                  <th></th><th>Group</th><th>Group ID</th><th>Domicile</th>
                  <th>Counterparties</th><th style={{ textAlign: "right" }}>Total facilities</th>
                  <th style={{ textAlign: "right" }}>Total drawn</th><th></th>
                </tr></thead>
                <tbody>
                  {groupRows.map(g => {
                    const sel = picked?.group?.id === g.id && !picked?.counterparty;
                    const totalFacs = g.counterparties.reduce((s, cp) => s + cp.facilities.length, 0);
                    const totalDrawn = g.counterparties.reduce((s, cp) => s + cp.facilities.reduce((s2, f) => s2 + (f.drawn || 0), 0), 0);
                    return (
                      <tr key={g.id} className={sel ? "is-active" : ""} onClick={() => pickGroup(g)} style={{ cursor: "pointer" }}>
                        <td><input type="radio" checked={sel} onChange={() => pickGroup(g)} /></td>
                        <td style={{ fontWeight: 500 }}>{g.name}</td>
                        <td className="mono">{g.id}</td>
                        <td>{g.domicile}</td>
                        <td className="mono">{g.counterparties.length}</td>
                        <td className="mono" style={{ textAlign: "right" }}>{totalFacs}</td>
                        <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(totalDrawn)}</td>
                        <td><button className="btn btn-ghost" onClick={(ev) => { ev.stopPropagation(); pickGroup(g); setStep(2); }}>Select →</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* COUNTERPARTY LIST */}
            {level === "counterparty" && (
              <table className="table">
                <thead><tr>
                  <th></th><th>Group</th><th>Counterparty</th><th>Code</th>
                  <th>Industry</th><th>Domicile</th><th>Facilities</th><th></th>
                </tr></thead>
                <tbody>
                  {cpRows.map(row => {
                    const sel = picked?.counterparty?.id === row.counterparty.id;
                    return (
                      <tr key={row.counterparty.id} className={sel ? "is-active" : ""} onClick={() => pickCp(row)} style={{ cursor: "pointer" }}>
                        <td><input type="radio" checked={sel} onChange={() => pickCp(row)} /></td>
                        <td>{row.group.name} <span className="mono muted" style={{ fontSize: 10.5 }}>{row.group.id}</span></td>
                        <td style={{ fontWeight: 500 }}>{row.counterparty.name}</td>
                        <td className="mono">{row.counterparty.id}</td>
                        <td>{row.counterparty.industry}</td>
                        <td>{row.counterparty.domicile}</td>
                        <td className="mono">{row.counterparty.facilities.length}</td>
                        <td><button className="btn btn-ghost" onClick={(ev) => { ev.stopPropagation(); pickCp(row); setStep(2); }}>Select →</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="row" style={{ padding: 16, borderTop: "1px solid var(--line)", justifyContent: "flex-end", gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => go("dash")}>Cancel</button>
            <button className="btn btn-accent" disabled={!picked} onClick={() => setStep(2)}>Continue →</button>
          </div>
        </div>
      )}

      {/* ═══════════════════ STEP 2 ═══════════════════ */}
      {step === 2 && picked && level === "counterparty" && (
        <div className="card">
          <div className="card-h">
            Hierarchy Scope
            <span className="h-sub">{picked.group.name} › {picked.counterparty.name}</span>
          </div>
          <div className="card-b col-stack">
            <div className="hierarchy-crumbs">
              <span className="crumb">{picked.group.name} <span className="mono">{picked.group.id}</span></span>
              <span className="sep">›</span>
              <span className="crumb">{picked.counterparty.name} <span className="mono">{picked.counterparty.id}</span></span>
            </div>

            <div>
              <label className="f" style={{ marginBottom: 8 }}>Coverage</label>
              <div className="seg">
                <button className={cascade ? "is-on" : ""} onClick={() => { setCascade(true); setSelFac([]); }}>
                  Cascade — all facilities of this counterparty
                </button>
                <button className={!cascade ? "is-on" : ""} onClick={() => { setCascade(false); setSelFac(picked.counterparty.facilities.map(f => f.id)); }}>
                  Specific facilities only
                </button>
              </div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 6 }}>
                {cascade
                  ? "Case will cover every facility under this counterparty, including any new facility added later."
                  : "Pick exactly which facilities are scoped into this watchlist case."}
              </div>
            </div>

            <div className="card" style={{ background: "var(--surface-2)" }}>
              <div className="card-h" style={{ background: "transparent", borderBottom: "1px solid var(--line)" }}>
                Facilities ({picked.counterparty.facilities.length})
                <span className="h-sub">{cascade ? "all included (cascade)" : `${selFac.length} selected`}</span>
              </div>
              <table className="table" style={{ background: "var(--surface)" }}>
                <thead><tr>
                  <th style={{ width: 40 }}></th>
                  <th>Facility</th><th>Type</th><th>Ccy</th>
                  <th style={{ textAlign: "right" }}>Limit</th>
                  <th style={{ textAlign: "right" }}>Drawn</th>
                  <th>LTV</th><th>DPD</th><th>Maturity</th>
                </tr></thead>
                <tbody>
                  {picked.counterparty.facilities.map(f => {
                    const checked = cascade || selFac.includes(f.id);
                    return (
                      <tr key={f.id} onClick={() => !cascade && toggleFac(f.id)} style={{ cursor: cascade ? "default" : "pointer", opacity: cascade ? 1 : (checked ? 1 : 0.5) }}>
                        <td><div className={`tree-cb ${checked ? "checked" : ""}`} style={{ opacity: cascade ? 0.7 : 1 }} /></td>
                        <td><div style={{ fontWeight: 500 }}>{f.name}</div><div className="mono muted" style={{ fontSize: 10.5 }}>{f.id}</div></td>
                        <td>{f.type}</td>
                        <td className="mono">{f.currency}</td>
                        <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(f.limit)}</td>
                        <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(f.drawn)}</td>
                        <td className="mono">{f.ltv}%</td>
                        <td className="mono">{f.dpd}</td>
                        <td className="mono">{f.maturity}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ScopeSummary scope={scope} cascade={cascade} level="counterparty" />
          </div>
          <div className="row" style={{ padding: 16, borderTop: "1px solid var(--line)", justifyContent: "flex-end", gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-accent" disabled={!step2Valid} onClick={() => setStep(3)}>Continue →</button>
          </div>
        </div>
      )}

      {/* ═══════════════════ STEP 2 — GROUP LEVEL ═══════════════════ */}
      {step === 2 && picked && level === "group" && (
        <div className="card">
          <div className="card-h">
            Hierarchy Scope · Group Level
            <span className="h-sub">{picked.group.name}</span>
          </div>
          <div className="card-b col-stack">
            <div className="hierarchy-crumbs">
              <span className="crumb tone-accent" style={{ background: "var(--accent-2)", color: "var(--accent-ink)" }}>
                Group <span className="mono">{picked.group.id}</span>
              </span>
              <span className="sep">›</span>
              <span className="crumb">{picked.group.name}</span>
            </div>

            <div>
              <label className="f" style={{ marginBottom: 8 }}>Coverage</label>
              <div className="seg">
                <button className={cascade ? "is-on" : ""} onClick={() => {
                  setCascade(true);
                  setSelCp(picked.group.counterparties.map(cp => cp.id));
                  setPerCpFacs({});
                }}>
                  Cascade — entire group
                </button>
                <button className={!cascade ? "is-on" : ""} onClick={() => setCascade(false)}>
                  Specific counterparties / facilities
                </button>
              </div>
              <div className="muted" style={{ fontSize: 11.5, marginTop: 6 }}>
                {cascade
                  ? "Case covers every counterparty and every facility currently in this group, plus any added later. Recommended for parent-driven covenant or rating actions."
                  : "Choose specific counterparties to include. Optionally drill into a counterparty to scope only some of its facilities."}
              </div>
            </div>

            <div className="card" style={{ background: "var(--surface-2)" }}>
              <div className="card-h" style={{ background: "transparent", borderBottom: "1px solid var(--line)" }}>
                Counterparties in {picked.group.name} ({picked.group.counterparties.length})
                <span className="h-sub">
                  {cascade
                    ? "all included (cascade)"
                    : `${selCp.length} of ${picked.group.counterparties.length} selected`}
                </span>
              </div>
              <div style={{ padding: 0 }}>
                {picked.group.counterparties.map(cp => {
                  const allFacIds = cp.facilities.map(f => f.id);
                  const cpChecked = cascade || selCp.includes(cp.id);
                  const customFacs = perCpFacs[cp.id]; // undefined = all
                  const expanded = !!expandedCp[cp.id];
                  const facCount = customFacs ? customFacs.length : allFacIds.length;
                  const drawn = cp.facilities
                    .filter(f => !customFacs || customFacs.includes(f.id))
                    .reduce((s, f) => s + (f.drawn || 0), 0);
                  return (
                    <div key={cp.id} style={{ borderBottom: "1px solid var(--line)" }}>
                      <div
                        className="row"
                        style={{
                          padding: "10px 14px",
                          background: cpChecked ? "var(--surface)" : "transparent",
                          opacity: cascade ? 1 : (cpChecked ? 1 : 0.55),
                          gap: 12,
                        }}
                      >
                        <div
                          className={`tree-cb ${cpChecked ? "checked" : ""}`}
                          style={{ cursor: cascade ? "default" : "pointer", opacity: cascade ? 0.7 : 1 }}
                          onClick={() => !cascade && toggleCp(cp.id)}
                        />
                        <div style={{ flex: 1, minWidth: 0, cursor: cascade ? "default" : "pointer" }}
                             onClick={() => !cascade && toggleCp(cp.id)}>
                          <div style={{ fontWeight: 500 }}>{cp.name}</div>
                          <div className="mono muted" style={{ fontSize: 10.5 }}>
                            {cp.id} · {cp.industry} · {cp.domicile}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", fontSize: 11.5 }}>
                          <div className="mono" style={{ fontWeight: 500 }}>{fmtMoney(drawn)}</div>
                          <div className="muted" style={{ fontSize: 10.5 }}>
                            {cascade
                              ? `${allFacIds.length} facilit${allFacIds.length === 1 ? "y" : "ies"}`
                              : (customFacs
                                  ? `${facCount} of ${allFacIds.length} facilities`
                                  : `${allFacIds.length} facilit${allFacIds.length === 1 ? "y" : "ies"} (all)`)}
                          </div>
                        </div>
                        {!cascade && (
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "4px 10px", fontSize: 11 }}
                            onClick={(e) => { e.stopPropagation(); setExpandedCp({ ...expandedCp, [cp.id]: !expanded }); }}
                          >
                            {expanded ? "Hide facilities" : "Drill in"}
                          </button>
                        )}
                      </div>

                      {/* Facility drilldown — only when expanded & not cascade */}
                      {expanded && !cascade && (
                        <div style={{ padding: "0 14px 12px 40px", background: "var(--bg-2)" }}>
                          <div className="row" style={{ padding: "8px 0", gap: 10 }}>
                            <span className="muted" style={{ fontSize: 11 }}>Facility scope:</span>
                            <div className="seg" style={{ padding: 2 }}>
                              <button
                                className={!customFacs ? "is-on" : ""}
                                style={{ padding: "3px 10px", fontSize: 11 }}
                                onClick={() => resetCpToAllFacs(cp.id)}
                              >
                                All facilities
                              </button>
                              <button
                                className={customFacs ? "is-on" : ""}
                                style={{ padding: "3px 10px", fontSize: 11 }}
                                onClick={() => setPerCpFacs({ ...perCpFacs, [cp.id]: customFacs ?? allFacIds })}
                              >
                                Specific
                              </button>
                            </div>
                          </div>
                          <table className="table" style={{ background: "var(--surface)" }}>
                            <thead><tr>
                              <th style={{ width: 36 }}></th>
                              <th>Facility</th><th>Type</th><th>Ccy</th>
                              <th style={{ textAlign: "right" }}>Drawn</th>
                              <th>LTV</th><th>DPD</th>
                            </tr></thead>
                            <tbody>
                              {cp.facilities.map(f => {
                                const facChecked = !customFacs || customFacs.includes(f.id);
                                const interactive = !!customFacs && cpChecked;
                                return (
                                  <tr
                                    key={f.id}
                                    onClick={() => interactive && togglePerCpFac(cp.id, f.id, allFacIds)}
                                    style={{ cursor: interactive ? "pointer" : "default", opacity: facChecked ? 1 : 0.5 }}
                                  >
                                    <td><div className={`tree-cb ${facChecked ? "checked" : ""}`} style={{ opacity: customFacs ? 1 : 0.7 }} /></td>
                                    <td><div style={{ fontWeight: 500 }}>{f.name}</div><div className="mono muted" style={{ fontSize: 10.5 }}>{f.id}</div></td>
                                    <td>{f.type}</td>
                                    <td className="mono">{f.currency}</td>
                                    <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(f.drawn)}</td>
                                    <td className="mono">{f.ltv}%</td>
                                    <td className="mono">{f.dpd}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <ScopeSummary scope={scope} cascade={cascade} level="group" group={picked.group} />
          </div>
          <div className="row" style={{ padding: 16, borderTop: "1px solid var(--line)", justifyContent: "flex-end", gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="btn btn-accent" disabled={!step2Valid} onClick={() => setStep(3)}>Continue →</button>
          </div>
        </div>
      )}

      {/* ═══════════════════ STEP 3 ═══════════════════ */}
      {step === 3 && picked && (
        <div className="card">
          <div className="card-h">
            Initial Watchlist Details
            <span className="h-sub">
              {level === "group"
                ? `${picked.group.name} · ${picked.group.id}`
                : `${picked.counterparty.name} · ${picked.counterparty.id}`}
            </span>
          </div>
          <div className="card-b col-stack">
            <div className="hierarchy-crumbs">
              <span className={`crumb ${level === "group" ? "tone-accent" : ""}`}
                    style={level === "group" ? { background: "var(--accent-2)", color: "var(--accent-ink)" } : undefined}>
                {level === "group" ? "GROUP · " : ""}{picked.group.name}
              </span>
              {level === "counterparty" && (<>
                <span className="sep">›</span>
                <span className="crumb">{picked.counterparty.name}</span>
              </>)}
              <span className="sep">›</span>
              {cascade
                ? <span className="crumb tone-accent" style={{ background: "var(--accent-2)", color: "var(--accent-ink)" }}>
                    {level === "group"
                      ? `All counterparties · ${picked.group.counterparties.length}`
                      : `All facilities · ${picked.counterparty.facilities.length}`}
                  </span>
                : <span className="crumb">
                    {level === "group"
                      ? `${selCp.length} counterpart${selCp.length === 1 ? "y" : "ies"} · ${scope.facilities.length} facilities`
                      : `${selFac.length} facilit${selFac.length === 1 ? "y" : "ies"}`}
                  </span>}
            </div>

            <div className="grid-3">
              <label className="f">Watchlist since
                <input type="date" className="input mono" defaultValue={new Date().toISOString().slice(0,10)} />
              </label>
              <label className="f">Initial WL-Flag
                <select className="select" defaultValue="amber">
                  {Object.entries(FLAGS).map(([k,m]) => <option key={k} value={k}>{m.label}</option>)}
                </select>
              </label>
              <label className="f">Primary reason
                <select className="select" defaultValue="Covenant Concern">
                  {REASONS.map(r => <option key={r}>{r}</option>)}
                </select>
              </label>
            </div>
            <label className="f">Background rationale
              <textarea className="textarea" rows="4" placeholder={
                level === "group"
                  ? "Why is this group being placed on watch? E.g. parent-level covenant breach, group-wide rating action, sector-wide stress…"
                  : "Why is this counterparty being placed on watch?"
              } />
            </label>
            <div style={{ padding: 12, background: "var(--accent-2)", color: "var(--accent-ink)", borderRadius: 6, fontSize: 12 }}>
              ℹ Saving will create a draft case scoped to the hierarchy above. You'll then complete the full Client / Case Owner / Risk / Generic / Business tabs before submitting for approval.
              {level === "group" && <> Group-level cases route to the group approver track.</>}
            </div>
          </div>
          <div className="row" style={{ padding: 16, borderTop: "1px solid var(--line)", justifyContent: "flex-end", gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
            <button className="btn btn-accent" onClick={createCase}>Create draft & open case →</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ScopeSummary({ scope, cascade, level, group }) {
  if (scope.facilities.length === 0) {
    return (
      <div className="scope-card">
        <div className="scope-title">Scope summary</div>
        <span style={{ color: "var(--severe)" }}>
          {level === "group"
            ? "No counterparties selected. Choose at least one or switch to Cascade."
            : "No facilities selected. Choose at least one or switch to Cascade."}
        </span>
      </div>
    );
  }
  return (
    <div className="scope-card">
      <div className="scope-title">Scope summary</div>
      <div className="row" style={{ flexWrap: "wrap", gap: 14, fontSize: 12 }}>
        {level === "group" && (
          <span>
            <strong>{scope.cpCount}</strong> counterpart{scope.cpCount === 1 ? "y" : "ies"}
            {cascade && group && <span className="muted"> of {group.counterparties.length}</span>}
          </span>
        )}
        <span>
          <strong>{scope.facilities.length}</strong> facilit{scope.facilities.length === 1 ? "y" : "ies"}
        </span>
        <span>
          Total drawn <span className="mono" style={{ fontWeight: 600 }}>{fmtMoney(scope.exposure)}</span>
        </span>
        <span>
          Avg. LTV <span className="mono">{scope.ltv}%</span>
        </span>
        <span>
          Max DPD <span className="mono">{scope.dpd}</span>
        </span>
        {cascade && <span className="muted">(includes future {level === "group" ? "counterparties & facilities" : "facilities"})</span>}
      </div>
    </div>
  );
}

Object.assign(window, { NewCase });
