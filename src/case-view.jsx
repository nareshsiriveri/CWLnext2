// Individual Case View — tabs: Client / Case Owner / Risk / Generic / Business / History
const { useState: useCS } = React;

const CASE_TABS = [
  { id: "client",   label: "Client Information" },
  { id: "officer",  label: "Case Owner" },
  { id: "risk",     label: "Risk / Exposure / Collateral" },
  { id: "generic",  label: "Generic Information" },
  { id: "business", label: "Business-Specific" },
  { id: "history",  label: "History & Audit Trail" },
];

function CaseView({ go, caseId, cases, setCases, mode = "view" }) {
  const c = cases.find(x => x.id === caseId) || cases[0];
  const [tab, setTab] = useCS("client");
  const isClosed = c.status === "closed";
  const isClosurePending = c.status === "closure-pending";
  const isActive = c.status === "approved";
  const hasScopeChange = !!c.pendingScopeChange;
  const [edit, setEdit] = useCS(mode === "edit" && !isClosed && !isClosurePending);
  const [closureOpen, setClosureOpen] = useCS(false);
  const [scopeMode, setScopeMode] = useCS(false);
  const [rationaleFor, setRationaleFor] = useCS(null); // { facId, name, action: 'add' | 'remove' }

  function update(patch) {
    setCases(cases.map(x => x.id === c.id ? { ...x, ...patch } : x));
  }
  function setStatus(s) {
    update({ status: s, lastUpdate: new Date().toISOString().slice(0,10) });
  }
  function submitClosure(payload) {
    update({
      status: "closure-pending",
      lastUpdate: new Date().toISOString().slice(0,10),
      closureRequest: {
        ...payload,
        requestedBy: c.owner,
        requestedOn: new Date().toISOString().slice(0,10),
      },
    });
    setClosureOpen(false);
    go("list");
  }
  function stageScopeChange(facId, name, action, rationale) {
    const cur = c.pendingScopeChange || { additions: [], exclusions: [], requestedBy: c.owner, requestedOn: new Date().toISOString().slice(0,10) };
    const additions = (cur.additions || []).filter(x => x.facId !== facId);
    const exclusions = (cur.exclusions || []).filter(x => x.facId !== facId);
    if (action === "add") additions.push({ facId, name, rationale });
    else exclusions.push({ facId, name, rationale });
    update({ pendingScopeChange: { ...cur, additions, exclusions } });
  }
  function revokeScopeChange(facId) {
    const cur = c.pendingScopeChange; if (!cur) return;
    const additions = (cur.additions || []).filter(x => x.facId !== facId);
    const exclusions = (cur.exclusions || []).filter(x => x.facId !== facId);
    if (additions.length === 0 && exclusions.length === 0) update({ pendingScopeChange: null });
    else update({ pendingScopeChange: { ...cur, additions, exclusions } });
  }
  function submitScopeChange() {
    // Snapshot the BEFORE state so the approver and audit trail have a precise
    // record of what changed (US6 acceptance: "audit trail records before/after").
    const beforeState = {
      cascade: !!c.cascade,
      selectedFacilityIds: Array.isArray(c.selectedFacilityIds) ? [...c.selectedFacilityIds] : [],
    };
    const psc = c.pendingScopeChange || {};
    update({
      status: "pending",
      lastUpdate: new Date().toISOString().slice(0,10),
      pendingScopeChange: { ...psc, beforeState, submittedOn: new Date().toISOString().slice(0,10) },
    });
    setScopeMode(false);
    go("list");
  }

  return (
    <div className="page">
      {/* breadcrumb head */}
      <div className="page-h" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>
            <a onClick={() => go("list")} style={{ cursor: "pointer", color: "var(--ink-2)" }}>Case List</a>
            <span style={{ margin: "0 6px", color: "var(--ink-3)" }}>/</span>
            <span className="mono">{c.id}</span>
          </div>
          <h1 className="page-h-title row" style={{ gap: 12 }}>
            <FlagChip f={c.flag} />
            {c.entity}
            {c.zone === "red" && <span className="zone-badge zone-red">Red Zone</span>}
          </h1>
          <div className="page-h-sub row" style={{ gap: 10 }}>
            <StatusPill s={c.status} />
            <span>·</span>
            <span>{c.industry}</span>
            <span>·</span>
            <span>{c.domicile}</span>
            <span>·</span>
            <span>On watch since <span className="mono">{c.sinceDate}</span></span>
          </div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          {isClosed ? (
            <span className="chip" style={{ background: "var(--surface-2)", color: "var(--ink-3)", borderColor: "var(--line-2)" }}>
              {Icon.lock || "■"} Read-only — case closed
            </span>
          ) : isClosurePending ? (
            <>
              <span className="chip tone-warn">Awaiting approver decision</span>
              <button className="btn btn-ghost" onClick={() => update({ status: "approved", closureRequest: null, lastUpdate: new Date().toISOString().slice(0,10) })}>Withdraw closure request</button>
            </>
          ) : scopeMode ? (
            <>
              <button className="btn btn-ghost" onClick={() => setScopeMode(false)}>Done editing scope</button>
              {hasScopeChange && (
                <button className="btn btn-accent" onClick={submitScopeChange}>Submit scope change for approval</button>
              )}
            </>
          ) : !edit ? (
            <>
              {isActive && !hasScopeChange && (
                <button className="btn btn-ghost" onClick={() => setScopeMode(true)}>Change scope…</button>
              )}
              {isActive && hasScopeChange && (
                <span className="chip tone-warn">Scope change drafted</span>
              )}
              <button className="btn btn-ghost" onClick={() => setClosureOpen(true)}>Request closure…</button>
              <button className="btn btn-ghost" onClick={() => { setStatus("handover"); go("list"); }}>Handover to Recovery</button>
              <button className="btn btn-accent" onClick={() => setEdit(true)}>Update case</button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={() => setEdit(false)}>Cancel</button>
              <button className="btn btn-warn" onClick={() => { setStatus("draft"); setEdit(false); }}>Save as draft</button>
              <button className="btn btn-accent" onClick={() => { setStatus("pending"); setEdit(false); }}>Submit for approval</button>
            </>
          )}
        </div>
      </div>

      {isClosed && <ClosedBanner c={c} />}
      {isClosurePending && <ClosurePendingBanner c={c} />}
      {scopeMode && <ScopeChangeBanner c={c} onSubmit={submitScopeChange} onDiscard={() => { update({ pendingScopeChange: null }); }} />}
      {!scopeMode && hasScopeChange && c.status !== "pending" && (
        <ScopeChangeDraftBanner c={c} onResume={() => setScopeMode(true)} onDiscard={() => update({ pendingScopeChange: null })} />
      )}
      {c.status === "pending" && hasScopeChange && <ScopeChangePendingBanner c={c} />}
      {closureOpen && (
        <ClosureModal
          c={c}
          onClose={() => setClosureOpen(false)}
          onSubmit={submitClosure}
        />
      )}
      {rationaleFor && (
        <RationaleModal
          info={rationaleFor}
          onClose={() => setRationaleFor(null)}
          onSubmit={(rationale) => {
            stageScopeChange(rationaleFor.facId, rationaleFor.name, rationaleFor.action, rationale);
            setRationaleFor(null);
          }}
        />
      )}


      {/* status timeline */}
      <div className="steps" style={{ marginBottom: 16 }}>
        {[
          { id: "draft", n: 1, label: "Draft" },
          { id: "pending", n: 2, label: "Pending Approval" },
          { id: "approved", n: 3, label: "Approved & Active" },
          { id: "closure-pending", n: 4, label: "Closure Pending" },
          { id: "closed", n: 5, label: "Closed" },
        ].map(s => {
          const order = ["draft","pending","approved","closure-pending","handover","closed"];
          const cur = order.indexOf(c.status);
          const idx = order.indexOf(s.id);
          const cls = idx === cur ? "is-on" : idx < cur ? "is-done" : "";
          return (
            <div key={s.id} className={`step ${cls}`}>
              <span className="num">{s.n}</span>
              <span>{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Hierarchy crumbs */}
      <div className="card" style={{ marginBottom: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <span className="muted" style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Scope</span>
        <HierarchyCrumbs c={c} />
        <span className="right" />
        <CaseScopeSummary c={c} />
      </div>

      <div className="case-layout">
        {/* Left rail: hierarchy tree */}
        <aside className="case-rail card">
          <div className="card-h" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 1 }}>
            Hierarchy
            <span className="h-sub">Group › Counterparty › Facility</span>
          </div>
          <div style={{ padding: 10 }}>
            <HierarchyTree c={c} edit={edit} update={update} scopeMode={scopeMode} requestRationale={(facId, name, action) => setRationaleFor({ facId, name, action })} revokeScopeChange={revokeScopeChange} />
          </div>
        </aside>

        {/* Right: tabs + content */}
        <div>
          <div className="tabs">
            {CASE_TABS.map(t => (
              <button key={t.id} className={`tab ${tab === t.id ? "is-on" : ""}`} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>

          <div style={{ paddingTop: 16 }}>
            {tab === "client"   && <ClientTab c={c} edit={edit} />}
            {tab === "officer"  && <OfficerTab c={c} edit={edit} />}
            {tab === "risk"     && <RiskTab c={c} edit={edit} />}
            {tab === "generic"  && <GenericTab c={c} edit={edit} />}
            {tab === "business" && <BusinessTab c={c} edit={edit} />}
            {tab === "history"  && <HistoryTab c={c} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Hierarchy crumbs (header strip) ─────────────────────────────── */
function HierarchyCrumbs({ c }) {
  const found = findCounterparty(c.entityCode);
  if (!found) return null;
  const facCount = c.cascade ? found.counterparty.facilities.length : (c.selectedFacilityIds || []).length;
  return (
    <div className="hierarchy-crumbs">
      <span className="crumb">{found.group.name} <span className="mono">{found.group.id}</span></span>
      <span className="sep">›</span>
      <span className="crumb">{found.counterparty.name} <span className="mono">{found.counterparty.id}</span></span>
      <span className="sep">›</span>
      {c.cascade
        ? <span className="crumb tone-accent" style={{ background: "var(--accent-2)", color: "var(--accent-ink)" }}>All facilities (cascade) · {facCount}</span>
        : <span className="crumb">{facCount} facilit{facCount === 1 ? "y" : "ies"} selected</span>}
    </div>
  );
}

function CaseScopeSummary({ c }) {
  const facs = facilitiesForCase(c) || [];
  const totalDrawn = facs.length ? facs.reduce((s, f) => s + (f.drawn || 0), 0) : (c.exposure || 0);
  return (
    <div className="row" style={{ gap: 14, fontSize: 11.5 }}>
      <span className="muted">Scoped exposure</span>
      <span className="mono" style={{ fontWeight: 600 }}>{fmtMoney(totalDrawn)}</span>
      <span className="muted">·</span>
      <span className="muted">Facilities</span>
      <span className="mono" style={{ fontWeight: 600 }}>{facs.length}</span>
    </div>
  );
}

/* ── Hierarchy tree (left rail) ──────────────────────────────────── */
function HierarchyTree({ c, edit, update, scopeMode, requestRationale, revokeScopeChange }) {
  const found = findCounterparty(c.entityCode);
  if (!found) return <div className="muted">Hierarchy not found.</div>;
  const { group, counterparty } = found;
  const allFacIds = counterparty.facilities.map(f => f.id);
  const isCascade = c.cascade;
  const sel = isCascade ? allFacIds : (c.selectedFacilityIds || []);
  const psc = c.pendingScopeChange || { additions: [], exclusions: [] };
  const pendingAddIds = new Set((psc.additions || []).map(x => x.facId));
  const pendingRemoveIds = new Set((psc.exclusions || []).map(x => x.facId));
  const pendingRationale = (facId) => {
    const a = (psc.additions || []).find(x => x.facId === facId);
    if (a) return a.rationale;
    const r = (psc.exclusions || []).find(x => x.facId === facId);
    return r ? r.rationale : null;
  };

  function toggleCascade() {
    if (!edit || scopeMode) return;
    if (isCascade) {
      update({ cascade: false, selectedFacilityIds: allFacIds });
    } else {
      update({ cascade: true, selectedFacilityIds: [] });
    }
  }

  function toggleFacility(facId, name) {
    if (scopeMode) {
      if (isCascade) return; // cascade scope changes via cascade-toggle path; see comment below
      // If already pending, revoke; else prompt rationale.
      if (pendingAddIds.has(facId) || pendingRemoveIds.has(facId)) {
        revokeScopeChange(facId);
        return;
      }
      const isCurrentlyIn = sel.includes(facId);
      requestRationale(facId, name, isCurrentlyIn ? "remove" : "add");
      return;
    }
    if (!edit || isCascade) return;
    const next = sel.includes(facId) ? sel.filter(x => x !== facId) : [...sel, facId];
    update({ selectedFacilityIds: next });
  }

  return (
    <div className="tree">
      {/* cascade toggle */}
      <div className="row" style={{ padding: "6px 4px 10px", borderBottom: "1px solid var(--line)", marginBottom: 8 }}>
        <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-2)", fontWeight: 600, flex: 1 }}>Coverage</span>
        <div className="seg" style={{ opacity: (edit && !scopeMode) ? 1 : 0.65 }}>
          <button disabled={!edit || scopeMode} className={isCascade ? "is-on" : ""} onClick={toggleCascade}>Cascade</button>
          <button disabled={!edit || scopeMode} className={!isCascade ? "is-on" : ""} onClick={toggleCascade}>Specific</button>
        </div>
      </div>

      {/* Group */}
      <div className="tree-grp">
        <div className="tree-grp-h">
          {Icon.layers || "▣"} <span>{group.name}</span> <span className="mono" style={{ marginLeft: "auto" }}>{group.id}</span>
        </div>

        {/* Counterparty */}
        <div className="tree-row cp is-on">
          <span style={{ width: 10 }} />
          <span className="label">{counterparty.name}</span>
          <span className="meta">{counterparty.id}</span>
        </div>

        {/* Facilities */}
        {counterparty.facilities.map(f => {
          const inEffectiveScope = sel.includes(f.id);
          const isAdding = pendingAddIds.has(f.id);
          const isRemoving = pendingRemoveIds.has(f.id);
          const checked = inEffectiveScope;
          const interactive = scopeMode || (edit && !isCascade);
          const rationale = pendingRationale(f.id);
          return (
            <div
              key={f.id}
              className={`tree-row fac ${checked ? "is-on" : ""}`}
              onClick={() => toggleFacility(f.id, f.name)}
              style={{
                cursor: interactive ? "pointer" : "default",
                background: isAdding ? "var(--ok-bg)" : isRemoving ? "var(--severe-bg)" : undefined,
                borderLeft: isAdding ? "3px solid var(--ok)" : isRemoving ? "3px solid var(--severe)" : undefined,
                paddingLeft: (isAdding || isRemoving) ? 7 : undefined,
              }}
              title={rationale || undefined}
            >
              <div className={`tree-cb ${checked ? "checked" : ""}`} />
              <span className="label" style={{ fontWeight: checked ? 500 : 400, flex: 1 }}>
                {f.name}
                {isAdding && <span className="chip tone-ok" style={{ marginLeft: 6, padding: "1px 6px", fontSize: 10 }}>+ pending add</span>}
                {isRemoving && <span className="chip tone-severe" style={{ marginLeft: 6, padding: "1px 6px", fontSize: 10 }}>− pending remove</span>}
              </span>
              <span className="meta">{fmtMoney(f.drawn)}</span>
            </div>
          );
        })}
      </div>

      {/* Sibling counterparties under same group (read-only context) */}
      {group.counterparties.length > 1 && (
        <div className="tree-grp">
          <div className="tree-grp-h" style={{ paddingTop: 10 }}>
            <span style={{ flex: 1 }}>Other in group</span>
          </div>
          {group.counterparties.filter(x => x.id !== counterparty.id).map(cp => (
            <div key={cp.id} className="tree-row cp" style={{ opacity: 0.6, cursor: "default" }}>
              <span style={{ width: 10 }} />
              <span className="label">{cp.name}</span>
              <span className="meta">{cp.facilities.length} fac.</span>
            </div>
          ))}
        </div>
      )}

      {edit && !isCascade && sel.length === 0 && (
        <div style={{ padding: 8, marginTop: 6, fontSize: 11.5, color: "var(--severe)", background: "var(--severe-bg)", borderRadius: 6 }}>
          Select at least one facility, or switch to Cascade.
        </div>
      )}
      {edit && isCascade && (
        <div style={{ padding: 8, marginTop: 6, fontSize: 11.5, color: "var(--accent-ink)", background: "var(--accent-2)", borderRadius: 6 }}>
          Cascade: case applies to all current and future facilities of this counterparty.
        </div>
      )}
      {scopeMode && (
        <div style={{ padding: 8, marginTop: 6, fontSize: 11.5, color: "var(--warn-ink)", background: "var(--warn-bg)", borderRadius: 6, lineHeight: 1.5 }}>
          <b>Scope-change mode.</b> Click any facility to add/remove it from this active case. Each change requires a rationale and approver sign-off.
        </div>
      )}
    </div>
  );
}

const Field = ({ label, children, hint }) => (
  <label className="f">
    <span className="row">{label}{hint && <span className="muted right" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{hint}</span>}</span>
    {children}
  </label>
);
const RO = ({ children, mono }) => <div className={`input ${mono ? "mono" : ""}`} style={{ background: "var(--surface-2)", color: "var(--ink)", cursor: "default" }}>{children || "—"}</div>;

function ClientTab({ c, edit }) {
  const found = findCounterparty(c.entityCode);
  const lei = found?.counterparty?.lei || "—";
  const groupId = found?.group?.id || c.groupId;
  return (
    <div className="grid-2">
      <div className="card"><div className="card-h">Identification</div><div className="card-b grid-2">
        <Field label="Group">{edit ? <input className="input" defaultValue={c.group} /> : <RO>{c.group}</RO>}</Field>
        <Field label="Group Code"><RO mono>{groupId}</RO></Field>
        <Field label="Counterparty Name">{edit ? <input className="input" defaultValue={c.entity} /> : <RO>{c.entity}</RO>}</Field>
        <Field label="Counterparty Code"><RO mono>{c.entityCode}</RO></Field>
        <Field label="Domicile">{edit ? <input className="input" defaultValue={c.domicile} /> : <RO>{c.domicile}</RO>}</Field>
        <Field label="Industry">{edit ? <input className="input" defaultValue={c.industry} /> : <RO>{c.industry}</RO>}</Field>
        <Field label="LEI"><RO mono>{lei}</RO></Field>
        <Field label="Public/Private">{edit ? <select className="select" defaultValue="Public"><option>Public</option><option>Private</option></select> : <RO>Public</RO>}</Field>
      </div></div>

      <div className="card"><div className="card-h">Relationship</div><div className="card-b grid-2">
        <Field label="Relationship Manager">{edit ? <input className="input" defaultValue="A. Patel" /> : <RO>A. Patel</RO>}</Field>
        <Field label="Coverage Team">{edit ? <input className="input" defaultValue="Industrials Coverage" /> : <RO>Industrials Coverage</RO>}</Field>
        <Field label="Customer Since"><RO mono>2014-08-22</RO></Field>
        <Field label="Annual Revenue"><RO mono>$3.4B</RO></Field>
        <Field label="Public/Private">{edit ? <select className="select" defaultValue="Public"><option>Public</option><option>Private</option></select> : <RO>Public</RO>}</Field>
        <Field label="Listing"><RO mono>NYSE: NWAE</RO></Field>
      </div></div>
    </div>
  );
}

function OfficerTab({ c, edit }) {
  return (
    <div className="grid-2">
      <div className="card"><div className="card-h">Watchlist Case</div><div className="card-b col-stack">
        <div className="grid-2">
          <Field label="On watch since">{edit ? <input type="date" className="input mono" defaultValue={c.sinceDate} /> : <RO mono>{c.sinceDate}</RO>}</Field>
          <Field label="WL-Flag">
            <div className="seg">
              {Object.entries(FLAGS).map(([k, m]) => (
                <button key={k} disabled={!edit} className={c.flag === k ? "is-on" : ""}><span className={`flag-dot ${m.cls}`} style={{ marginRight: 4 }} />{m.label}</button>
              ))}
            </div>
          </Field>
        </div>
        <Field label="Primary Reason">
          {edit ? <select className="select" defaultValue={c.reason}>{REASONS.map(r => <option key={r}>{r}</option>)}</select> : <RO>{c.reason}</RO>}
        </Field>
        <Field label="Background Rationale" hint="Why this counterparty is on watch">
          {edit
            ? <textarea className="textarea" rows="6" defaultValue="Q4 results came in 18% below management guidance. Leverage covenant headroom narrowed to 0.4x against a 3.75x test. Continued cash burn through Q1." />
            : <p className="case-text" style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>Q4 results came in 18% below management guidance. Leverage covenant headroom narrowed to 0.4x against a 3.75x test. Continued cash burn through Q1.</p>}
        </Field>
        <Field label="Status update / risk assessment">
          {edit
            ? <textarea className="textarea" rows="5" defaultValue="Held a credit review call with the CFO on 14-Apr-2026. Independent advisor appointed by lender group on 18-Apr-2026 to validate the 13-week cash flow forecast." />
            : <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>Held a credit review call with the CFO on 14-Apr-2026. Independent advisor appointed by lender group on 18-Apr-2026 to validate the 13-week cash flow forecast.</p>}
        </Field>
      </div></div>

      <div className="card"><div className="card-h">Mitigation & Outlook</div><div className="card-b col-stack">
        <Field label="Risk mitigation & remediation plan">
          {edit
            ? <textarea className="textarea" rows="7" defaultValue={"1. Tightened reporting cadence — weekly liquidity, monthly covenant\n2. Standstill on incremental drawings under the RCF\n3. Negotiating covenant reset with 75bps margin step-up\n4. Pursuing additional collateral over spare-engine inventory ($28M)"} />
            : <pre style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", whiteSpace: "pre-wrap", fontFamily: "var(--font)", fontSize: 13, lineHeight: 1.6 }}>{"1. Tightened reporting cadence — weekly liquidity, monthly covenant\n2. Standstill on incremental drawings under the RCF\n3. Negotiating covenant reset with 75bps margin step-up\n4. Pursuing additional collateral over spare-engine inventory ($28M)"}</pre>}
        </Field>
        <Field label="Risk assessment (PD/LGD)">
          {edit
            ? <textarea className="textarea" rows="3" defaultValue="PD elevated to 11% (vs. 4% at origination). LGD modeled at 32% base, 48% downside on forced fleet disposal." />
            : <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>PD elevated to 11% (vs. 4% at origination). LGD modeled at 32% base, 48% downside on forced fleet disposal.</p>}
        </Field>
        <Field label="Risk outlook">
          {edit
            ? <textarea className="textarea" rows="3" defaultValue="Stabilizing in the near term subject to covenant amendment by end-Q2." />
            : <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>Stabilizing in the near term subject to covenant amendment by end-Q2.</p>}
        </Field>
      </div></div>
    </div>
  );
}

function RiskTab({ c, edit }) {
  const facs = facilitiesForCase(c);
  const totalDrawn = facs.reduce((s, f) => s + (f.drawn || 0), 0);
  const totalLimit = facs.reduce((s, f) => s + (f.limit || 0), 0);
  return (
    <div className="col-stack">
      <div className="card">
        <div className="card-h">
          Facilities In Scope
          <span className="h-sub">{facs.length} facilit{facs.length === 1 ? "y" : "ies"} · {c.cascade ? "cascade" : "specific selection"}</span>
        </div>
        <table className="table">
          <thead><tr>
            <th>Facility</th><th>Type</th><th>Ccy</th>
            <th style={{ textAlign: "right" }}>Limit</th>
            <th style={{ textAlign: "right" }}>Drawn</th>
            <th>Collateral</th><th>LTV</th><th>DPD</th><th>Maturity</th>
          </tr></thead>
          <tbody>
            {facs.map(f => (
              <tr key={f.id}>
                <td><div style={{ fontWeight: 500 }}>{f.name}</div><div className="mono muted" style={{ fontSize: 10.5 }}>{f.id}</div></td>
                <td>{f.type}</td>
                <td className="mono">{f.currency}</td>
                <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(f.limit)}</td>
                <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(f.drawn)}</td>
                <td>{f.collateral}</td>
                <td className="mono" style={{ color: f.ltv >= 85 ? "var(--severe)" : f.ltv >= 70 ? "var(--warn-ink)" : "var(--ink-2)" }}>{f.ltv}%</td>
                <td className="mono" style={{ color: f.dpd >= 30 ? "var(--severe)" : f.dpd > 0 ? "var(--warn-ink)" : "var(--ink-2)" }}>{f.dpd}</td>
                <td className="mono">{f.maturity}</td>
              </tr>
            ))}
            {facs.length === 0 && <tr><td colSpan={9} className="muted" style={{ textAlign: "center", padding: 20 }}>No facilities in scope. Edit the case to select facilities.</td></tr>}
            <tr style={{ borderTop: "2px solid var(--line-2)", fontWeight: 600 }}>
              <td colSpan={3}>Total</td>
              <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(totalLimit)}</td>
              <td className="mono" style={{ textAlign: "right" }}>{fmtMoney(totalDrawn)}</td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid-2">
      <div className="card"><div className="card-h">Exposure Summary</div><div className="card-b col-stack" style={{ gap: 12 }}>
        <div className="grid-2">
          <Field label="Total Drawn"><RO mono>{fmtMoney(totalDrawn)}</RO></Field>
          <Field label="Total Commitments"><RO mono>{fmtMoney(totalLimit)}</RO></Field>
          <Field label="Potential Loss"><RO mono>{fmtMoney(totalDrawn * 0.18)}</RO></Field>
          <Field label="PD Rating"><RO mono>{c.pdRating}</RO></Field>
          <Field label="Days Past Due (max)"><RO mono>{Math.max(0, ...facs.map(f => f.dpd || 0))}</RO></Field>
          <Field label="Regulatory Risk"><RO>{c.dpd > 30 ? "5 — High" : c.dpd > 0 ? "4 — Elevated" : "2 — Moderate"}</RO></Field>
        </div>
      </div></div>

      <div className="card"><div className="card-h">Coverage Scenarios</div><div className="card-b col-stack">
        <Field label="Loan-to-Value (weighted)">
          <div>
            <div className="row"><span className="mono" style={{ flex: 1 }}>{c.ltv}%</span><span className="muted" style={{ fontSize: 11 }}>{c.ltv >= 85 ? "High" : c.ltv >= 70 ? "Elevated" : "Comfortable"}</span></div>
            <div className={`bar ${c.ltv >= 85 ? "tone-severe" : c.ltv >= 70 ? "tone-warn" : "tone-ok"}`}><i style={{ width: `${c.ltv}%` }} /></div>
          </div>
        </Field>
        <table className="table" style={{ fontSize: 11.5, marginTop: 4 }}>
          <thead><tr><th>Scenario</th><th>Recovery</th><th>Net loss</th></tr></thead>
          <tbody>
            <tr><td>Base</td><td className="mono">68%</td><td className="mono">{fmtMoney(totalDrawn * 0.32)}</td></tr>
            <tr><td>Stress</td><td className="mono">52%</td><td className="mono">{fmtMoney(totalDrawn * 0.48)}</td></tr>
            <tr><td>Fire-sale</td><td className="mono">35%</td><td className="mono">{fmtMoney(totalDrawn * 0.65)}</td></tr>
          </tbody>
        </table>
      </div></div>
      </div>
    </div>
  );
}

function GenericTab({ c, edit }) {
  return (
    <div className="grid-2">
      <div className="card"><div className="card-h">Generic Information</div><div className="card-b grid-2">
        <Field label="Booking Entity"><RO>London Branch</RO></Field>
        <Field label="Division"><RO>{c.division}</RO></Field>
        <Field label="Business Unit"><RO>Industrials Coverage</RO></Field>
        <Field label="Currency"><RO mono>USD</RO></Field>
        <Field label="Review Frequency">{edit ? <select className="select" defaultValue="Monthly"><option>Weekly</option><option>Monthly</option><option>Quarterly</option></select> : <RO>Monthly</RO>}</Field>
        <Field label="Next Review"><RO mono>2026-05-22</RO></Field>
      </div></div>
      <div className="card"><div className="card-h">Approval Chain</div><div className="card-b">
        {[
          { who: "R. Marlow", role: "Case Owner (Author)", when: "2026-04-22" },
          { who: "S. Chen", role: "Head of Credit Risk (Approver)", when: "Pending" },
          { who: "M. Adeyemi", role: "Risk Committee (Endorser)", when: "—" },
        ].map(x => (
          <div key={x.who} className="row" style={{ padding: "10px 0", borderTop: "1px solid var(--line)", gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--accent-2)", color: "var(--accent-ink)", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 11 }}>{x.who.split(" ").map(s => s[0]).join("")}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13 }}>{x.who}</div>
              <div className="muted" style={{ fontSize: 11.5 }}>{x.role}</div>
            </div>
            <div className="mono muted" style={{ fontSize: 11 }}>{x.when}</div>
          </div>
        ))}
      </div></div>
    </div>
  );
}

function BusinessTab({ c, edit }) {
  return (
    <div className="card"><div className="card-h">Business-Specific Information<span className="h-sub">Industry: {c.industry}</span></div><div className="card-b grid-2">
      <Field label="Order Book / Backlog">{edit ? <input className="input mono" defaultValue="$8.2B" /> : <RO mono>$8.2B</RO>}</Field>
      <Field label="EBITDA Margin (TTM)">{edit ? <input className="input mono" defaultValue="9.4%" /> : <RO mono>9.4%</RO>}</Field>
      <Field label="Net Leverage">{edit ? <input className="input mono" defaultValue="4.1x" /> : <RO mono>4.1x</RO>}</Field>
      <Field label="Interest Coverage">{edit ? <input className="input mono" defaultValue="2.3x" /> : <RO mono>2.3x</RO>}</Field>
      <Field label="Liquidity Headroom">{edit ? <input className="input mono" defaultValue="$78M" /> : <RO mono>$78M</RO>}</Field>
      <Field label="Maturity Wall (next 12m)">{edit ? <input className="input mono" defaultValue="$120M RCF" /> : <RO mono>$120M RCF</RO>}</Field>
      <Field label="Key Counterparties">{edit ? <input className="input" defaultValue="Pratt & Whitney, GE Aerospace" /> : <RO>Pratt & Whitney, GE Aerospace</RO>}</Field>
      <Field label="Sector Catalysts">{edit ? <textarea className="textarea" rows="3" defaultValue="Pacific route expansion, OEM pricing discipline." /> : <RO>Pacific route expansion, OEM pricing discipline.</RO>}</Field>
    </div></div>
  );
}

function HistoryTab({ c }) {
  const baseLog = AUDIT_LOG[c.id] || [
    { ts: c.lastUpdate + " 09:00", actor: c.owner, action: "Updated case", note: "Routine update." },
    { ts: c.sinceDate + " 10:00", actor: c.owner, action: "Case opened", note: c.reason },
  ];
  const closureEvents = [];
  if (c.closureRequest) {
    const cr = c.closureRequest;
    closureEvents.push({
      ts: cr.requestedOn + " 14:00", actor: cr.requestedBy,
      action: "Closure requested",
      note: cr.justification,
    });
    if (cr.decision === "approved") {
      closureEvents.unshift({
        ts: cr.decisionOn + " 16:00", actor: cr.decisionBy,
        action: "Closure approved — case closed",
        note: cr.decisionNote || "Closure approved. Case is now read-only.",
      });
    } else if (cr.decision === "declined") {
      closureEvents.unshift({
        ts: cr.decisionOn + " 16:00", actor: cr.decisionBy,
        action: "Closure declined — case remains active",
        note: cr.decisionNote,
      });
    }
  }

  // Scope-change events — most recent first within the block; each entry
  // carries an explicit before/after snapshot per US6 acceptance criteria.
  const scopeEvents = [];
  for (const sh of (c.scopeHistory || [])) {
    const adds = sh.additions || [], rems = sh.exclusions || [];
    const summary =
      [
        adds.length ? `+${adds.length} added` : null,
        rems.length ? `−${rems.length} removed` : null,
      ].filter(Boolean).join(" · ");
    scopeEvents.unshift({
      ts: sh.ts,
      actor: sh.decidedBy,
      action: sh.decision === "approved"
        ? `Scope change approved — ${summary}`
        : sh.decision === "declined"
        ? `Scope change declined — ${summary}`
        : `Scope change sent for rework — ${summary}`,
      decisionDot: sh.decision,
      scopeChange: sh,
      note: sh.decisionNote || (sh.decision === "approved"
        ? "Approved. Changes applied to active case."
        : "Returned to prior scope; no changes applied."),
    });
    scopeEvents.unshift({
      ts: sh.submittedOn ? sh.submittedOn + " 11:00" : sh.ts,
      actor: sh.requestedBy,
      action: `Scope change requested — ${summary}`,
      decisionDot: "requested",
      scopeChange: sh,
      note: [
        ...adds.map(a => `+ ${a.name} (${a.facId}) — ${a.rationale}`),
        ...rems.map(r => `− ${r.name} (${r.facId}) — ${r.rationale}`),
      ].join("\n"),
    });
  }

  const log = [...scopeEvents, ...closureEvents, ...baseLog];
  return (
    <div className="card"><div className="card-h">Audit Trail<span className="h-sub">{log.length} events · system-of-record</span></div>
      <div>
        {log.map((e, i) => {
          const isClosure = /closure/i.test(e.action);
          const isScope = /scope/i.test(e.action);
          const dotColor = /declined/i.test(e.action) ? "var(--severe)"
            : /approved/i.test(e.action) ? "var(--ok)"
            : /rework/i.test(e.action) ? "var(--warn-ink)"
            : isClosure ? "var(--warn)"
            : isScope ? "var(--accent)"
            : "var(--accent)";
          return (
            <div key={i} style={{ padding: "12px 16px", borderTop: i ? "1px solid var(--line)" : "none" }}>
              <div className="row" style={{ gap: 14, alignItems: "flex-start" }}>
                <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)", width: 130 }}>{e.ts}</div>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor, marginTop: 6, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{e.action}</div>
                  <div className="muted" style={{ fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{e.note}</div>
                  {/* Before / After snapshot for scope decisions */}
                  {isScope && e.scopeChange && /approved|declined|rework/i.test(e.action) && (
                    <ScopeBeforeAfter sc={e.scopeChange} />
                  )}
                </div>
                <div className="muted" style={{ fontSize: 11.5 }}>{e.actor}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScopeBeforeAfter({ sc }) {
  const before = sc.before || { selectedFacilityIds: [] };
  const after  = sc.after  || before;
  const beforeIds = before.selectedFacilityIds || [];
  const afterIds  = after.selectedFacilityIds || [];
  const nameOf = (id) => {
    const f = (typeof findFacility === "function") ? findFacility(id) : null;
    return f && f.facility ? f.facility.name : id;
  };
  return (
    <div style={{
      marginTop: 8, padding: 10, background: "var(--surface-2)",
      border: "1px solid var(--line)", borderRadius: 6,
      display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, fontSize: 12,
    }}>
      <div>
        <div className="muted" style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 4 }}>Before</div>
        <div className="mono" style={{ fontSize: 11, color: "var(--ink-2)", marginBottom: 4 }}>
          {before.cascade ? "Cascade · all facilities" : `${beforeIds.length} facilit${beforeIds.length === 1 ? "y" : "ies"}`}
        </div>
        {!before.cascade && beforeIds.map(id => (
          <div key={"b-" + id} style={{ padding: "2px 0", lineHeight: 1.45 }}>
            <span className="mono muted" style={{ fontSize: 10.5, marginRight: 6 }}>{id}</span>{nameOf(id)}
          </div>
        ))}
      </div>
      <div>
        <div className="muted" style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, marginBottom: 4 }}>After</div>
        <div className="mono" style={{ fontSize: 11, color: "var(--ink-2)", marginBottom: 4 }}>
          {after.cascade ? "Cascade · all facilities" : `${afterIds.length} facilit${afterIds.length === 1 ? "y" : "ies"}`}
        </div>
        {!after.cascade && afterIds.map(id => {
          const wasNew = !beforeIds.includes(id);
          return (
            <div key={"a-" + id} style={{ padding: "2px 0", lineHeight: 1.45, color: wasNew ? "var(--ok)" : "var(--ink)" }}>
              <span className="mono muted" style={{ fontSize: 10.5, marginRight: 6 }}>{id}</span>{nameOf(id)}{wasNew && " (new)"}
            </div>
          );
        })}
        {!after.cascade && beforeIds.filter(id => !afterIds.includes(id)).map(id => (
          <div key={"d-" + id} style={{ padding: "2px 0", lineHeight: 1.45, color: "var(--severe)", textDecoration: "line-through" }}>
            <span className="mono muted" style={{ fontSize: 10.5, marginRight: 6, textDecoration: "none" }}>{id}</span>{nameOf(id)}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Closed / Closure-pending banners ─────────────────────────────── */
function ClosedBanner({ c }) {
  const cr = c.closureRequest || {};
  return (
    <div className="card" style={{ marginBottom: 12, borderLeft: "3px solid var(--ink-3)", background: "var(--surface-2)" }}>
      <div style={{ padding: "12px 16px", display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ width: 36, height: 36, borderRadius: 6, background: "var(--bg-2)", display: "grid", placeItems: "center", color: "var(--ink-2)", fontWeight: 700, fontSize: 18, flexShrink: 0 }}>✓</div>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Case closed — read-only</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
            Closed on <span className="mono">{cr.decisionOn || c.lastUpdate}</span> by {cr.decisionBy || c.approver} · requested by {cr.requestedBy || c.owner} on <span className="mono">{cr.requestedOn || "—"}</span>
          </div>
          {cr.decisionNote && <div style={{ fontSize: 12.5, marginTop: 8, padding: 8, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 4, lineHeight: 1.5 }}><b>Approver note:</b> {cr.decisionNote}</div>}
        </div>
        <span className="status-pill status-closed">Closed</span>
      </div>
    </div>
  );
}

function ClosurePendingBanner({ c }) {
  const cr = c.closureRequest || {};
  return (
    <div className="card" style={{ marginBottom: 12, borderLeft: "3px solid var(--warn)", background: "var(--warn-bg)" }}>
      <div style={{ padding: "12px 16px", display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ width: 36, height: 36, borderRadius: 6, background: "var(--surface)", display: "grid", placeItems: "center", color: "var(--warn-ink)", fontWeight: 700, flexShrink: 0 }}>⏱</div>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: "var(--warn-ink)" }}>Closure request awaiting approver decision</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
            Submitted by {cr.requestedBy || c.owner} on <span className="mono">{cr.requestedOn || c.lastUpdate}</span> · routed to {c.approver}
          </div>
          {cr.justification && <div style={{ fontSize: 12.5, marginTop: 8, padding: 8, background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 4, lineHeight: 1.5 }}>{cr.justification}</div>}
        </div>
      </div>
    </div>
  );
}

/* ── Closure request modal ────────────────────────────────────────── */
function ClosureModal({ c, onClose, onSubmit }) {
  const [justification, setJustification] = useCS("");
  const [criteria, setCriteria] = useCS({ covenant: false, liquidity: false, ratings: false, dpd: false, rmSignoff: false });
  const [lastReview, setLastReview] = useCS("");
  const minLen = 40;
  const allCriteriaMet = Object.values(criteria).every(Boolean);
  const valid = justification.trim().length >= minLen && allCriteriaMet;
  const charsLeft = Math.max(0, minLen - justification.trim().length);

  const checks = [
    { id: "covenant", label: "No covenant breach in last 3 monthly reviews" },
    { id: "liquidity", label: "Liquidity headroom restored above policy threshold" },
    { id: "ratings", label: "PD rating stable or improved over last 90 days" },
    { id: "dpd", label: "Days-past-due at zero across all in-scope facilities" },
    { id: "rmSignoff", label: "Relationship Manager has confirmed normalized relationship" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,18,25,0.45)", zIndex: 100, display: "grid", placeItems: "center", padding: 24 }} onClick={onClose}>
      <div className="card" onClick={e => e.stopPropagation()} style={{ width: "min(720px, 100%)", maxHeight: "90vh", display: "flex", flexDirection: "column", background: "var(--surface)" }}>
        <div className="card-h" style={{ borderBottom: "1px solid var(--line)" }}>
          <span style={{ fontWeight: 600 }}>Request case closure</span>
          <span className="mono muted" style={{ fontSize: 11, marginLeft: 8 }}>{c.id}</span>
          <span style={{ flex: 1 }} />
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>

        <div style={{ padding: 18, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.6 }}>
            Closure removes <b>{c.entity}</b> from active monitoring. The request is routed to <b>{c.approver}</b> for decision; approval makes the case read-only with full audit trail retained.
          </div>

          <div>
            <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, color: "var(--ink-2)", marginBottom: 8 }}>Exit criteria — all must be confirmed</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {checks.map(ck => (
                <label key={ck.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 6, background: criteria[ck.id] ? "var(--ok-bg)" : "var(--surface-2)", cursor: "pointer", fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={criteria[ck.id]}
                    onChange={e => setCriteria({ ...criteria, [ck.id]: e.target.checked })}
                    style={{ marginTop: 2 }}
                  />
                  <span>{ck.label}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="f">
            <span className="row">
              Closure justification <span style={{ color: "var(--severe)" }}>*</span>
              <span className="muted right" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                {charsLeft > 0 ? `${charsLeft} more characters required` : `${justification.trim().length} chars`}
              </span>
            </span>
            <textarea
              className="textarea"
              rows="5"
              value={justification}
              onChange={e => setJustification(e.target.value)}
              placeholder="Explain why this case should be closed: what changed, what evidence supports exit, any residual risk."
            />
          </label>

          <label className="f">
            <span>Last monthly review summary <span className="muted" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>(optional context for approver)</span></span>
            <textarea
              className="textarea"
              rows="3"
              value={lastReview}
              onChange={e => setLastReview(e.target.value)}
              placeholder="e.g. 2026-04-15 — Trend stable, no covenant breach, RM confirmed normalized relationship."
            />
          </label>

          {!valid && (
            <div style={{ fontSize: 11.5, padding: 8, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 4, color: "var(--ink-2)" }}>
              {!allCriteriaMet && <div>· Confirm all exit criteria above.</div>}
              {justification.trim().length < minLen && <div>· Provide at least {minLen} characters of justification.</div>}
            </div>
          )}
        </div>

        <div style={{ borderTop: "1px solid var(--line)", padding: "12px 18px", display: "flex", gap: 8, justifyContent: "flex-end", background: "var(--surface-2)" }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-accent"
            disabled={!valid}
            onClick={() => onSubmit({
              justification: justification.trim(),
              exitCriteria: criteria,
              lastReview: lastReview.trim(),
            })}
          >
            Submit for approval
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Scope-change banners ─────────────────────────────────────────── */
function ScopeChangeBanner({ c, onSubmit, onDiscard }) {
  const psc = c.pendingScopeChange || { additions: [], exclusions: [] };
  const adds = psc.additions || [], rems = psc.exclusions || [];
  const total = adds.length + rems.length;
  return (
    <div style={{ background: "var(--warn-bg)", borderLeft: "3px solid var(--warn)", padding: "10px 14px", display: "flex", alignItems: "center", gap: 12, fontSize: 12.5 }}>
      <span style={{ fontWeight: 600, color: "var(--warn-ink)" }}>Scope-change mode</span>
      <span style={{ color: "var(--warn-ink)", flex: 1 }}>
        {total === 0 ? "Click facilities in the hierarchy to add or remove them from this active case." :
          <>{adds.length > 0 && <>+{adds.length} addition{adds.length > 1 ? "s" : ""}</>}{adds.length > 0 && rems.length > 0 && " · "}{rems.length > 0 && <>−{rems.length} removal{rems.length > 1 ? "s" : ""}</>} drafted</>
        }
      </span>
      {total > 0 && <button className="btn btn-ghost" onClick={onDiscard}>Discard</button>}
      {total > 0 && <button className="btn btn-accent" onClick={onSubmit}>Submit for approval</button>}
    </div>
  );
}
function ScopeChangeDraftBanner({ c, onResume, onDiscard }) {
  const psc = c.pendingScopeChange || { additions: [], exclusions: [] };
  const adds = (psc.additions || []).length, rems = (psc.exclusions || []).length;
  return (
    <div style={{ background: "var(--accent-2)", borderLeft: "3px solid var(--accent)", padding: "10px 14px", display: "flex", alignItems: "center", gap: 12, fontSize: 12.5 }}>
      <span style={{ fontWeight: 600, color: "var(--accent-ink)" }}>Scope change drafted</span>
      <span style={{ color: "var(--accent-ink)", flex: 1 }}>
        {adds > 0 && <>+{adds} addition{adds > 1 ? "s" : ""}</>}{adds > 0 && rems > 0 && " · "}{rems > 0 && <>−{rems} removal{rems > 1 ? "s" : ""}</>} not yet submitted.
      </span>
      <button className="btn btn-ghost" onClick={onDiscard}>Discard</button>
      <button className="btn btn-accent" onClick={onResume}>Resume editing</button>
    </div>
  );
}
function ScopeChangePendingBanner({ c }) {
  const psc = c.pendingScopeChange || { additions: [], exclusions: [] };
  const adds = (psc.additions || []).length, rems = (psc.exclusions || []).length;
  return (
    <div style={{ background: "var(--warn-bg)", borderLeft: "3px solid var(--warn)", padding: "10px 14px", display: "flex", alignItems: "center", gap: 12, fontSize: 12.5 }}>
      <span style={{ fontWeight: 600, color: "var(--warn-ink)" }}>Scope change pending approval</span>
      <span style={{ color: "var(--warn-ink)" }}>
        {adds > 0 && <>+{adds} addition{adds > 1 ? "s" : ""}</>}{adds > 0 && rems > 0 && " · "}{rems > 0 && <>−{rems} removal{rems > 1 ? "s" : ""}</>} routed to credit approver.
      </span>
    </div>
  );
}

/* ── Rationale modal (per-facility add/remove) ────────────────────── */
function RationaleModal({ info, onClose, onSubmit }) {
  const [text, setText] = useCS("");
  const minLen = 20;
  const ok = text.trim().length >= minLen;
  const verb = info.action === "add" ? "Add to scope" : "Remove from scope";
  const hint = info.action === "add"
    ? "Why does this facility need watchlist coverage now? (new exposure, deteriorating metric, contagion risk, etc.)"
    : "Why is this facility being removed from the case? (paid down, no longer at risk, transferred, etc.)";
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }} onClick={onClose}>
      <div style={{ background: "var(--surface)", borderRadius: 8, width: "min(560px, 100%)", boxShadow: "0 20px 60px rgba(15,23,42,0.25)" }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)" }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-2)", fontWeight: 600 }}>{verb}</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{info.name}</div>
        </div>
        <div style={{ padding: 18 }}>
          <label className="f">
            <span className="row">Rationale<span className="muted right" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{ok ? `${text.trim().length} chars` : `${minLen - text.trim().length} more required`}</span></span>
            <textarea className="textarea" rows="4" value={text} onChange={e => setText(e.target.value)} placeholder={hint} autoFocus />
          </label>
          <div style={{ fontSize: 11.5, color: "var(--ink-2)", marginTop: 8 }}>This rationale becomes part of the audit trail and is visible to the approver.</div>
        </div>
        <div style={{ borderTop: "1px solid var(--line)", padding: "12px 18px", display: "flex", gap: 8, justifyContent: "flex-end", background: "var(--surface-2)" }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-accent" disabled={!ok} onClick={() => onSubmit(text.trim())}>Stage change</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CaseView });
