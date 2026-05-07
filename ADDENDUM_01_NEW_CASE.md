# Addendum 01 — New Case Workflow

> Read this **after** `CLAUDE.md` and `CLAUDE_CODE_PROMPT.md`. This addendum closes a gap in the previous build: the New Case workflow was skipped. The source of truth is `src/new-case.jsx` (the 3-step wizard) and `src/case-view.jsx` (the draft case workspace the wizard hands off to). The screenshot `screenshots/new-case-draft.png` shows the post-wizard draft state and is the visual bar.

The wizard and the draft workspace are **two halves of one user story**. The wizard creates a `draft` case scoped to a hierarchy. The draft workspace is where the owner fills in the seven tabs and submits for approval.

---

## Where this lives in the build

Insert **between Phase 3 (Read-only screens) and Phase 4 (Workflow screens)** in `CLAUDE_CODE_PROMPT.md`. Treat it as **Phase 3.5 — New Case Wizard + Draft Workspace**. Ship a working preview at the end before moving to the rest of Phase 4.

```
web/app/(workspace)/new/page.tsx                    ← wizard host
web/components/new-case/
  WizardStepper.tsx
  Step1Entity.tsx
  Step2Scope.tsx
  Step3Initial.tsx
  ScopeSummary.tsx
web/app/(workspace)/cases/[id]/page.tsx             ← draft workspace (extended)
web/components/cases/
  CaseHeader.tsx
  StatusRail.tsx          ← 5-step rail: Draft · Pending · Approved · Closure · Closed
  ScopeStrip.tsx
  HierarchyPanel.tsx      ← left rail with Group › CP › Facility tree
  tabs/
    ClientInformationTab.tsx
    CaseOwnerTab.tsx
    RiskExposureTab.tsx
    GenericInformationTab.tsx
    BusinessSpecificTab.tsx
    HistoryAuditTab.tsx
api/app/routers/cases.py                            ← extended
api/app/services/case_service.py                    ← extended
api/app/schemas/case.py                             ← extended
```

---

## Wizard — three steps, no shortcuts

`src/new-case.jsx` is the binding spec. Recreate every state, validation rule, and copy string.

### Step 1 — Coverage level + entity

- Two-tab segmented control: **Group** | **Counterparty**.
- Search box filters by name and code (substring, case-insensitive). For Group tab, also matches a CP name inside any group.
- Group results list groups (`GRP-NWH` etc.) with CP count and aggregated drawn.
- Counterparty results list `{group, counterparty}` rows with industry · domicile · LEI snippet.
- Picking a row sets `picked = { group }` or `{ group, counterparty }`, **resets** `cascade=true`, clears selections.

### Step 2 — Hierarchy scope

Two distinct UIs depending on `level`:

**Counterparty level**
- Coverage segmented control: `Cascade — all facilities of this counterparty` | `Specific facilities only`.
- Cascade: facilities table is read-only with a faint check on every row; helper copy `"Case will cover every facility under this counterparty, including any new facility added later."`
- Specific: rows toggleable; show `{n} selected` in the card subtitle.
- Bottom: `<ScopeSummary>` showing facility count, total drawn (`fmtMoney`), avg LTV, max DPD, and the "(includes future facilities)" hint when cascade.

**Group level**
- Coverage segmented control: `Cascade — entire group` | `Specific counterparties / facilities`.
- Cascade copy: `"Case covers every counterparty and every facility currently in this group, plus any added later. Recommended for parent-driven covenant or rating actions."`
- Specific copy: `"Choose specific counterparties to include. Optionally drill into a counterparty to scope only some of its facilities."`
- For each CP in the group:
  - Top row with CP checkbox, name, id, industry · domicile, drawn total, facility count, **Drill in / Hide facilities** toggle.
  - When drilled in (and not cascade), inline facility scope: `All facilities` | `Specific`. `perCpFacs[cpId] = undefined` means all; an array means specific.
  - Per-facility table identical columns to the CP-level case: Facility, Type, Ccy, Drawn, LTV, DPD.
- `<ScopeSummary>` shows CP count, facility count, drawn, avg LTV, max DPD.

### Step 3 — Initial details

Three fields in a 3-up grid: **Watchlist since** (date, default today), **Initial WL-Flag** (FLAGS enum, default `amber`), **Primary reason** (REASONS list, default `Covenant Concern`). Below them, a `Background rationale` textarea (rows=4) with placeholder copy that adapts to level (group vs counterparty).

Footer note (light accent box):
> ℹ Saving will create a draft case scoped to the hierarchy above. You'll then complete the full Client / Case Owner / Risk / Generic / Business tabs before submitting for approval. *Group-level cases route to the group approver track.*

Submit button label: **Create draft & open case →**.

### Step gating

```
step2Valid =
  picked &&
  (cascade ||
    (level === "group"   && selCp.length > 0 && everySelectedCpHasAtLeastOneFacility) ||
    (level === "counterparty" && selFac.length > 0))
```

Continue button on Step 2 is disabled until `step2Valid` is true. Back buttons are always enabled.

---

## API — wizard creates a draft case

```
POST /api/v1/cases
```

Request schema (Pydantic):

```python
class CreateCaseRequest(BaseModel):
    level: Literal["group", "counterparty"]
    group_id: str
    counterparty_id: Optional[str] = None
    cascade: bool
    selected_counterparty_ids: list[str] = []     # group level, when not cascade
    per_cp_facility_ids: dict[str, list[str]] = {} # group level, when not cascade; absent key = all facs of that cp
    selected_facility_ids: list[str] = []          # counterparty level, when not cascade
    since_date: date
    flag: CaseFlag                                  # green | amber | orange | red
    reason: str                                     # validated against /reference/reasons
    background: str                                 # required, min 1 char
```

Server behaviour (in `case_service.create_draft`):

1. Resolve entity. For `level="group"` require `group_id` only; for `counterparty` require both ids and verify CP belongs to group.
2. Validate scope:
   - If `cascade`, ignore the selection arrays.
   - If group + not cascade: `selected_counterparty_ids` non-empty, every id ∈ group's CPs, and for any id in `per_cp_facility_ids` the array must be non-empty and a subset of that CP's facilities.
   - If CP + not cascade: `selected_facility_ids` non-empty and a subset of CP's facilities.
3. Materialise the **flattened facility set** at create-time (used for exposure/DPD KPIs on the case header). Store the *intent* (`cascade`, selection arrays) **and** the materialised `selected_facility_ids[]` so future facility additions cascade automatically when `cascade=true`.
4. Generate id `WL-YYYY-NNNN` (year-aligned monotonic counter).
5. Insert `Case` row with `status='draft'`, `owner_id = current_user.id`, `since_date`, `flag`, `reason`, scope fields above, and the typed `level`.
6. Insert one `AuditEntry`: `action="Case created"`, `note="Draft created via New Case wizard ({level} · {cascade?'cascade':'specific'})"`.
7. Return the full `CaseDetail` payload — the frontend navigates to `/cases/{id}/edit` immediately.

Returns `409` if the same user has an open `draft` against the same scope hash within the last 5 minutes (idempotency safety net).

RBAC: `case_owner` | `senior_case_owner`.

---

## Draft Workspace — what the screenshot shows

`screenshots/new-case-draft.png` is `/cases/{id}/edit` for a `draft` case. The same component renders for `pending`, `approved`, `update_req`, `closure_pending`, `handover` — chrome adapts; layout doesn't change.

### Header row

- Crumb: `Workspace › Case List › Case`.
- Title block: counterparty name (h1), small status pill (`Draft` chip with the matching flag dot), ID `WL-2026-0488` in mono, then a row of meta crumbs separated by `·`: industry, domicile, `On watch since YYYY-MM-DD`.
- Right-aligned action cluster:
  - `Cancel` (ghost) — discards unsaved edits, keeps draft.
  - `Save as draft` (warn / yellow) — persists field changes, status stays `draft`.
  - `Submit for approval` (accent / indigo) — `draft → pending`. Disabled until required fields across tabs are valid (see "Submission gate" below).

### Status rail (5 steps)

A horizontal stepper, current step highlighted in the accent indigo:

```
1 Draft · 2 Pending Approval · 3 Approved & Active · 4 Closure Pending · 5 Closed
```

Step states: `is-on` (current), `is-done` (passed), default (future). On `rework`, regress visually to step 1 with a small "Rework requested" sub-label. On `declined`, replace step 2 with a red "Declined" terminal.

### Scope strip

A single horizontal strip (full width) under the rail with label `SCOPE`, then crumbs:

```
[Northwind Holdings  GRP-NWH] › [Northwind Aerospace Ltd.  CP-1042] › [All facilities (cascade) · 3]
```

Right-aligned summary: `Scoped exposure $248.6M`, `Facilities 3`. Use `--accent-2` background and `--accent-ink` text on the active scope crumb.

Clicking the right-most chip opens an inline scope editor (Story 6 — already specced). Don't build that from this addendum; just leave the chip clickable and route to `cases/[id]/scope`.

### Hierarchy panel (left rail, 280px wide)

- Card titled **Hierarchy** with sub-label `Group › Counterparty › Facility`.
- `COVERAGE` segmented toggle: `Cascade` | `Specific` — read-only on draft (matches creation choice). Becomes interactive only via the explicit scope-change flow.
- Group node: `NORTHWIND HOLDINGS  GRP-NWH` with a building icon.
- Counterparty children indented; the active CP highlighted in indigo.
- Facility children further indented with `tree-cb` checkboxes pre-checked from `selectedFacilityIds`. Show the facility name + a right-aligned mono drawn amount.
- Section break `OTHER IN GROUP` listing CPs in the group **not** in scope, faded, with a small `+ x facilities` count — these are not interactive on draft view.
- Footer info pill: when `cascade=true`, show the accent-tinted note "Cascade: case applies to all current and future facilities of this counterparty." (or "of this group" at group level).

### Tabs (right column)

Seven tabs, exact labels:

```
Client Information · Case Owner · Risk / Exposure / Collateral · Generic Information · Business-Specific · History & Audit Trail
```

(That's six. The seventh — **Reviews** — only appears once status ≥ `approved`. Hide on draft.)

In the screenshot, **Client Information** is active. Build it as two cards in a 2-column grid:

#### Client Information — Identification card

| Field            | Source              | Behaviour                                                   |
|------------------|---------------------|-------------------------------------------------------------|
| Group            | `case.group_name`   | editable text input                                         |
| Group Code       | `case.group_id`     | read-only mono                                              |
| Counterparty Name| `cp.name`           | editable                                                    |
| Counterparty Code| `cp.id`             | read-only mono                                              |
| Domicile         | `cp.domicile`       | editable                                                    |
| Industry         | `cp.industry`       | editable                                                    |
| LEI              | `cp.lei`            | editable mono, validate as 20-char alnum                    |
| Public/Private   | static enum         | `<select>` Public / Private                                 |

#### Client Information — Relationship card

| Field             | Behaviour                            |
|-------------------|--------------------------------------|
| Relationship Manager | input, default `A. Patel`         |
| Coverage Team     | input, default `Industrials Coverage`|
| Customer Since    | read-only mono date                  |
| Annual Revenue    | input mono with `$` prefix           |
| Public/Private    | duplicated `<select>`                |
| Listing           | input mono (e.g. `NYSE: NWAE`)       |

Use the existing `<Field label>` + `<RO mono>` primitives from the prototype; in edit mode swap to `<input className="input">`. Don't redesign.

#### Other tabs — recreate from `src/case-view.jsx`

- **Case Owner** — owner block + delegate block + risk-outlook textarea.
- **Risk / Exposure / Collateral** — facilities table (mirrors hierarchy scope), exposure totals, LTV bar, recovery scenarios table.
- **Generic Information** — booking entity, division, region, regulatory programs, approval chain block.
- **Business-Specific** — industry-aware fields (order book, EBITDA margin, etc. — use the static set in the prototype).
- **History & Audit Trail** — chronological `AuditEntry` list. **Always read-only**; the only writer is `audit.py` on the server.

### Submission gate

`Submit for approval` is enabled when:

- `level === "group"` ? group fields valid : CP + group fields valid
- LEI validates (20 alnum)
- Background rationale on the case ≥ 20 characters
- Risk outlook on Case Owner tab non-empty
- Case Owner approval chain has at least the Author + Approver assigned

Enforce this on the **server** as well in `POST /cases/{id}/submit` — return `400` with field-level `details` if anything is missing. The frontend uses that response to highlight the offending tab.

---

## API — extended endpoints for the workspace

```
GET   /api/v1/cases/{id}                      → CaseDetail with scope, owner, kpis
PATCH /api/v1/cases/{id}                      → partial update; only owner; status must be draft|rework|update_req
POST  /api/v1/cases/{id}/submit               → draft|rework → pending; runs the gate above
POST  /api/v1/cases/{id}/discard              → draft → soft-deleted; only by owner; audit row written
GET   /api/v1/cases/{id}/audit                → chronological AuditEntry[]
GET   /api/v1/cases/{id}/facilities           → flattened facility set with current drawn/LTV/DPD
GET   /api/v1/reference/reasons               → REASONS list
GET   /api/v1/reference/hierarchy             → Group[] with nested CPs and facilities (for the wizard)
```

Every PATCH and POST writes an `AuditEntry`. The `note` field is short and human (`"Edited Identification block"`, `"Submitted for approval"`).

---

## Tests to add

### `api/`
- `test_create_case_validates_group_cascade` — reject `selected_counterparty_ids` outside group.
- `test_create_case_specific_requires_facility_per_cp` — group + specific must have a non-empty facility list per selected CP.
- `test_submit_gate_rejects_missing_lei` — 400 with `details.fields.lei`.
- `test_submit_promotes_status_and_audits` — `draft → pending` writes one audit row.
- `test_only_owner_can_patch_draft` — 403 for other case owners.

### `web/`
- Wizard step gating: Continue disabled until `step2Valid`.
- Submission gate: `Submit for approval` disabled until all required tabs are clean.
- Cascade hint visible exactly when `cascade=true`.

### Playwright
- Full path: open wizard → pick Northwind Aerospace Ltd. → Cascade → fill Step 3 → land on `/cases/WL-…/edit` → fill LEI + outlook → Submit → status pill becomes `Pending` and the case appears in the approver queue.
- Group-level path: pick Northwind Holdings → Specific, untick one CP, drill into another and pick 2 of 3 facilities → submit → scope strip on the resulting case shows correct counts.

---

## Fidelity checklist for this phase

Hold the build against `screenshots/new-case-draft.png` at 1440px:

- [ ] Header crumb, title size, status chip, action cluster match.
- [ ] Status rail: 5 steps, `Draft` highlighted in indigo, future steps muted.
- [ ] Scope strip uses `--accent-2` / `--accent-ink` for the active facility crumb; right-side `Scoped exposure` and `Facilities` labels in muted small caps.
- [ ] Hierarchy panel exact widths: card 280px, indent 16px per level, checkbox 14px square.
- [ ] Active CP node uses `--accent` background; faded "OTHER IN GROUP" rows at 55% opacity.
- [ ] Tab strip horizontal, underline indicator on `Client Information`.
- [ ] Identification + Relationship cards use a 2-column grid with the field labels in 11px caps.
- [ ] All identifiers (`WL-2026-0488`, `GRP-NWH`, `CP-1042`, `LEI`, `NYSE: NWAE`) in JetBrains Mono with `font-feature-settings: "tnum"`.
- [ ] No emoji, no AI-style cards, no gradient backgrounds.
- [ ] Light + dark themes both render.

---

## Hand back to Claude Code

After delivering this phase, ask Claude Code to:
1. Show the wizard at `/new` and walk one CP-cascade and one Group-specific path end-to-end.
2. Show the resulting draft at `/cases/{id}/edit` side-by-side with `screenshots/new-case-draft.png`.
3. Show `/cases` filtered to `status=draft` so the new draft is visible in the list.
4. Run the Playwright suite for this story and paste the trace.
