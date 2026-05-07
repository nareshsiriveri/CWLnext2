# Addendum 02 — Monthly Review fixes + CRO Escalations rebuild

> Read **after** `CLAUDE.md`, `CLAUDE_CODE_PROMPT.md`, and `ADDENDUM_01_NEW_CASE.md`. This addendum closes three concrete defects in the previous build:
>
> 1. **Monthly Review — `Start review` button does nothing.**
> 2. **Monthly Review — bulk selection / bulk attestation not wired.**
> 3. **CRO Escalations — page renders empty; missing every panel from the prototype.**
>
> Source of truth: `src/monthly-review.jsx` + `src/cro-review.jsx`. Visual bar: `screenshots/05-monthly-reviews.png`, `screenshots/06-cro-escalations.png`. Treat this as **Phase 4.1**, run after Phase 4 lands, before Phase 5.

---

## Part A — Monthly Review fixes

### A1. `Start review` button is dead

**Symptom:** Clicking `Start review` (or `Review →` for approvers, `View` for read-only rows) does nothing.

**Root cause likely on the build:** the row action button is rendered but `onClick` is missing, the modal route is not registered, or the modal component is not exported / mounted.

**Fix — exact behaviour to implement**

The button opens `MonthlyReviewModal` for the selected case. Wire the click as in the prototype:

- `Due` / `Overdue` rows, role !== `approver`: button label `Start review`, accent style. Opens the modal in **edit mode**.
- `Submitted` rows, role === `approver`: button label `Review →`, accent style. Opens the modal in **read-only + approve** mode.
- All other states: button label `View`, ghost style. Opens the modal **read-only**.

**Modal contents (must all render):**

1. Header — `Monthly Review · {CURRENT_MONTH}` strapline, entity name, `WL-…` id, group, entity code, current `<MRStatusPill>`.
2. Snapshot card — 4-up grid: Exposure, PD Rating, DPD (severity-coloured), LTV.
3. **Risk Trend Indicator** — three radio cards (Improving / Stable / Deteriorating). Required.
4. **Financial Commentary** textarea — required, min **40** chars, char counter.
5. **Risk Trend Assessment** textarea — required, min **30** chars, char counter.
6. Attach financials button (no-op stub is fine).
7. Confirmation checkbox — required before submit becomes active.
8. **Review History** table — chronological prior periods with trend, submitted date, submitter, approver, outcome.
9. Footer — deadline label, `Save draft` (ghost), `Submit for confirmation` (accent, disabled until validation passes), and for approvers on `submitted` rows a `Confirm review` button.

**API wiring**

```
POST /api/v1/cases/{id}/reviews
  body: { trend: "improving"|"stable"|"deteriorating",
          commentary: string (>=40),
          riskAssessment: string (>=30),
          attachments?: AttachmentRef[] }
  → 200 MonthlyReview  (status="submitted")
  guards: case_owner of {id}; case.status NOT IN (draft, declined, closed)

POST /api/v1/reviews/{review_id}/approve
  → 200 MonthlyReview  (status="approved", outcome="approved")
  guards: approver

POST /api/v1/reviews/{review_id}/rework
  body: { note: string }
  → 200 MonthlyReview  (status="due", outcome="rework")
  guards: approver
```

Every endpoint writes one `AuditEntry` per the rules in `CLAUDE.md`.

**Frontend acceptance**

- [ ] Click `Start review` on a `Due` row → modal opens with empty fields.
- [ ] Click `Start review` on an `Overdue` row → modal opens with a red `Overdue` banner above the trend block.
- [ ] Submit disabled until trend chosen, commentary ≥ 40, assessment ≥ 30, confirmation checked.
- [ ] On submit, modal closes, row moves to `Submitted` tab with the chosen trend.
- [ ] Click `Review →` as approver on a `Submitted` row → modal opens read-only with `Confirm review` enabled.
- [ ] Click `View` on `Approved` row → modal opens read-only with no submit/approve buttons.

### A2. Bulk selection / bulk "No material update" not wired

**Symptom:** Checkbox column missing or not interactive. Bulk action bar never appears.

**Root cause likely on the build:** the per-row checkbox column was dropped, the master checkbox in the header wasn't rendered, or the eligibility/role gating that the prototype enforces was lost.

**Fix — exact behaviour to implement (matches `src/monthly-review.jsx`)**

**When the bulk column is shown**

```
bulkEnabled = (role !== "approver") AND (tab === "due" OR tab === "overdue")
```

Hide the column entirely on `Submitted` and `Approved` tabs and for approvers everywhere.

**Header checkbox**

- Tri-state. Use `indeterminate` when `0 < selected < eligible`.
- Click cycles: none → all-eligible → none.

**Per-row checkbox**

- Render only when `mr.status === "due" || mr.status === "overdue"`. Other rows render an empty `<td>` so the column stays aligned.
- Toggling adds/removes the case id from the `selected` Set. Don't propagate the click to the row's open-modal handler — `e.stopPropagation()` on the cell.
- Selected rows get a tinted background: `color-mix(in oklch, var(--accent) 6%, transparent)`.

**Bulk action bar (appears when `selectedInView.length > 0`)**

Sticky bar above the table body:

- Background `var(--accent-2)`, ink `var(--accent-ink)`.
- Left: `<strong>{n} selected</strong> · Bulk attestation will mark each as submitted with no material update — trend flag carried forward from prior period, case flag unchanged.`
- Right: `Clear` (ghost) · `Mark as "No material update" →` (accent).

**Confirmation modal** (open from the accent button)

- Title: `Mark {n} case(s) as "No material update"`.
- Body explains the four invariants:
  1. Status moves to **Submitted** for approver confirmation.
  2. Trend indicator is **carried forward unchanged** from the prior period.
  3. Case **flag remains unchanged**.
  4. Commentary records this as a bulk attestation (auditable).
- Scrollable list of the selected cases with id, name and the carried-forward trend chip.
- Footer: `Cancel` · `Confirm bulk attestation` (accent).

**Toast** on success: `✓ {n} case(s) marked "No material update" — trend flags carried forward.` Auto-dismiss at 4.5s.

**API wiring**

```
POST /api/v1/reviews/bulk-no-update
  body: { case_ids: string[] }
  → 200 { submitted: MonthlyReview[], skipped: { id, reason }[] }
  guards: case_owner role; every id must (a) belong to the caller, (b) be in due|overdue this period
  side-effects per case:
    - new MonthlyReview row, status="submitted", outcome="pending"
    - trend = previous period's trend (carry-forward)
    - commentary = "No material update — bulk attestation. ..." (canonical string in spec below)
    - risk_assessment = "No change to risk assessment. Trend indicator carried forward from prior period."
    - bulk = true (column on monthly_review)
    - one AuditEntry per case: action="Bulk no-material-update attestation"
    - case.flag UNCHANGED
```

Canonical commentary (server writes verbatim — keeps the audit trail searchable):

```
No material update — bulk attestation. Position vs. prior month is unchanged; mitigation plan and exit criteria remain in force.
```

**State invariants — guard against the previous regression**

- Switching tabs while items are selected: clear the selection iff the new tab disables bulk; otherwise preserve it.
- Switching role from owner to approver: clear the selection.
- After successful submit: clear the selection, close the confirm modal, close the table loading state, fire toast.

**Tests**

```python
# api/
def test_bulk_no_update_carries_trend_forward(): ...
def test_bulk_no_update_requires_due_or_overdue(): ...
def test_bulk_no_update_only_owners_cases(): ...
def test_bulk_writes_audit_per_case(): ...
def test_bulk_does_not_mutate_case_flag(): ...
```

```ts
// web/ Playwright
test("bulk no-material-update flow", async ({ page }) => {
  // login as Marlow
  // go to /monthly?tab=due
  // master checkbox → all rows tinted, bar shows N selected
  // click "Mark as 'No material update' →" → confirm modal lists the same N
  // confirm → toast appears, rows now in Submitted tab with carried-forward trend
});
```

**Visual acceptance** against `screenshots/05-monthly-reviews.png`:

- [ ] Bulk column 32px wide, header has the master checkbox, body checkboxes only on eligible rows.
- [ ] Selected row tint matches the spec mix.
- [ ] Bulk action bar uses `--accent-2` and `--accent-ink`; copy verbatim above.
- [ ] Confirm modal width 560px max, scroll list inside with mono ids.
- [ ] Toast bottom-right, dark surface, white ink, 4.5s.

---

## Part B — CRO Escalations rebuild

`screenshots/06-cro-escalations.png` is the bar. Source: `src/cro-review.jsx`. The whole page must come back; the previous build shipped an empty shell.

### B1. Page chrome

- Page title `CRO Escalations`.
- Sub: `Senior Risk Management review · {n} open · {fmtMoney(totalExposure)} aggregate exposure`.
- Right side of header: `{k} high-severity` chip in `tone-severe` when any high-severity escalations exist.
- Empty state — when zero open escalations: centered card with em-dash glyph, copy `No open escalations.` and the helper line about which triggers populate the queue.

### B2. Trigger filter strip

A row of clickable chips above the gallery:

- `All triggers <count>`
- One chip per `ESCALATION_TRIGGERS` entry (`material_change`, `severity_threshold`, `prolonged`) with its tone class and per-trigger count.
- Disabled (40% opacity) when count is 0; the active chip uses a 1px solid border in `currentColor`.
- Selecting a chip filters the gallery; `All` resets.

### B3. Two-column layout

`gridTemplateColumns: "340px 1fr"`, gap 16.

#### Left column — Escalation gallery

`<EscalationTile>` for each queued case:

- Outer card, left border `3px solid` in `var(--severe)` (high) or `var(--warn)` (medium).
- Top line: `<FlagChip>` · entity name · case id (mono).
- Middle row: trigger chip (with its tone class) + drawn-amount mono chip pushed right.
- Stats grid: `Triggered {date} · {Nd}` and `DPD {n}` (DPD coloured by severity bands).
- Active state: `is-active` class — same border, accent ring.
- Click sets `activeId`, replaces the right column's content.

Empty match: `No escalations match this trigger.` (dashed border placeholder).

**Sort order:** by severity (`high` → `medium` → `low`), then by `triggeredOn` ascending. Restore exactly.

#### Right column — Detail / Direction / Snapshot

A vertical stack of three cards:

**1. `<EscalationDetail>`**

- Card top border `3px solid` in severity colour.
- Card header: flag chip · entity · case id · `<StatusPill>` · trigger chip · right-aligned line `Escalated {date} · {N}d ago · by {actor}`.
- "Why this case escalated" banner: tinted `severe-bg` or `warn-bg`, left bar in severity colour, eyebrow label `WHY THIS CASE ESCALATED`, body = `escalation.reason`.
- KPI grid (3 cols, 2 rows): Exposure, PD Rating, DPD (severity-tinted), LTV, On Watch Since (small), Owner (small).
- **Trigger signals** — auto-fit grid of cards (`minmax(180px, 1fr)`). Each card: eyebrow label, then mono row `before  ↓/↑/→  after` with the after value coloured by direction.
- **Recent monthly review trend** — horizontal strip of monthly chips. Each chip background = `ok-bg` / `bg-2` / `severe-bg`, ink colour matches; shows `month` (mono) + capitalized trend. Render only if `monthlyReview.history` is non-empty.
- **Prior CRO directions on this escalation** — only when `directions[]` is non-empty. List of cards: bold direction label, ` · by {actor}`, right-aligned mono timestamp, then the note paragraph.

**2. `<CRODirectionForm>`**

- Card header `Log CRO Direction`, sub-line: `Direction will be logged in the audit trail; case returns to its normal workflow.`
- **Direction picker** — 3-column grid of `trend-pick` cards, one per `CRO_DIRECTIONS` entry. Each shows a tone-coloured dot, label and hint. Selected card gets `boxShadow: 0 0 0 3px {accent}25` and accent border.
- **Note textarea** — 4 rows, placeholder adapts to selected direction's hint, helper `(min 10 chars · required)`.
- Footer: muted line `Logged as <strong>S. Chen, CRO</strong> · case returns to normal workflow on submit`, right-aligned `Reset` (ghost) and `Submit direction` (primary, disabled until direction chosen and note ≥ 10 chars).
- On submit:
  - `POST /api/v1/cases/{id}/escalation/direction` (per `CLAUDE.md` § Escalation engine).
  - Append a new `CRODirection` to local state, mark `escalation.resolved=true`, store `resolvedDirection` and `resolvedBy`.
  - Pop the case from the queue, advance `activeId` to the next item.
  - **Do not mutate `case.status`.**

**3. `<CaseSnapshot>`**

- Card header `Case context`, sub `{group} · {industry} · {domicile}`.
- 2-up grid: `Watch reason` (uppercase eyebrow), `Approver`.
- Footer row: `Open full case →` (ghost) routes to `cases/[id]` with `window.__activeCase` set; right-aligned `Last update {lastUpdate}`.

### B4. Wiring contracts

```
GET  /api/v1/escalations?trigger=                  → Escalation[]  (with case + signals + directions + monthlyReview.history embedded)
GET  /api/v1/cases/{id}/escalation                 → Escalation
POST /api/v1/cases/{id}/escalation                 → manual escalate (triggered_by = caller)
POST /api/v1/cases/{id}/escalation/direction       → see CLAUDE.md DoD § User Story 7
```

Server returns `Escalation` already joined with the case header (`flag, status, exposure, dpd, ltv, owner, group, industry, domicile, monthlyReview.history`) so the page is one round-trip.

### B5. Visual acceptance against `screenshots/06-cro-escalations.png`

- [ ] Two-column layout with 340px left rail.
- [ ] Tile left border thickness exactly 3px; severity colours match.
- [ ] Detail card top border 3px in severity colour; banner uses tinted bg + matching left bar.
- [ ] KPI grid 3×2, mono numbers, severity tints on DPD.
- [ ] Trigger-signals cards in `auto-fit minmax(180px, 1fr)`; arrow glyph (↓/↑/→) coloured by direction.
- [ ] Monthly trend strip: equal-width chips, capitalised trend.
- [ ] Direction picker 3 columns; selected card has the `0 0 0 3px {accent}25` ring.
- [ ] Empty state copy and glyph match the prototype.
- [ ] Light **and** dark themes both render.

### B6. Tests

```python
# api/
def test_get_escalations_orders_high_first_then_oldest(): ...
def test_log_direction_resolves_escalation_and_writes_audit(): ...
def test_log_direction_does_not_change_case_status(): ...
def test_log_direction_rejects_short_note(): ...
def test_only_cro_can_log_direction(): ...
```

```ts
// Playwright
test("CRO sees queue, opens highest-severity case, logs Tighten direction", ...);
test("filtering by trigger reduces tiles and clears on All", ...);
test("after direction logged, queue advances and prior directions list grows", ...);
```

---

## Hand back to Claude Code

Ask Claude Code to:

1. Read `ADDENDUM_02_MONTHLY_AND_CRO.md` end-to-end, plus `src/monthly-review.jsx` and `src/cro-review.jsx`, plus the two screenshots.
2. Summarize the three defects and the planned fix back to me — **do not code yet**.
3. After my confirmation, ship the Monthly Review fixes (A1 + A2) as one PR with the API + UI + tests.
4. Then ship CRO Escalations rebuild as a second PR with the API + UI + tests.
5. For each PR provide: a Playwright trace, side-by-side screenshots vs `screenshots/05-…` and `06-…`, and the API contract diff.
