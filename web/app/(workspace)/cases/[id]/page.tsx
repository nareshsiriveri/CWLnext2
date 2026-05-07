"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCase, useCaseFacilities, useCaseAudit, useHierarchy } from "@/lib/api/hooks";
import { api } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import { FLAGS } from "@/lib/constants";
import FlagChip from "@/components/primitives/FlagChip";
import StatusPill from "@/components/primitives/StatusPill";
import type { FacilityOut, AuditEntryOut, GroupOut, CaseOut } from "@/lib/api/types";

const CASE_TABS = [
  { id: "client", label: "Client Information" },
  { id: "officer", label: "Case Owner" },
  { id: "risk", label: "Risk / Exposure / Collateral" },
  { id: "generic", label: "Generic Information" },
  { id: "business", label: "Business-Specific" },
  { id: "history", label: "History & Audit Trail" },
];

const STATUS_STEPS = [
  { id: "draft", n: 1, label: "Draft" },
  { id: "pending", n: 2, label: "Pending Approval" },
  { id: "approved", n: 3, label: "Approved & Active" },
  { id: "closure-pending", n: 4, label: "Closure Pending" },
  { id: "closed", n: 5, label: "Closed" },
];
const STATUS_ORDER = ["draft", "pending", "approved", "closure-pending", "handover", "closed"];

export default function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: c, isLoading, refetch } = useCase(id);
  const { data: facilities = [] } = useCaseFacilities(id);
  const { data: auditLog = [] } = useCaseAudit(id);
  const { data: hierarchy = [] } = useHierarchy();
  const [tab, setTab] = useState("client");
  const [submitting, setSubmitting] = useState(false);

  if (isLoading || !c) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "var(--ink-3)" }}>
        Loading case…
      </div>
    );
  }

  const isClosed = c.status === "closed";
  const isDraft = c.status === "draft" || c.status === "rework";
  const curIdx = STATUS_ORDER.indexOf(c.status);

  const group = hierarchy.find((g) => g.id === c.group_id);
  const counterparty = group?.counterparties.find((cp) => cp.id === c.counterparty_id);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await api.cases.submit(id);
      refetch();
    } catch {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="page-h" style={{ alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>
            <Link href="/cases" style={{ color: "var(--ink-2)" }}>
              Case List
            </Link>
            <span style={{ margin: "0 6px", color: "var(--ink-3)" }}>/</span>
            <span className="mono">{c.id}</span>
          </div>
          <h1 className="page-h-title row" style={{ gap: 12 }}>
            <FlagChip flag={c.flag} />
            {c.entity}
            {c.zone === "red" && (
              <span className="zone-badge zone-red">Red Zone</span>
            )}
          </h1>
          <div className="page-h-sub row" style={{ gap: 10 }}>
            <StatusPill status={c.status} />
            <span>·</span>
            <span>{c.industry}</span>
            <span>·</span>
            <span>{c.domicile}</span>
            <span>·</span>
            <span>
              On watch since <span className="mono">{c.since_date ?? "—"}</span>
            </span>
          </div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          {isClosed ? (
            <span
              className="chip"
              style={{
                background: "var(--surface-2)",
                color: "var(--ink-3)",
                borderColor: "var(--line-2)",
              }}
            >
              ■ Read-only — case closed
            </span>
          ) : isDraft ? (
            <>
              <button className="btn btn-ghost" onClick={() => router.push("/cases")}>Cancel</button>
              <button className="btn btn-warn">Save as draft</button>
              <button
                className="btn btn-accent"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Submitting…" : "Submit for approval"}
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost">Request closure…</button>
              <button className="btn btn-accent">Update case</button>
            </>
          )}
        </div>
      </div>

      {isClosed && <ClosedBanner c={c} />}

      <div className="steps" style={{ marginBottom: 16 }}>
        {STATUS_STEPS.map((s) => {
          const idx = STATUS_ORDER.indexOf(s.id);
          const cls = idx === curIdx ? "is-on" : idx < curIdx ? "is-done" : "";
          return (
            <div key={s.id} className={`step ${cls}`}>
              <span className="num">{s.n}</span>
              <span>{s.label}</span>
            </div>
          );
        })}
      </div>

      <div
        className="card"
        style={{
          marginBottom: 12,
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <span
          className="muted"
          style={{
            fontSize: 10.5,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            fontWeight: 600,
          }}
        >
          Scope
        </span>
        <div className="hierarchy-crumbs">
          <span className="crumb">
            {c.group_name} <span className="mono">{c.group_id}</span>
          </span>
          <span className="sep">›</span>
          <span className="crumb">
            {c.entity} <span className="mono">{c.entity_code}</span>
          </span>
          <span className="sep">›</span>
          {c.cascade ? (
            <span
              className="crumb tone-accent"
              style={{ background: "var(--accent-2)", color: "var(--accent-ink)" }}
            >
              All facilities (cascade) · {facilities.length}
            </span>
          ) : (
            <span className="crumb">
              {facilities.length} facilit{facilities.length === 1 ? "y" : "ies"} selected
            </span>
          )}
        </div>
        <span className="right" />
        <div className="row" style={{ gap: 14, fontSize: 11.5 }}>
          <span className="muted">Scoped exposure</span>
          <span className="mono" style={{ fontWeight: 600 }}>
            {formatMoney(c.exposure)}
          </span>
          <span className="muted">·</span>
          <span className="muted">Facilities</span>
          <span className="mono" style={{ fontWeight: 600 }}>
            {facilities.length}
          </span>
        </div>
      </div>

      <div className="case-layout">
        <aside className="case-rail card">
          <div
            className="card-h"
            style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 1 }}
          >
            Hierarchy
            <span className="h-sub">Group › Counterparty › Facility</span>
          </div>
          <div style={{ padding: 10 }}>
            <HierarchyTree c={c} facilities={facilities} group={group} counterparty={counterparty} />
          </div>
        </aside>

        <div>
          <div className="tabs">
            {CASE_TABS.map((t) => (
              <button
                key={t.id}
                className={`tab ${tab === t.id ? "is-on" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div style={{ paddingTop: 16 }}>
            {tab === "client" && <ClientTab c={c} cp={counterparty} group={group} editable={isDraft} />}
            {tab === "officer" && <OfficerTab c={c} />}
            {tab === "risk" && <RiskTab c={c} facilities={facilities} />}
            {tab === "generic" && <GenericTab c={c} />}
            {tab === "business" && <BusinessTab c={c} />}
            {tab === "history" && <HistoryTab auditLog={auditLog} />}
          </div>
        </div>
      </div>
    </>
  );
}

function HierarchyTree({
  c,
  facilities,
  group,
  counterparty,
}: {
  c: { cascade: boolean; selected_facility_ids: string[] | null; entity: string; entity_code: string; group_name: string; group_id: string | null };
  facilities: FacilityOut[];
  group?: GroupOut;
  counterparty?: { id: string; name: string; facilities: FacilityOut[] };
}) {
  const allFacs = counterparty?.facilities ?? facilities;
  const sel = c.cascade ? allFacs.map((f) => f.id) : (c.selected_facility_ids ?? []);

  return (
    <div className="tree">
      <div className="row" style={{ padding: "6px 4px 10px", borderBottom: "1px solid var(--line)", marginBottom: 8 }}>
        <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-2)", fontWeight: 600, flex: 1 }}>
          Coverage
        </span>
        <div className="seg" style={{ opacity: 0.65 }}>
          <button className={c.cascade ? "is-on" : ""} disabled>Cascade</button>
          <button className={!c.cascade ? "is-on" : ""} disabled>Specific</button>
        </div>
      </div>

      <div className="tree-grp">
        <div className="tree-grp-h">
          ▣ <span>{c.group_name}</span>
          <span className="mono" style={{ marginLeft: "auto" }}>{c.group_id}</span>
        </div>
        <div className="tree-row cp is-on">
          <span style={{ width: 10 }} />
          <span className="label">{c.entity}</span>
          <span className="meta">{c.entity_code}</span>
        </div>
        {allFacs.map((f) => {
          const checked = sel.includes(f.id);
          return (
            <div key={f.id} className={`tree-row fac ${checked ? "is-on" : ""}`}>
              <div className={`tree-cb ${checked ? "checked" : ""}`} />
              <span className="label" style={{ fontWeight: checked ? 500 : 400, flex: 1 }}>{f.name}</span>
              <span className="meta">{formatMoney(f.drawn)}</span>
            </div>
          );
        })}
      </div>

      {group && group.counterparties.length > 1 && (
        <div className="tree-grp">
          <div className="tree-grp-h" style={{ paddingTop: 10 }}>
            <span style={{ flex: 1 }}>Other in group</span>
          </div>
          {group.counterparties
            .filter((x) => x.id !== c.entity_code)
            .map((cp) => (
              <div key={cp.id} className="tree-row cp" style={{ opacity: 0.6 }}>
                <span style={{ width: 10 }} />
                <span className="label">{cp.name}</span>
                <span className="meta">{cp.facilities.length} fac.</span>
              </div>
            ))}
        </div>
      )}

      {c.cascade && (
        <div style={{ padding: 8, marginTop: 6, fontSize: 11.5, color: "var(--accent-ink)", background: "var(--accent-2)", borderRadius: 6 }}>
          Cascade: case applies to all current and future facilities of this counterparty.
        </div>
      )}
    </div>
  );
}

function RO({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <div
      className={`input ${mono ? "mono" : ""}`}
      style={{ background: "var(--surface-2)", color: "var(--ink)", cursor: "default" }}
    >
      {children || "—"}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="f">
      <span className="row">
        {label}
        {hint && (
          <span className="muted right" style={{ fontSize: 10.5, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
            {hint}
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

function ClientTab({
  c,
  cp,
  group,
  editable,
}: {
  c: { entity: string; entity_code: string; group_name: string; group_id: string | null; domicile: string; industry: string };
  cp?: { lei: string };
  group?: { id: string };
  editable?: boolean;
}) {
  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-h">Identification</div>
        <div className="card-b grid-2">
          <Field label="Group">
            {editable ? <input className="input" defaultValue={c.group_name} /> : <RO>{c.group_name}</RO>}
          </Field>
          <Field label="Group Code"><RO mono>{group?.id ?? c.group_id}</RO></Field>
          <Field label="Counterparty Name">
            {editable ? <input className="input" defaultValue={c.entity} /> : <RO>{c.entity}</RO>}
          </Field>
          <Field label="Counterparty Code"><RO mono>{c.entity_code}</RO></Field>
          <Field label="Domicile">
            {editable ? <input className="input" defaultValue={c.domicile} /> : <RO>{c.domicile}</RO>}
          </Field>
          <Field label="Industry">
            {editable ? <input className="input" defaultValue={c.industry} /> : <RO>{c.industry}</RO>}
          </Field>
          <Field label="LEI">
            {editable ? <input className="input mono" defaultValue={cp?.lei ?? ""} placeholder="20-char alphanumeric" /> : <RO mono>{cp?.lei ?? "—"}</RO>}
          </Field>
          <Field label="Public/Private">
            {editable ? (
              <select className="select" defaultValue="Public">
                <option>Public</option>
                <option>Private</option>
              </select>
            ) : <RO>Public</RO>}
          </Field>
        </div>
      </div>
      <div className="card">
        <div className="card-h">Relationship</div>
        <div className="card-b grid-2">
          <Field label="Relationship Manager">
            {editable ? <input className="input" defaultValue="A. Patel" /> : <RO>A. Patel</RO>}
          </Field>
          <Field label="Coverage Team">
            {editable ? <input className="input" defaultValue="Industrials Coverage" /> : <RO>Industrials Coverage</RO>}
          </Field>
          <Field label="Customer Since"><RO mono>2014-08-22</RO></Field>
          <Field label="Annual Revenue">
            {editable ? <input className="input mono" defaultValue="$3.4B" /> : <RO mono>$3.4B</RO>}
          </Field>
          <Field label="Public/Private">
            {editable ? (
              <select className="select" defaultValue="Public">
                <option>Public</option>
                <option>Private</option>
              </select>
            ) : <RO>Public</RO>}
          </Field>
          <Field label="Listing">
            {editable ? <input className="input mono" defaultValue="NYSE: NWAE" /> : <RO mono>NYSE: NWAE</RO>}
          </Field>
        </div>
      </div>
    </div>
  );
}

function OfficerTab({ c }: { c: { since_date: string | null; flag: string; reason: string } }) {
  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-h">Watchlist Case</div>
        <div className="card-b col-stack">
          <div className="grid-2">
            <Field label="On watch since"><RO mono>{c.since_date ?? "—"}</RO></Field>
            <Field label="WL-Flag">
              <div className="seg">
                {Object.entries(FLAGS).map(([k, m]) => (
                  <button key={k} disabled className={c.flag === k ? "is-on" : ""}>
                    <span className={`flag-dot ${m.cls}`} style={{ marginRight: 4 }} />
                    {m.label}
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <Field label="Primary Reason"><RO>{c.reason}</RO></Field>
          <Field label="Background Rationale" hint="Why this counterparty is on watch">
            <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>
              Q4 results came in 18% below management guidance. Leverage covenant headroom narrowed to 0.4x against a 3.75x test. Continued cash burn through Q1.
            </p>
          </Field>
          <Field label="Status update / risk assessment">
            <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>
              Held a credit review call with the CFO on 14-Apr-2026. Independent advisor appointed by lender group on 18-Apr-2026 to validate the 13-week cash flow forecast.
            </p>
          </Field>
        </div>
      </div>
      <div className="card">
        <div className="card-h">Mitigation & Outlook</div>
        <div className="card-b col-stack">
          <Field label="Risk mitigation & remediation plan">
            <pre style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", whiteSpace: "pre-wrap", fontFamily: "var(--font)", fontSize: 13, lineHeight: 1.6 }}>
              {`1. Tightened reporting cadence — weekly liquidity, monthly covenant\n2. Standstill on incremental drawings under the RCF\n3. Negotiating covenant reset with 75bps margin step-up\n4. Pursuing additional collateral over spare-engine inventory ($28M)`}
            </pre>
          </Field>
          <Field label="Risk assessment (PD/LGD)">
            <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>
              PD elevated to 11% (vs. 4% at origination). LGD modeled at 32% base, 48% downside on forced fleet disposal.
            </p>
          </Field>
          <Field label="Risk outlook">
            <p style={{ margin: 0, padding: 10, border: "1px solid var(--line)", borderRadius: 6, background: "var(--surface-2)", lineHeight: 1.6 }}>
              Stabilizing in the near term subject to covenant amendment by end-Q2.
            </p>
          </Field>
        </div>
      </div>
    </div>
  );
}

function RiskTab({ c, facilities }: { c: { pd_rating: string; dpd: number; ltv: number; cascade: boolean }; facilities: FacilityOut[] }) {
  const totalDrawn = facilities.reduce((s, f) => s + f.drawn, 0);
  const totalLimit = facilities.reduce((s, f) => s + f.limit_amt, 0);

  return (
    <div className="col-stack">
      <div className="card">
        <div className="card-h">
          Facilities In Scope
          <span className="h-sub">
            {facilities.length} facilit{facilities.length === 1 ? "y" : "ies"} · {c.cascade ? "cascade" : "specific selection"}
          </span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Facility</th><th>Type</th><th>Ccy</th>
              <th style={{ textAlign: "right" }}>Limit</th>
              <th style={{ textAlign: "right" }}>Drawn</th>
              <th>Collateral</th><th>LTV</th><th>DPD</th><th>Maturity</th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((f) => (
              <tr key={f.id}>
                <td>
                  <div style={{ fontWeight: 500 }}>{f.name}</div>
                  <div className="mono muted" style={{ fontSize: 10.5 }}>{f.id}</div>
                </td>
                <td>{f.type}</td>
                <td className="mono">{f.currency}</td>
                <td className="mono" style={{ textAlign: "right" }}>{formatMoney(f.limit_amt)}</td>
                <td className="mono" style={{ textAlign: "right" }}>{formatMoney(f.drawn)}</td>
                <td>{f.collateral}</td>
                <td className="mono" style={{ color: f.ltv >= 85 ? "var(--severe)" : f.ltv >= 70 ? "var(--warn-ink)" : "var(--ink-2)" }}>{f.ltv}%</td>
                <td className="mono" style={{ color: f.dpd >= 30 ? "var(--severe)" : f.dpd > 0 ? "var(--warn-ink)" : "var(--ink-2)" }}>{f.dpd}</td>
                <td className="mono">{f.maturity}</td>
              </tr>
            ))}
            {facilities.length === 0 && (
              <tr><td colSpan={9} className="muted" style={{ textAlign: "center", padding: 20 }}>No facilities in scope.</td></tr>
            )}
            <tr style={{ borderTop: "2px solid var(--line-2)", fontWeight: 600 }}>
              <td colSpan={3}>Total</td>
              <td className="mono" style={{ textAlign: "right" }}>{formatMoney(totalLimit)}</td>
              <td className="mono" style={{ textAlign: "right" }}>{formatMoney(totalDrawn)}</td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-h">Exposure Summary</div>
          <div className="card-b col-stack" style={{ gap: 12 }}>
            <div className="grid-2">
              <Field label="Total Drawn"><RO mono>{formatMoney(totalDrawn)}</RO></Field>
              <Field label="Total Commitments"><RO mono>{formatMoney(totalLimit)}</RO></Field>
              <Field label="Potential Loss"><RO mono>{formatMoney(totalDrawn * 0.18)}</RO></Field>
              <Field label="PD Rating"><RO mono>{c.pd_rating}</RO></Field>
              <Field label="Days Past Due (max)"><RO mono>{Math.max(0, ...facilities.map((f) => f.dpd))}</RO></Field>
              <Field label="Regulatory Risk"><RO>{c.dpd > 30 ? "5 — High" : c.dpd > 0 ? "4 — Elevated" : "2 — Moderate"}</RO></Field>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-h">Coverage Scenarios</div>
          <div className="card-b col-stack">
            <Field label="Loan-to-Value (weighted)">
              <div>
                <div className="row">
                  <span className="mono" style={{ flex: 1 }}>{c.ltv}%</span>
                  <span className="muted" style={{ fontSize: 11 }}>{c.ltv >= 85 ? "High" : c.ltv >= 70 ? "Elevated" : "Comfortable"}</span>
                </div>
                <div className={`bar ${c.ltv >= 85 ? "tone-severe" : c.ltv >= 70 ? "tone-warn" : "tone-ok"}`}>
                  <i style={{ width: `${c.ltv}%` }} />
                </div>
              </div>
            </Field>
            <table className="table" style={{ fontSize: 11.5, marginTop: 4 }}>
              <thead><tr><th>Scenario</th><th>Recovery</th><th>Net loss</th></tr></thead>
              <tbody>
                <tr><td>Base</td><td className="mono">68%</td><td className="mono">{formatMoney(totalDrawn * 0.32)}</td></tr>
                <tr><td>Stress</td><td className="mono">52%</td><td className="mono">{formatMoney(totalDrawn * 0.48)}</td></tr>
                <tr><td>Fire-sale</td><td className="mono">35%</td><td className="mono">{formatMoney(totalDrawn * 0.65)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function GenericTab({ c }: { c: { division: string; approver?: { name: string } | null; owner?: { name: string } | null } }) {
  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-h">Generic Information</div>
        <div className="card-b grid-2">
          <Field label="Booking Entity"><RO>London Branch</RO></Field>
          <Field label="Division"><RO>{c.division}</RO></Field>
          <Field label="Business Unit"><RO>Industrials Coverage</RO></Field>
          <Field label="Currency"><RO mono>USD</RO></Field>
          <Field label="Review Frequency"><RO>Monthly</RO></Field>
          <Field label="Next Review"><RO mono>2026-05-22</RO></Field>
        </div>
      </div>
      <div className="card">
        <div className="card-h">Approval Chain</div>
        <div className="card-b">
          {[
            { who: c.owner?.name ?? "R. Marlow", role: "Case Owner (Author)", when: "2026-04-22" },
            { who: c.approver?.name ?? "S. Chen", role: "Head of Credit Risk (Approver)", when: "Pending" },
            { who: "M. Adeyemi", role: "Risk Committee (Endorser)", when: "—" },
          ].map((x) => (
            <div key={x.who} className="row" style={{ padding: "10px 0", borderTop: "1px solid var(--line)", gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--accent-2)", color: "var(--accent-ink)", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 11 }}>
                {x.who.split(" ").map((s) => s[0]).join("")}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{x.who}</div>
                <div className="muted" style={{ fontSize: 11.5 }}>{x.role}</div>
              </div>
              <div className="mono muted" style={{ fontSize: 11 }}>{x.when}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BusinessTab({ c }: { c: { industry: string } }) {
  return (
    <div className="card">
      <div className="card-h">
        Business-Specific Information
        <span className="h-sub">Industry: {c.industry}</span>
      </div>
      <div className="card-b grid-2">
        <Field label="Order Book / Backlog"><RO mono>$8.2B</RO></Field>
        <Field label="EBITDA Margin (TTM)"><RO mono>9.4%</RO></Field>
        <Field label="Net Leverage"><RO mono>4.1x</RO></Field>
        <Field label="Interest Coverage"><RO mono>2.3x</RO></Field>
        <Field label="Liquidity Headroom"><RO mono>$78M</RO></Field>
        <Field label="Maturity Wall (next 12m)"><RO mono>$120M RCF</RO></Field>
        <Field label="Key Counterparties"><RO>Pratt & Whitney, GE Aerospace</RO></Field>
        <Field label="Sector Catalysts"><RO>Pacific route expansion, OEM pricing discipline.</RO></Field>
      </div>
    </div>
  );
}

function HistoryTab({ auditLog }: { auditLog: AuditEntryOut[] }) {
  return (
    <div className="card">
      <div className="card-h">
        Audit Trail<span className="h-sub">{auditLog.length} events · system-of-record</span>
      </div>
      <div>
        {auditLog.length === 0 && (
          <div style={{ padding: 24, textAlign: "center", color: "var(--ink-3)" }}>No audit entries yet.</div>
        )}
        {auditLog.map((e, i) => {
          const dotColor = /declined/i.test(e.action)
            ? "var(--severe)"
            : /approved/i.test(e.action)
              ? "var(--ok)"
              : /rework/i.test(e.action)
                ? "var(--warn-ink)"
                : "var(--accent)";
          return (
            <div key={e.id} style={{ padding: "12px 16px", borderTop: i ? "1px solid var(--line)" : "none" }}>
              <div className="row" style={{ gap: 14, alignItems: "flex-start" }}>
                <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)", width: 130 }}>
                  {new Date(e.ts).toISOString().slice(0, 16).replace("T", " ")}
                </div>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor, marginTop: 6, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{e.action}</div>
                  <div className="muted" style={{ fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{e.note}</div>
                </div>
                <div className="muted" style={{ fontSize: 11.5 }}>{e.actor_id}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ClosedBanner({ c }: { c: { updated_at: string; approver?: { name: string } | null } }) {
  return (
    <div className="card" style={{ marginBottom: 12, borderLeft: "3px solid var(--ink-3)", background: "var(--surface-2)" }}>
      <div style={{ padding: "12px 16px", display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ width: 36, height: 36, borderRadius: 6, background: "var(--bg-2)", display: "grid", placeItems: "center", color: "var(--ink-2)", fontWeight: 700, fontSize: 18, flexShrink: 0 }}>
          ✓
        </div>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Case closed — read-only</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
            Closed on <span className="mono">{new Date(c.updated_at).toISOString().slice(0, 10)}</span> by {c.approver?.name ?? "Approver"}
          </div>
        </div>
        <span className="status-pill status-closed">Closed</span>
      </div>
    </div>
  );
}
