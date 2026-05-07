# CWLnext — Demo Run-of-Show

> One-page meeting notes. Read top-to-bottom; the cadence below is what you say in the room.

**Audience:** Risk leadership / sponsors / engineering partners.
**Length:** 30 min demo + 10 min Q&A.
**File to open:** `CreditWatchlist.html` (or the standalone bundle).
**Login as:** `R. Marlow` (Case Owner) for most of the flow; switch to `S. Chen` (Approver / CRO) when prompted in the script.

---

## 1 · Opening (2 min) — frame the problem

> "Today's watchlist process lives in spreadsheets and email. Approvals get lost, monthly reviews slip past deadline, and when a case escalates to the CRO the audit trail is reconstructed by hand. CWLnext is a single workbench that runs the end-to-end lifecycle — author, approve, monitor, escalate, close — with every action audited, and every threshold configurable per division."

Three things to call out before clicking anything:

- **One source of truth.** Every case has a stable id, a status machine, and a single record. No more parallel trackers.
- **RBAC + audit by default.** Every state transition writes an immutable audit entry; nothing about this is bolt-on.
- **Configurable, not hard-coded.** Thresholds (exposure, DPD, SLA, escalation triggers) are per-division parameters, not constants.

Set the scene visually: dark navigation rail, paper-warm canvas, monospaced numbers — "this looks like a control room, not a marketing site, on purpose."

---

## 2 · How we built it (2 min) — the elevator version

- **Spec-first.** A binding `CLAUDE.md` defines the data model, status machine, RBAC, and the escalation engine. Three addenda close gaps the first build missed (New Case wizard, Monthly Review fixes, MI & Reporting, CRO Escalations rebuild).
- **Prototype is the visual contract.** This HTML file is the source of truth for layout, density and copy. Backend engineers match it pixel-for-pixel.
- **One design system.** Inter + JetBrains Mono, four-tone status family (ok / warn / high / severe) tuned in OKLCH, 6/8/12px radii, no gradients. Documented in `SKILL_DESIGN_SYSTEM.md`.
- **Stack landing in production:** React + TypeScript front end, FastAPI + Postgres back end, role-aware API, audit log on every write.
- **Generated with AI assistance, then governed.** Spec written by humans; UI scaffolded with Claude; addenda used to course-correct each defect.

---

## 3 · Live walk-through (20 min) — tab by tab

> Demo strategy: **follow one case** through the whole lifecycle. Pick **WL-2026-0118 — Cascadia OpCo** as your hero case. Refer back to it on every screen.

### Tab A — Dashboard (2 min)

Click **Dashboard** in the nav. Key beats:

- KPI strip — *Active cases · % of book on watch · Overdue reviews · Open CRO escalations*. "Up = bad in risk land — that's why the delta is red when it grows."
- Tile gallery underneath — sorted by flag colour. Each tile is a case at a glance: flag, exposure, DPD, owner, last update.
- Hover a tile → ring + soft shadow. Click → go to the Case view.
- Top-bar search → "⌘K from anywhere lands you on a case."

> "This is what a Case Owner sees when they log in — what's mine, what's overdue, what's red."

### Tab B — Cases list (2 min)

Click **Cases**. Beats:

- Filter chips (flag, status, owner, division) + free-text search.
- Table with monospaced ids, exposure right-aligned, status pill, flag dot. **Up = bad** colour rule on DPD.
- "Watch how the status pill, the flag dot, and any escalation banner are three independent signals — we never collapse them. Redundancy is the readability."
- Click a row → **Cascadia OpCo** detail.

### Tab C — Case detail (3 min)

Two-column layout: 280px sticky rail on the left, content on the right.

- **Rail** holds the entity tree (group → counterparties → facilities) with tri-state checkboxes — same control we use everywhere.
- **Right column** is sectioned: Header (flag, status, exposure, owner, approver) → Tabs (Overview · Financials · History · Documents · Audit).
- On *Overview*: mitigation plan, exit criteria, key metrics, monthly review trend strip.
- On *Audit*: every state change with timestamp, actor, before/after.

> "Open the Audit tab — every action you take in this app shows up here. Compliance loves this slide."

### Tab D — New Case (3 min)

From the top-bar `New case` button.

- Wizard with the connected step bar (`steps`) — three states: default, on, done.
- **Step 1** — Group/CP/Facility scope: the same tri-state tree.
- **Step 2** — Reason + flag colour + financials + mitigation plan.
- **Step 3** — Approver routing (auto-suggested by exposure threshold and division).
- **Step 4** — Review & submit. Submit moves status to *Pending Approval*.
- Drafts auto-save; reload the wizard → you land on the same step. *(Note: New Case wizard is in Phase 3.5 — Addendum 01.)*

Switch to **`S. Chen` (Approver)** here. Show the same case appearing in their queue → they Approve → status flips to *Active*. Talk through *Send for Rework* and *Decline* paths.

### Tab E — Monthly Reviews (4 min) — the workflow money shot

Switch back to **`R. Marlow`**. Click **Monthly Reviews**.

- Tabs at the top: *Overdue · Due This Month · Submitted · Approved* with counts in tone-coloured chips.
- KPI strip: *Active cases in scope · Overdue · Due · Period completion %*.
- **Per-row flow:** click `Start review` on a Due row → modal opens. Walk through:
  - Risk Trend Indicator (Improving / Stable / Deteriorating — required).
  - Financial Commentary textarea (≥40 chars).
  - Risk Trend Assessment textarea (≥30 chars).
  - Confirmation checkbox unlocks **Submit for confirmation**.
- **Bulk flow:** master checkbox → all eligible Due rows selected, accent action bar appears → "Mark as 'No material update'" → confirmation modal lists every case → confirm → toast "✓ N cases marked — trend flags carried forward". *(Phase 4.1 — Addendum 02 fixes this.)*
- Switch to **Approver** view → *Submitted* tab → click `Review →` → **Confirm review**.

> "This is the regulatory headline: every active case gets a documented monthly touch, with a trend indicator, financial commentary and a risk assessment. Nothing slips."

### Tab F — CRO Escalations (3 min)

Switch role to **`S. Chen` (CRO)**. Click **CRO Escalations**.

- Header line: open count + aggregate exposure + high-severity badge.
- Trigger filter strip: *All triggers / Material change / Severity threshold / Prolonged*.
- Two columns: 340px tile gallery on the left (sorted high → medium → oldest first), detail pane on the right.
- Detail pane sections:
  1. Top-border severity card (red/amber).
  2. **"Why this case escalated"** banner — the auto-generated reason.
  3. KPIs (Exposure, PD, DPD, LTV, On Watch Since, Owner).
  4. Trigger signals — before/after pairs with directional arrows.
  5. Recent monthly trend strip.
  6. Prior CRO directions (audit trail).
- **Log CRO Direction** form: 3-up direction picker (Tighten / Maintain / Release / Handover…), required note ≥10 chars → Submit → case returns to normal workflow with the direction logged. *(Phase 4.1 — Addendum 02.)*

> "The point: escalations don't open a separate ticket. The case stays the case; the CRO's direction is just another audit entry on it."

### Tab G — MI & Reporting (2 min)

Click **MI & Reporting**.

- Three sub-tabs: *Trend & Development · Data Quality · Parameters*.
- **Trends:** four KPIs (coverage, % of book, new cases, time to resolve) + 2×2 chart grid (inflows/outflows, exposure by division, cases by industry, resolution distribution donut).
- **Data Quality:** unresolved issues — stale collateral, missing LEI, approver not assigned. One-click `Resolve` writes to audit.
- **Parameters:** global + per-division thresholds (exposure threshold, DPD trigger, SLA, review frequency, escalation triggers). Editing writes a diff to audit. *(Phase 4.2 — Addendum 03.)*

### Tab H — Administration (1 min)

Click **Administration & Master Data** for a quick sweep:

- *Users & Roles* — paginated user table with role/division filters.
- *Reference Data* — watchlist reasons, flag definitions, booking entities, industry taxonomy.
- *Workflow* — approval chain visualisation; configurable per division.
- *System Audit Log* — every action across the app, filterable.

---

## 4 · Wrap-up (3 min)

Three takeaways to land:

1. **Lifecycle is one record.** Author → approve → monitor → escalate → close, all on the same case id, with the audit log written automatically.
2. **Configurable, not hard-coded.** Every threshold, SLA, approval rule, and escalation trigger is a parameter — global default, per-division override.
3. **Built spec-first, with AI in the loop.** A binding spec drove the prototype; addenda close the gaps. The prototype is now the visual contract for engineering.

End with the roadmap:
- **Phase 3.5** — New Case wizard hardening (Addendum 01).
- **Phase 4.1** — Monthly Review fixes + CRO Escalations rebuild (Addendum 02).
- **Phase 4.2** — MI & Reporting rebuild (Addendum 03).
- **Phase 5** — Engine + jobs + full test coverage.
- **Phase 6** — UAT with two pilot divisions.

---

## 5 · Anticipated Q&A — quick answers

| Question | Answer |
|---|---|
| *Why a workbench instead of a dashboard?* | Risk officers don't browse, they work. Density, mono numerals and sticky chrome are deliberate — built for ≥1440px monitors, not phones. |
| *How do you handle very large exposures?* | Approval chain has Risk Committee endorsement above $250M, configurable per division. |
| *What's auditable?* | Every state transition, every parameter change, every CRO direction, every bulk attestation, every data-quality resolution. Diff stored before/after. |
| *Can a case have two open escalations?* | No. One open escalation per case; new triggers append to the existing record. |
| *Where does data come from?* | Core booking system feeds case scope and exposure nightly; financials uploaded per case; ratings via internal model API. |
| *AI in production?* | Today, AI was used for the prototype and addenda. Production runtime is deterministic — no LLM calls in the critical path. |

---

## 6 · Demo prep checklist

- [ ] Open `CreditWatchlist.html` in a clean window. Theme = light. Density = comfortable. Tab in the toolbar = Dashboard.
- [ ] Verify your hero case (`WL-2026-0118 Cascadia OpCo`) is on the Dashboard and on Monthly Reviews › Due.
- [ ] Pre-load `screenshots/05-monthly-reviews.png`, `06-cro-escalations.png`, `07-mi-reporting.png` as fallbacks if you need to talk through any tab whose addendum hasn't shipped yet.
- [ ] Have `SKILL_DESIGN_SYSTEM.md` open in a tab in case anyone asks about colours/type.
- [ ] Practice the role switch (Marlow ↔ Chen) — that's where demos usually fumble.
- [ ] Turn off notifications. Close Slack.

---

*Total speaking time ≈ 30 minutes. Slow down on Monthly Reviews and CRO Escalations — they're the workflow money shots.*
