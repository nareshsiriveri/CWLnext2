// User Story 7 — Senior Risk Manager (CRO) reviews escalated cases.
// Cases escalate automatically (severity threshold, material risk change,
// prolonged without resolution). The CRO views each escalation, reviews
// signals + history, and logs a direction. Submitting the direction
// returns the case to its normal workflow with the decision logged.
const { useState: useCRS, useMemo: useCRM } = React;

function CROReview({ go, cases, setCases }) {
  const queue = useCRM(() => escalatedCases(cases).slice().sort((a, b) => {
    const sev = { high: 0, medium: 1, low: 2 };
    const sa = sev[a.escalation?.severity] ?? 1;
    const sb = sev[b.escalation?.severity] ?? 1;
    if (sa !== sb) return sa - sb;
    return (a.escalation?.triggeredOn || "").localeCompare(b.escalation?.triggeredOn || "");
  }), [cases]);

  const [activeId, setActiveId] = useCRS(window.__activeCase || queue[0]?.id);
  const c = queue.find(x => x.id === activeId) || queue[0];

  // Filter
  const [trigFilter, setTrigFilter] = useCRS("all");
  const visible = trigFilter === "all" ? queue : queue.filter(x => x.escalation?.triggerType === trigFilter);

  if (queue.length === 0) {
    return (
      <div className="page">
        <div className="page-h">
          <div>
            <h1 className="page-h-title">CRO Escalations</h1>
            <div className="page-h-sub">Senior Risk Management review queue — heightened risks needing CRO attention.</div>
          </div>
        </div>
        <div className="card">
          <div className="card-b" style={{ textAlign: "center", padding: 56, color: "var(--ink-3)" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>—</div>
            <div style={{ fontSize: 14, color: "var(--ink-2)" }}>No open escalations.</div>
            <div style={{ fontSize: 12, marginTop: 6 }}>Cases will appear here when severity thresholds, material changes or prolonged tenure trigger CRO review.</div>
          </div>
        </div>
      </div>
    );
  }

  // Counts by trigger
  const counts = queue.reduce((acc, x) => {
    const t = x.escalation?.triggerType || "—";
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {});

  // Aggregate exposure
  const totalExposure = queue.reduce((s, x) => s + (x.exposure || 0), 0);
  const sevHigh = queue.filter(x => x.escalation?.severity === "high").length;

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">CRO Escalations</h1>
          <div className="page-h-sub">Senior Risk Management review · {queue.length} open · {fmtMoney(totalExposure)} aggregate exposure</div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <span className="chip tone-severe" style={{ fontSize: 11 }}>{sevHigh} high-severity</span>
        </div>
      </div>

      {/* Trigger filter strip */}
      <div className="row" style={{ gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
        <button className={`chip ${trigFilter === "all" ? "tone-accent" : ""}`}
          style={{ cursor: "pointer", border: "1px solid", borderColor: trigFilter === "all" ? "var(--accent)" : "var(--line)", padding: "4px 10px", fontSize: 11.5 }}
          onClick={() => setTrigFilter("all")}>
          All triggers <span className="mono" style={{ marginLeft: 6, opacity: 0.7 }}>{queue.length}</span>
        </button>
        {Object.entries(ESCALATION_TRIGGERS).map(([k, meta]) => (
          <button key={k}
            className={`chip ${trigFilter === k ? meta.cls : ""}`}
            style={{ cursor: "pointer", border: "1px solid", borderColor: trigFilter === k ? "currentColor" : "var(--line)", padding: "4px 10px", fontSize: 11.5, opacity: counts[k] ? 1 : 0.4 }}
            disabled={!counts[k]}
            onClick={() => setTrigFilter(k)}>
            {meta.label} <span className="mono" style={{ marginLeft: 6, opacity: 0.7 }}>{counts[k] || 0}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 16 }}>
        {/* Left: escalation gallery */}
        <div className="col-stack" style={{ gap: 10 }}>
          {visible.map(q => <EscalationTile key={q.id} c={q} active={q.id === c?.id} onClick={() => setActiveId(q.id)} />)}
          {visible.length === 0 && (
            <div className="muted" style={{ fontSize: 12, padding: 16, textAlign: "center", border: "1px dashed var(--line-2)", borderRadius: 6 }}>
              No escalations match this trigger.
            </div>
          )}
        </div>

        {/* Right: detail + decision */}
        {c && c.escalation && (
          <div className="col-stack">
            <EscalationDetail c={c} />
            <CRODirectionForm c={c} cases={cases} setCases={setCases} go={go}
              afterSubmit={() => {
                const next = queue.filter(x => x.id !== c.id)[0];
                if (next) setActiveId(next.id);
              }}
            />
            <CaseSnapshot c={c} go={go} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tile ───────────────────────────────────────────────────────────
function EscalationTile({ c, active, onClick }) {
  const e = c.escalation;
  const trig = ESCALATION_TRIGGERS[e.triggerType] || { label: e.triggerType, cls: "" };
  const days = daysSince(e.triggeredOn);
  return (
    <div className={`case-tile ${active ? "is-active" : ""}`} onClick={onClick}
      style={{ borderLeft: `3px solid ${e.severity === "high" ? "var(--severe)" : "var(--warn)"}` }}>
      <div className="topline">
        <FlagChip f={c.flag} />
        <span className="name" style={{ flex: 1, fontSize: 13 }}>{c.entity}</span>
        <span className="id">{c.id}</span>
      </div>
      <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
        <span className={`chip ${trig.cls}`} style={{ fontSize: 10.5 }}>{trig.label}</span>
        <span className="chip mono" style={{ marginLeft: "auto", fontSize: 10.5 }}>{fmtMoney(c.exposure)}</span>
      </div>
      <div className="stats" style={{ paddingTop: 8 }}>
        <span className="k">Triggered</span><span className="v">{e.triggeredOn} · {days}d</span>
        <span className="k">DPD</span><span className="v" style={{ color: c.dpd >= 30 ? "var(--severe)" : c.dpd > 0 ? "var(--warn-ink)" : "var(--ink)" }}>{c.dpd}</span>
      </div>
    </div>
  );
}

function daysSince(d) {
  if (!d) return 0;
  const t = new Date(d).getTime();
  return Math.max(0, Math.round((TODAY.getTime() - t) / 86_400_000));
}

// ─── Right pane: escalation detail card ─────────────────────────────
function EscalationDetail({ c }) {
  const e = c.escalation;
  const trig = ESCALATION_TRIGGERS[e.triggerType] || { label: e.triggerType, cls: "" };
  const days = daysSince(e.triggeredOn);
  const sevColor = e.severity === "high" ? "var(--severe)" : "var(--warn)";
  return (
    <div className="card" style={{ borderTop: `3px solid ${sevColor}` }}>
      <div className="card-h">
        <FlagChip f={c.flag} />
        <span style={{ fontWeight: 600 }}>{c.entity}</span>
        <span className="mono muted" style={{ fontSize: 11 }}>{c.id}</span>
        <StatusPill s={c.status} />
        <span className={`chip ${trig.cls}`} style={{ fontSize: 11 }}>{trig.label}</span>
        <span className="right">
          <span className="muted" style={{ fontSize: 11.5 }}>Escalated {e.triggeredOn} · {days}d ago · by {e.triggeredBy}</span>
        </span>
      </div>
      <div className="card-b">
        {/* Reason banner */}
        <div style={{ padding: 12, background: e.severity === "high" ? "var(--severe-bg)" : "var(--warn-bg)", border: "1px solid", borderColor: sevColor, borderLeft: `3px solid ${sevColor}`, borderRadius: 6 }}>
          <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600, color: sevColor, marginBottom: 6 }}>Why this case escalated</div>
          <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--ink)" }}>{e.reason}</div>
        </div>

        {/* KPIs */}
        <div className="grid-3" style={{ marginTop: 14, marginBottom: 14 }}>
          <KPI label="Exposure" value={fmtMoney(c.exposure)} />
          <KPI label="PD Rating" value={c.pdRating} />
          <KPI label="DPD" value={c.dpd} tone={c.dpd >= 30 ? "severe" : c.dpd > 0 ? "warn" : null} />
          <KPI label="LTV" value={c.ltv + "%"} />
          <KPI label="On Watch Since" value={c.sinceDate} small />
          <KPI label="Owner" value={c.owner} small />
        </div>

        {/* Trigger signals */}
        <div className="section-title" style={{ margin: "0 0 8px" }}>Trigger signals</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
          {(e.signals || []).map((s, i) => (
            <div key={i} style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)" }}>
              <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-3)", fontWeight: 600 }}>{s.label}</div>
              <div className="mono row" style={{ gap: 6, marginTop: 4, fontSize: 13, fontWeight: 500 }}>
                <span style={{ color: "var(--ink-3)" }}>{s.before}</span>
                <span style={{ color: s.direction === "down" ? "var(--severe)" : s.direction === "up" ? "var(--ok)" : "var(--ink-3)" }}>
                  {s.direction === "down" ? "↓" : s.direction === "up" ? "↑" : "→"}
                </span>
                <span style={{ color: s.direction === "down" ? "var(--severe)" : "var(--ink)", fontWeight: 600 }}>{s.after}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly trend strip */}
        {c.monthlyReview?.history?.length > 0 && (
          <>
            <div className="section-title">Recent monthly review trend</div>
            <div className="row" style={{ gap: 4, flexWrap: "nowrap", overflowX: "auto" }}>
              {c.monthlyReview.history.map((h, i) => {
                const t = h.trend; // improving / stable / deteriorating
                const bg = t === "improving" ? "var(--ok-bg)" : t === "deteriorating" ? "var(--severe-bg)" : "var(--bg-2)";
                const ink = t === "improving" ? "var(--ok)" : t === "deteriorating" ? "var(--severe)" : "var(--ink-2)";
                return (
                  <div key={i} style={{ flex: 1, minWidth: 76, padding: "8px 10px", borderRadius: 4, background: bg, color: ink, border: "1px solid", borderColor: "transparent" }}>
                    <div className="mono" style={{ fontSize: 10.5, opacity: 0.8 }}>{h.month}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2, textTransform: "capitalize" }}>{t}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Past CRO directions on this case */}
        {(e.directions || []).length > 0 && (
          <>
            <div className="section-title">Prior CRO directions on this escalation</div>
            <div className="col-stack" style={{ gap: 6 }}>
              {e.directions.map((d, i) => (
                <div key={i} style={{ padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)" }}>
                  <div className="row" style={{ gap: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 12.5 }}>{d.directionLabel}</span>
                    <span className="muted" style={{ fontSize: 11 }}>· by {d.actor}</span>
                    <span className="right mono muted" style={{ fontSize: 11 }}>{d.ts}</span>
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 6, lineHeight: 1.55 }}>{d.note}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function KPI({ label, value, tone, small }) {
  const color = tone === "severe" ? "var(--severe)" : tone === "warn" ? "var(--warn-ink)" : "var(--ink)";
  return (
    <div>
      <div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      <div className="mono" style={{ fontSize: small ? 13 : 18, fontWeight: 600, color, marginTop: 2 }}>{value}</div>
    </div>
  );
}

// ─── Direction form ─────────────────────────────────────────────────
function CRODirectionForm({ c, cases, setCases, afterSubmit }) {
  const [direction, setDirection] = useCRS("");
  const [note, setNote] = useCRS("");
  const dirMeta = CRO_DIRECTIONS.find(d => d.id === direction);
  const requiresNote = !!direction; // every direction needs a note for the audit trail
  const noteValid = note.trim().length >= 10;
  const canSubmit = direction && noteValid;

  function submit() {
    if (!canSubmit) return;
    const today = new Date().toISOString().slice(0, 10);
    const ts = today + " " + new Date().toTimeString().slice(0, 5);
    const directionLabel = dirMeta?.label || direction;

    setCases(cases.map(x => {
      if (x.id !== c.id) return x;
      const escal = x.escalation || {};
      const newDirection = {
        ts,
        actor: "S. Chen, CRO",
        directionId: direction,
        directionLabel,
        note: note.trim(),
      };
      const directions = [...(escal.directions || []), newDirection];
      // Per User Story 7: direction is logged → case is returned to normal workflow.
      // We mark the escalation as resolved (preserving the audit trail) and clear isEscalated.
      return {
        ...x,
        lastUpdate: today,
        escalation: { ...escal, directions, resolved: true, resolvedOn: today, resolvedBy: "S. Chen, CRO", resolvedDirection: direction },
      };
    }));
    setNote("");
    setDirection("");
    if (afterSubmit) afterSubmit();
  }

  return (
    <div className="card">
      <div className="card-h">
        Log CRO Direction
        <span className="h-sub">Direction will be logged in the audit trail; case returns to its normal workflow.</span>
      </div>
      <div className="card-b col-stack">
        <div>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-2)", fontWeight: 600, marginBottom: 8 }}>Select direction</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {CRO_DIRECTIONS.map(d => {
              const on = direction === d.id;
              const accent = d.tone === "severe" ? "var(--severe)" : d.tone === "warn" ? "var(--warn)" : d.tone === "ok" ? "var(--ok)" : "var(--accent)";
              return (
                <button key={d.id} type="button" className="trend-pick"
                  onClick={() => setDirection(d.id)}
                  style={{
                    textAlign: "left", padding: "10px 12px", border: "1px solid",
                    borderColor: on ? accent : "var(--line)",
                    background: on ? "var(--surface)" : "var(--surface-2)",
                    boxShadow: on ? `0 0 0 3px ${accent}25` : "none",
                    borderRadius: 6, cursor: "pointer", color: "var(--ink)",
                  }}>
                  <div className="row" style={{ gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: accent, flexShrink: 0, marginTop: 5 }} />
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>{d.label}</span>
                  </div>
                  <div className="muted" style={{ fontSize: 11.5, marginTop: 4, lineHeight: 1.4, paddingLeft: 16 }}>{d.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <label className="f">
          <span className="row">
            CRO direction note <span className="muted" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400, marginLeft: 4 }}>(min 10 chars · required)</span>
          </span>
          <textarea className="textarea" rows="4" value={note}
            onChange={e => setNote(e.target.value)}
            placeholder={dirMeta ? `Provide direction for the case owner — ${dirMeta.hint.toLowerCase()}` : "Select a direction above, then add justification…"} />
        </label>

        <div className="row" style={{ gap: 8, justifyContent: "flex-end" }}>
          <span className="muted" style={{ fontSize: 11.5, marginRight: "auto" }}>
            Logged as <strong style={{ color: "var(--ink-2)" }}>S. Chen, CRO</strong> · case returns to normal workflow on submit
          </span>
          <button className="btn btn-ghost" onClick={() => { setDirection(""); setNote(""); }} disabled={!direction && !note}>Reset</button>
          <button className="btn btn-primary" disabled={!canSubmit} onClick={submit}>
            Submit direction
          </button>
        </div>
        {requiresNote && !noteValid && (
          <div className="muted" style={{ fontSize: 11.5, color: "var(--warn-ink)" }}>
            Add at least 10 characters of justification before submitting.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Compact case snapshot (link out to full case) ──────────────────
function CaseSnapshot({ c, go }) {
  return (
    <div className="card">
      <div className="card-h">
        Case context
        <span className="h-sub">{c.group} · {c.industry} · {c.domicile}</span>
      </div>
      <div className="card-b">
        <div className="grid-2">
          <div>
            <div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Watch reason</div>
            <div style={{ fontSize: 13, marginTop: 2 }}>{c.reason}</div>
          </div>
          <div>
            <div className="muted" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>Approver</div>
            <div style={{ fontSize: 13, marginTop: 2 }}>{c.approver}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 8, marginTop: 14 }}>
          <button className="btn btn-ghost" onClick={() => { window.__activeCase = c.id; go("case"); }}>Open full case →</button>
          <span className="right muted" style={{ fontSize: 11.5 }}>Last update {c.lastUpdate}</span>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CROReview });
