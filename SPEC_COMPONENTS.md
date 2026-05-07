# CWLnext — Component-Level Requirements Specification

> Reverse-engineered from the HTML prototype (`src/*.jsx`). This is the single source of truth for what each screen, component, workflow, and API endpoint must do. Every requirement traces back to the prototype behaviour.

---

## Table of Contents

1. [Shared Components & Design Tokens](#1-shared-components--design-tokens)
2. [Dashboard](#2-dashboard)
3. [Case List](#3-case-list)
4. [Case View (Detail)](#4-case-view-detail)
5. [New Case Wizard](#5-new-case-wizard)
6. [Review Queue (Approver)](#6-review-queue-approver)
7. [Monthly Reviews](#7-monthly-reviews)
8. [CRO Escalations](#8-cro-escalations)
9. [MI & Reporting + Administration](#9-mi--reporting--administration)
10. [Workflows & Status Machine](#10-workflows--status-machine)
11. [API Contracts](#11-api-contracts)
12. [Data Model & Reference Data](#12-data-model--reference-data)

---

## 1. Shared Components & Design Tokens

### 1.1 Design Tokens

All tokens defined in `:root` of `CreditWatchlist.html`. Map into Tailwind theme + CSS custom properties.

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#f5f1ea` | Page background |
| `--bg-2` | `#ebe5d9` | Secondary background |
| `--surface` | `#ffffff` | Card/panel background |
| `--surface-2` | `#faf7f1` | Alternate surface (read-only fields) |
| `--line` | `#e2dccf` | Primary border |
| `--line-2` | `#cec6b3` | Heavy border |
| `--ink` | `#1f2230` | Primary text |
| `--ink-2` | `#4d5266` | Secondary text |
| `--ink-3` | `#7e8294` | Muted text |
| `--nav-bg` | `#161826` | Side nav background |
| `--nav-bg-2` | `#1f2233` | Nav active item background |
| `--nav-line` | `#2a2e44` | Nav divider |
| `--nav-ink` | `#c9cce0` | Nav text |
| `--nav-ink-2` | `#7c8099` | Nav muted text |
| `--accent` | `oklch(0.52 0.13 270)` | Primary accent (blue-purple) |
| `--accent-2` | `oklch(0.95 0.03 270)` | Accent background |
| `--accent-ink` | `oklch(0.42 0.13 270)` | Accent text |
| `--ok` | `oklch(0.62 0.14 145)` | Success/green |
| `--ok-bg` | `oklch(0.95 0.05 145)` | Success background |
| `--warn` | `oklch(0.74 0.15 85)` | Warning/amber |
| `--warn-bg` | `oklch(0.95 0.07 85)` | Warning background |
| `--warn-ink` | `oklch(0.46 0.13 70)` | Warning text |
| `--high` | `oklch(0.66 0.16 50)` | High/orange |
| `--high-bg` | `oklch(0.95 0.06 50)` | High background |
| `--high-ink` | `oklch(0.48 0.14 50)` | High text |
| `--severe` | `oklch(0.58 0.17 25)` | Severe/red |
| `--severe-bg` | `oklch(0.95 0.05 25)` | Severe background |

**Radii:** 6px (inputs, chips) / 8px (cards) / 12px (modals) / 16px (large panels).
**Fonts:** Inter (UI), JetBrains Mono (numbers, IDs, monospace values).
**Dark theme:** Overrides under `[data-theme="dark"]` — keep both light and dark.

### 1.2 StatusPill

| Prop | Type | Required |
|---|---|---|
| `status` | `CaseStatus` | Yes |

**Renders:** `<span className="status-pill status-{status}">{label}</span>`

**Status → Label mapping:**

| Status | Label | CSS class |
|---|---|---|
| `draft` | Draft | `status-draft` |
| `pending` | Pending Approval | `status-pending` |
| `rework` | Rework Required | `status-rework` |
| `update_req` | Update Required | `status-update-req` |
| `approved` | Approved | `status-approved` |
| `declined` | Declined | `status-declined` |
| `handover` | In Handover | `status-handover` |
| `closure_pending` | Closure Pending | `status-closure-pending` |
| `closed` | Closed | `status-closed` |

### 1.3 FlagChip

| Prop | Type | Required |
|---|---|---|
| `flag` | `CaseFlag` | Yes |
| `withLabel` | `boolean` | No (default false) |

**Renders:** A coloured dot + optional label.

| Flag | Label | Dot CSS | Color var |
|---|---|---|---|
| `green` | Watch | `flag-green` | `--ok` |
| `amber` | Caution | `flag-amber` | `--warn` |
| `orange` | High | `flag-orange` | `--high` |
| `red` | Severe | `flag-red` | `--severe` |

### 1.4 Spark (Sparkline chart)

| Prop | Type | Default |
|---|---|---|
| `data` | `number[]` | Required |
| `color` | `string` | `var(--accent)` |
| `height` | `number` | `36` |

**Renders:** SVG with filled area path + polyline. Stretches to container width (`preserveAspectRatio="none"`). Normalizes data min/max to viewbox coordinates with padding.

### 1.5 BarChart (Inline vertical bars)

| Prop | Type | Default |
|---|---|---|
| `data` | `{ label: string; value: number }[]` | Required |
| `color` | `string` | `var(--accent)` |

**Renders:** Flex container, 120px height, bars with height proportional to max value. Labels below in 10px monospace `var(--ink-3)`.

### 1.6 Donut

| Prop | Type | Default |
|---|---|---|
| `segments` | `{ value: number; color: string }[]` | Required |
| `size` | `number` | `120` |

**Renders:** SVG donut chart using stroke-dasharray technique. Center text shows total (monospace 20px bold) and "total" label (10px).

### 1.7 TrendBadge

| Prop | Type |
|---|---|
| `trend` | `"improving" \| "stable" \| "deteriorating"` |

| Trend | Label | CSS | Icon |
|---|---|---|---|
| `improving` | Improving | `trend-up` | ↑ |
| `stable` | Stable | `trend-flat` | → |
| `deteriorating` | Deteriorating | `trend-down` | ↓ |

### 1.8 Layout Primitives

| Class | Purpose |
|---|---|
| `.page` | Top-level page container |
| `.page-h` | Page header (flex row) |
| `.page-h-title` | `<h1>` page title |
| `.page-h-sub` | Subtitle below title |
| `.page-h-grow` | Flex spacer |
| `.page-h-actions` | Action button group (right-aligned) |
| `.card` | White card with border + radius 8 |
| `.card-h` | Card header with border-bottom |
| `.card-b` | Card body with padding |
| `.kpis` | KPI card grid (4 columns) |
| `.kpi-card` | Individual KPI card |
| `.grid-2` | 2-column CSS grid |
| `.grid-3` | 3-column CSS grid |
| `.row` | Flex row with gap |
| `.col-stack` | Flex column with gap |
| `.tabs` | Tab bar container |
| `.tab` | Individual tab button |
| `.is-on` | Active state (tab, segmented button, nav item) |
| `.seg` | Segmented button control |
| `.mono` | JetBrains Mono font |
| `.muted` | `color: var(--ink-3)` |
| `.chip` | Inline label/badge |
| `.tone-ok` / `.tone-warn` / `.tone-severe` / `.tone-accent` | Tone-specific chip/badge colours |

### 1.9 Button Variants

| Class | Usage |
|---|---|
| `.btn` | Base button |
| `.btn-ghost` | Transparent/muted secondary |
| `.btn-accent` | Primary action (accent colour) |
| `.btn-danger` / `.btn-warn` | Destructive / warning actions |
| `disabled` | Reduced opacity, cursor not-allowed |

### 1.10 Form Elements

| Class | Element | Notes |
|---|---|---|
| `.f` | `<label>` | Field label wrapper (column flex) |
| `.input` | `<input>` | Text/date input |
| `.input.mono` | `<input>` | Monospace variant |
| `.select` | `<select>` | Dropdown |
| `.textarea` | `<textarea>` | Multi-line input |

### 1.11 SideNav

**Source:** `src/app.jsx` nav section

**Structure:**

```
aside.nav
  ├─ .nav-brand (logo mark "cw" + "CWLnext" + "Risk Workflow")
  ├─ NavSection "Workspace"
  │   ├─ Dashboard     (LayoutDashboard icon)
  │   ├─ Case List     (List icon)
  │   ├─ New Case      (Plus icon)
  │   ├─ Review Queue  (CheckCircle2 icon, hot badge)
  │   ├─ Monthly Reviews (Calendar icon, hot badge)
  │   └─ CRO Escalations (TriangleAlert icon, hot badge)
  ├─ NavSection "Insights"
  │   └─ MI & Reporting (BarChart3 icon)
  ├─ NavSection "Settings"
  │   └─ Administration (Settings icon)
  └─ .nav-foot (user avatar, name, role)
```

**Dynamic badges:**
- Review Queue: count of cases with `status in (pending, closure_pending)`
- Monthly Reviews: count of cases where monthly review is due/overdue for current user
- CRO Escalations: count of open escalations (from `GET /escalations/count`, polled every 60s)

**Active state:** `.is-on` class applied when `pathname === href` or `pathname.startsWith(href)`.

**User footer:** Dynamic from `GET /me` — shows user initials (avatar), name, role (formatted: `case_owner` → "Case Owner").

### 1.12 Topbar

**Structure:**
```
header.topbar
  ├─ Breadcrumbs (derived from route segments)
  ├─ Search input (global, placeholder "Search cases…")
  ├─ Notification bell icon
  └─ Theme toggle (sun/moon) — **out of scope for production**
```

### 1.13 formatMoney Helper

```
fmtMoney(n):
  n >= 1_000_000_000 → "$X.XB"
  n >= 1_000_000     → "$X.XM"
  n >= 1_000         → "$XK"
  else               → "$n" (comma-separated)
  null/undefined     → "—"
```

---

## 2. Dashboard

**Route:** `/dashboard`
**Source:** `src/dashboard.jsx`
**Components:** `Dashboard`, `ToDoSection`

### 2.1 Dashboard (main)

| Prop | Source |
|---|---|
| `cases` | `GET /cases` (all cases) |
| `user` | `GET /me` |

**No internal state.** Pure presentational component.

#### 2.1.1 Data Computations

| Variable | Computation |
|---|---|
| `my` | `cases.filter(c => c.owner_id === currentUser.id)` |
| `drafts` | `my.filter(c => c.status === "draft")` |
| `reworks` | `my.filter(c => c.status === "rework")` |
| `upd` | `my.filter(c => c.status === "update_req")` |
| `mrDue` | `my.filter(c => monthlyReviewStatus(c) in ["due", "overdue"])` |
| `mrOverdue` | `my.filter(c => monthlyReviewStatus(c) === "overdue")` |
| `approverQueue` | `cases.filter(c => c.status === "pending")` |
| `closureQueue` | `cases.filter(c => c.status === "closure_pending")` |
| `flagSeg` | Map over `[green, amber, orange, red]` → `{ color, label, value: count }` |
| `totalExposure` | `cases.reduce((s, c) => s + c.exposure, 0)` |

#### 2.1.2 Layout

```
.page
  ├─ .page-h
  │   ├─ h1 "Dashboard"
  │   ├─ subtitle: role-dependent ("Approver view" | "Case Owner view")
  │   ├─ .page-h-grow
  │   └─ .page-h-actions: [Export snapshot] [+ Open New Case]
  ├─ .kpis (4 cards)
  │   ├─ Active Cases (count of my cases, +delta)
  │   ├─ Total Exposure (fmtMoney(totalExposure))
  │   ├─ Pending Approval (approverQueue.length, accent if > 0)
  │   └─ Monthly Reviews (mrDue.length, click → /monthly)
  │       └─ Conditional: overdue badge (severe), due (warn), none (ink)
  ├─ .grid-3 (3 chart cards)
  │   ├─ Flag Distribution → Donut chart + legend
  │   ├─ New Cases — Trailing 8 Weeks → BarChart
  │   └─ Avg Resolution Time → Spark chart
  └─ .grid-2 (2 cards)
      ├─ My To-Do List (grouped ToDoSections)
      └─ Approver To-Do (flat list of pending cases)
```

#### 2.1.3 Interactions

| Element | Action |
|---|---|
| "+ Open New Case" button | Navigate → `/new` |
| Monthly Reviews KPI card | Navigate → `/monthly` |
| Approver queue item "Review →" | Set active case, navigate → `/review` |
| ToDoSection item "Open" / "Review" | Set active case, navigate → `/cases/[id]` or `/monthly` |
| "+ N more →" button | Navigate → full list |

#### 2.1.4 Conditional Renders

- **Role subtitle:** "Approver view" if user.role is approver/head_credit_risk, else "Case Owner view"
- **Approver queue KPI color:** accent if count > 0, ink otherwise
- **Monthly review KPI:** 3-way color (severe if overdue, warn if due, ink if neither)
- **Overdue badge:** Only renders if `mrOverdue.length > 0`
- **Empty to-do:** "You're all caught up." if `drafts + reworks + upd + mrDue === 0`
- **Empty approver queue:** "No pending reviews."

### 2.2 ToDoSection

| Prop | Type |
|---|---|
| `title` | `string` |
| `badge` | `number` |
| `items` | `Case[]` |
| `hint` | `string` (empty state, but section hides entirely when empty) |
| `target` | `string` (route name for Open button: "monthly" or "case") |

**Behaviour:**
- Returns `null` if `items.length === 0` (section disappears)
- Shows max 6 items; if more, renders "+ N more →" link
- Each item row: FlagChip + entity name + case ID (mono) + status pill + "Open"/"Review" button

---

## 3. Case List

**Route:** `/cases`
**Source:** `src/case-list.jsx`
**Component:** `CaseList`

### 3.1 State

| State | Type | Initial | Purpose |
|---|---|---|---|
| `view` | `"gallery" \| "table"` | `"gallery"` | Display mode |
| `grouping` | `"status" \| "flag" \| "division" \| "none"` | `"status"` | Group-by key |
| `showFilters` | `boolean` | `true` | Filter panel visibility |
| `filters` | `object` | See below | Active filter values |
| `page` | `number` | `1` | Current page |
| `pageSize` | `25 \| 50 \| 100 \| 200` | `50` | Items per page |

**Filter object shape:**
```typescript
{
  q: string;          // search query
  flag: string;       // "all" | flag value
  status: string;     // "all" | status value
  division: string;   // "all" | division name
  reason: string;     // "all" | reason string
  dpd: string;        // "all" | "yes" (>0) | "no" (=0)
  expMin: number;     // minimum exposure in millions
  owner: string;      // "all" | owner name
  zone: string;       // "all" | "green" | "red"
}
```

### 3.2 Filter Logic

| Filter | Field(s) matched | Match type |
|---|---|---|
| `q` (search) | `entity`, `id`, `entityCode` | Case-insensitive substring |
| `flag` | `flag` | Exact |
| `status` | `status` | Exact |
| `division` | `division` | Exact |
| `reason` | `reason` | Exact |
| `zone` | `zone` | Exact |
| `dpd` | `dpd` | `"yes"` → `dpd > 0`; `"no"` → `dpd === 0` |
| `expMin` | `exposure` | `exposure >= expMin * 1_000_000` |

**Side effect:** Reset `page` to 1 when `filters`, `pageSize`, or `grouping` change.

### 3.3 Grouping Logic

| Grouping | Group key |
|---|---|
| `status` | `STATUSES[c.status].label` |
| `flag` | `FLAGS[c.flag].label` |
| `group` | `c.group` (group name) |
| `division` | `c.division` |
| `none` | Single group "All Cases" |

Returns `[label, items][]` tuples for rendering group sections.

### 3.4 Pagination

- `totalPages = Math.ceil(filtered.length / pageSize)` (min 1)
- `safePage = clamp(page, 1, totalPages)`
- `pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)`
- Controls: First / Prev / Next / Last buttons + page size selector [25, 50, 100, 200]
- Display: "Showing X–Y of Z" or "No matches"

### 3.5 Layout

```
.page
  ├─ .page-h
  │   ├─ h1 "Case List"
  │   ├─ subtitle: "{count} cases · Grouped by {grouping}"
  │   ├─ .page-h-grow
  │   └─ .page-h-actions
  │       ├─ .seg: [Gallery] [Table] (view toggle)
  │       ├─ Filters button (toggles filter panel)
  │       ├─ Export button (stub)
  │       └─ "+ Open New Case" button → navigate /new
  ├─ .card (filter bar, conditional on showFilters)
  │   ├─ Row 1: grid 2fr 1fr 1fr 1fr 1fr 1fr 1fr
  │   │   ├─ Search input (2fr)
  │   │   ├─ Status select
  │   │   ├─ Flag select
  │   │   ├─ Reason select
  │   │   ├─ Division select ("Corporate Banking", "Commercial Banking", "Investment Banking")
  │   │   ├─ DPD select ("Any", "DPD > 0", "No DPD")
  │   │   └─ Zone select ("Green Zone", "Red Zone")
  │   └─ Row 2: "Group by" [status|flag|group|division|Off] + Reset button
  ├─ Content (grouped sections)
  │   └─ For each group:
  │       ├─ Group label + count chip
  │       └─ Gallery grid OR Table
  └─ .card (pagination footer)
```

### 3.6 Gallery View

Grid: `repeat(auto-fill, minmax(280px, 1fr))`, gap 12px.

Each `.case-tile`:
```
┌──────────────────────────────┐
│ [FlagChip] Entity Name    ID │ ← topline
│ Group / Code (mono, small)   │ ← metadata
│ [StatusPill] [Reason] [Esc?] │ ← chip row (flex-wrap)
│ [Facility count] [Zone?]     │
│ Industry · Domicile          │
├──────────────────────────────┤
│ Exposure  PD   DPD    LTV   │ ← stats grid (4 cols)
│ $XXM      BB-  45     82%   │
└──────────────────────────────┘
```

**DPD colour:** red if ≥30, orange if >0, grey if 0.

**Click:** Navigate → `/cases/[id]`.

### 3.7 Table View

10 columns:

| # | Column | Width | Font | Notes |
|---|---|---|---|---|
| 1 | Flag | 40px | — | FlagChip dot only |
| 2 | Group / Counterparty | auto | — | 3-line: group, entity, code |
| 3 | Case ID | auto | mono | — |
| 4 | Status | auto | — | StatusPill |
| 5 | Reason | auto | — | Text |
| 6 | Scope | auto | — | "Cascade" or facility count |
| 7 | Exposure | auto | mono, right | fmtMoney |
| 8 | DPD | auto | mono | Colour-coded |
| 9 | PD Rating | auto | mono | — |
| 10 | Owner | auto | — | — |

**Row click:** Navigate → `/cases/[id]`.

---

## 4. Case View (Detail)

**Route:** `/cases/[id]`
**Source:** `src/case-view.jsx` (977 lines — the most complex screen)

### 4.1 Main Component: CaseView

| Prop | Type |
|---|---|
| `caseId` | `string` |
| `mode` | `"view" \| "edit"` (default "view") |

#### State

| State | Type | Initial |
|---|---|---|
| `tab` | `string` | `"client"` |
| `edit` | `boolean` | `mode === "edit" && !isClosed && !isClosurePending` |
| `closureOpen` | `boolean` | `false` |
| `scopeMode` | `boolean` | `false` |
| `rationaleFor` | `object \| null` | `null` |

#### Derived Flags

| Flag | Derivation |
|---|---|
| `isClosed` | `case.status === "closed"` |
| `isClosurePending` | `case.status === "closure_pending"` |
| `isActive` | `case.status === "approved"` |
| `hasScopeChange` | `!!case.pendingScopeChange` |

### 4.2 Layout

```
.page
  ├─ .page-h
  │   ├─ .page-h-title: [FlagChip withLabel] Entity Name [ZoneBadge if red]
  │   ├─ .page-h-sub: [StatusPill] · Industry · Domicile · Since {date}
  │   ├─ Status timeline (.steps): draft → pending → approved → closure-pending → handover → closed
  │   ├─ .page-h-grow
  │   └─ .page-h-actions (context-dependent buttons — see §4.3)
  ├─ Banners (conditional — see §4.8)
  ├─ .case-layout (grid: left rail + right tabs)
  │   ├─ .case-rail (left)
  │   │   ├─ HierarchyCrumbs
  │   │   ├─ CaseScopeSummary (KPI strip)
  │   │   └─ HierarchyTree (facility tree with toggles)
  │   └─ Right pane
  │       ├─ .tabs: [Client | Officer | Risk | Generic | Business | History]
  │       └─ Tab content (see §4.5)
```

### 4.3 Action Buttons (Context-Dependent)

| Context | Buttons shown |
|---|---|
| Read-only, active case | "Request closure…", "Handover to Recovery", "Update case" |
| Edit mode | "Cancel", "Save as draft", "Submit for approval" |
| Closed case | None (read-only badge "Case closed") |
| Closure pending | "Withdraw closure request" only |
| Scope change drafted (not submitted) | "Resume editing", "Discard" (in banner) |
| Scope mode active | "Done editing scope", "Submit scope change", "Discard" |

### 4.4 Status Timeline

Ordered steps: `draft → pending → approved → closure-pending → handover → closed`

Each step renders with `.is-on` (current), `.is-done` (past), or no class (future).

### 4.5 Tabs

#### Tab: Client Information
Two cards:
- **Identification:** Group, Group Code, Counterparty Name, Code, Domicile, Industry, LEI, Public/Private
- **Relationship:** Relationship Manager, Coverage Team, Customer Since, Annual Revenue, Listing

In edit mode: 6 fields editable (inputs/selects). LEI and Code are always read-only.

#### Tab: Case Owner
Two cards:
- **Watchlist Case:** On-watch since (date), WL-Flag (segmented buttons: green/amber/orange/red), Reason (select from REASONS), Background Rationale (textarea), Status Update (textarea)
- **Mitigation & Outlook:** Risk mitigation plan (textarea), PD/LGD assessment (textarea), Risk outlook (textarea)

In edit mode: all textareas and date editable, flag segmented buttons interactive.

#### Tab: Risk / Exposure / Collateral
Three sections:
- **Facilities table:** 9 columns (Name, Type, Currency, Limit, Drawn, Collateral, LTV%, DPD, Maturity)
  - DPD colour: red if ≥30, orange if >0, grey if 0
  - LTV colour: red if ≥85, orange if ≥70, grey otherwise
- **Exposure Summary:** 6 KPIs (Total Drawn, Total Commitments, Potential Loss, PD Rating, Max DPD, Regulatory Risk)
  - Regulatory Risk derived: dpd > 30 → "5 — High", dpd > 0 → "4 — Elevated", else "2 — Moderate"
- **Coverage Scenarios:** LTV progress bar + Base/Stress/Fire-sale recovery percentages

Always read-only (scope edits go through HierarchyTree).

#### Tab: Generic Information
Two cards:
- **Generic Info:** Booking Entity, Division, Business Unit, Currency, Review Frequency (select: Weekly/Monthly/Quarterly), Next Review (date, read-only)
- **Approval Chain:** 3-step signatories (Author → Approver → Endorser) with initials avatars, roles, timestamps

In edit mode: only Review Frequency editable.

#### Tab: Business-Specific
Single card with 8 fields: Order Book, EBITDA Margin, Net Leverage, Interest Coverage, Liquidity Headroom, Maturity Wall, Key Counterparties, Sector Catalysts. All editable in edit mode.

#### Tab: History & Audit Trail
Single card with merged, reverse-chronological timeline:
- Scope-change events (request + decision with before/after snapshot)
- Closure events (request + decision)
- Base audit log entries

Each entry: timestamp (mono, 11px), actor, action text, coloured decision dot, note.

**Decision dot colours:**
- `/declined/` → `var(--severe)`
- `/approved/` → `var(--ok)`
- `/rework/` → `var(--warn-ink)`
- Default → `var(--accent)`

### 4.6 HierarchyTree (Left Rail)

**Structure:**
```
.tree
  └─ .tree-grp (for each group)
      ├─ .tree-grp-h: Group name + ID
      └─ For each counterparty:
          ├─ .tree-row.cp: Counterparty name (muted, read-only)
          └─ For each facility:
              └─ .tree-row.fac: Checkbox + Facility name + type + amount
```

**Modes:**
- **Read-only:** Checkboxes show scope but aren't interactive
- **Edit mode:** Cascade toggle + facility checkboxes enabled
- **Scope-change mode:** Facility toggles open RationaleModal (min 20 chars) per facility

**Visual states:**
- `.is-on` class when facility is in scope
- Pending additions: accent highlight
- Pending removals: muted/strikethrough

### 4.7 Scope Change Flow

1. User clicks "Change scope…" → `scopeMode = true`
2. Facility tree becomes interactive; toggling a facility opens RationaleModal
3. RationaleModal: facility name, add/remove verb, textarea (min 20 chars), submit/cancel
4. On rationale submit: facility added to `pendingScopeChange.additions` or `.exclusions`
5. ScopeChangeBanner shows: "+N addition(s) · −M removal(s) drafted"
6. "Submit scope change" → snapshots before state, sets `status = "pending"`, exits scope mode
7. Approver reviews scope change in Review Queue (see §6)

**Data structure:**
```typescript
pendingScopeChange: {
  additions: { facId: string; name: string; rationale: string }[];
  exclusions: { facId: string; name: string; rationale: string }[];
  requestedBy: string;
  requestedOn: string; // ISO date
  beforeState: { cascade: boolean; selectedFacilityIds: string[] };
}
```

### 4.8 Banners

| Banner | Condition | Colour | Content |
|---|---|---|---|
| ClosedBanner | `status === "closed"` | Grey, green check | "Case closed — read-only" + closure metadata |
| ClosurePendingBanner | `status === "closure_pending"` | Yellow | "Awaiting approver decision" + requestor/date |
| ScopeChangeBanner | `scopeMode === true` | Yellow | "+N · −M drafted" + Discard/Submit buttons |
| ScopeChangeDraftBanner | `hasScopeChange && !scopeMode && status !== "pending"` | Blue (accent-2) | "Not yet submitted" + Resume/Discard buttons |
| ScopeChangePendingBanner | `hasScopeChange && status === "pending"` | Yellow | "Routed to credit approver" |

### 4.9 ClosureModal

**Opens:** When user clicks "Request closure…"

**Fields:**

| Field | Type | Validation |
|---|---|---|
| Exit criteria (5 checkboxes) | checkbox × 5 | All must be checked |
| Justification | textarea | Min 40 characters |
| Last review context | textarea | Optional |

**Exit criteria checkboxes:**
1. "No covenant breach in last 3 monthly reviews"
2. "Liquidity headroom restored above policy threshold"
3. "PD rating stable or improved over last 90 days"
4. "Days-past-due at zero across all in-scope facilities"
5. "Relationship Manager has confirmed normalized relationship"

**Submit button:** Disabled unless all criteria checked AND justification ≥ 40 chars.
**Chars remaining hint:** Shows `{40 - justification.length} more characters required` or `{n} chars` when met.

**On submit:** Status → `closure_pending`, closure request data stored, navigate to list.

### 4.10 RationaleModal (Scope Change)

| Field | Validation |
|---|---|
| Rationale textarea | Min 20 characters |

**Submit button:** Disabled unless ≥ 20 chars.
**Hint:** Shows `{20 - text.length} more required` or `{n} chars`.

### 4.11 ScopeBeforeAfter (History Tab)

Renders a 2-column grid showing the before/after state of a scope change:
- **Before:** Facility IDs listed (mono)
- **After:** New facilities in green, removed in strikethrough red

---

## 5. New Case Wizard

**Route:** `/new`
**Source:** `src/new-case.jsx`
**Components:** `NewCase`, `ScopeSummary`

### 5.1 State

| State | Type | Initial |
|---|---|---|
| `step` | `1 \| 2 \| 3` | `1` |
| `level` | `"counterparty" \| "group"` | `"counterparty"` |
| `picked` | `object \| null` | `null` (selected entity) |
| `cascade` | `boolean` | `true` |
| `selCp` | `string[]` | `[]` (selected counterparty IDs, group-level) |
| `perCpFacs` | `Record<string, string[]>` | `{}` (per-CP facility selections) |
| `selFac` | `string[]` | `[]` (selected facility IDs, counterparty-level) |
| `query` | `string` | `""` (search input) |
| `expandedCp` | `Record<string, boolean>` | `{}` (drilldown state) |

### 5.2 Step 1: Coverage Level & Entity Selection

**Layout:**
```
.steps: [1 Coverage Level ✓] [2 Define Scope] [3 Initial Details] [4 Author Case]

Segmented control: [Counterparty] [Group]

Search input: "Group name, ID…" (group) or "Group, counterparty, code, LEI…" (CP)

Table:
  Group level: Group Name | Domicile | Counterparties | Total Exposure | [Select →]
  CP level:    Group / Counterparty | LEI | Industry | Domicile | Facilities | [Select →]
```

**Search logic:**
- Group: filter by `name` or `id` (case-insensitive), or any counterparty name/id
- Counterparty: filter by CP name/id, group name/id, or LEI

**Row selection:** Click row or "Select →" button to pick entity. Active row gets `.is-active` class.

**Level change:** Resets `picked`, `cascade`, selections, returns to step 1.

**Continue:** Enabled only if `picked` is set. Advances to step 2.

### 5.3 Step 2: Define Hierarchy Scope

**Segmented control:** [Cascade (All facilities)] [Specific Facilities]

#### Counterparty-level scope:
- **Cascade:** All facilities included, checkboxes disabled (opacity 0.7)
- **Specific:** User checks/unchecks individual facilities
  - Toggling to "Specific" pre-selects all current facilities
  - At least 1 facility required

#### Group-level scope:
- **Cascade:** All CPs + all facilities included, CP checkboxes disabled
- **Specific:** User checks/unchecks counterparties
  - "Drill in" button per CP to show/select individual facilities
  - Per-CP scope toggle: "All facilities" / "Specific"
  - At least 1 CP with at least 1 facility required

**ScopeSummary:** Shows rolled-up stats: CP count, facility count, total drawn, max DPD, weighted LTV.
- Renders error (red) if `facilities.length === 0`

**Validation:** Continue button disabled if scope is empty.

### 5.4 Step 3: Initial Details

**Breadcrumb:** Shows selected entity + scope (cascade or N facilities).

**Form fields:**

| Field | Type | Default | Validation |
|---|---|---|---|
| Watchlist since | date input | Today | Required |
| Initial WL-Flag | select | "amber" | From FLAGS |
| Primary reason | select | "Covenant Concern" | From REASONS |
| Background rationale | textarea (4 rows) | "" | Optional |

**Info box:** Explains that a draft case will be created; author must complete all tabs before submitting for approval.

**"Create Case" button:** Always enabled (no client-side validation on step 3).

### 5.5 Case ID Generation

Format: `WL-{year}-{sequence}` (4-digit zero-padded).

**On create:**
1. Build case object with all scope + initial detail fields
2. Status: `draft`
3. Navigate to `/cases/[newId]?mode=edit`

---

## 6. Review Queue (Approver)

**Route:** `/review`
**Source:** `src/review.jsx`
**Components:** `Review`, `NewCaseReviewPane`, `ClosureReviewPane`

### 6.1 State

| State | Type | Initial |
|---|---|---|
| `tab` | `"new" \| "closure"` | Auto-detect (closure if only closure cases, else new) |
| `activeId` | `string` | First case in queue |
| `comment` | `string` | `""` |

### 6.2 Queues

| Tab | Filter |
|---|---|
| New / Update Approvals | `cases.filter(c => c.status === "pending")` |
| Closure Requests | `cases.filter(c => c.status === "closure_pending")` |

Tab chips show counts.

### 6.3 Layout

```
.page
  ├─ .page-h: "Review Queue" + count + SLA info
  ├─ .tabs: [New / Update Approvals ({n})] [Closure Requests ({n})]
  └─ Grid: 320px | 1fr
      ├─ Left: Case gallery (tiles)
      └─ Right: Review pane + Decision card
```

### 6.4 NewCaseReviewPane

Displays for pending cases:
- Flag, entity name, ID, status pill
- If scope change: scope change banner with additions/removals
- Financial summary: exposure, PD, DPD, LTV
- Mitigation text, risk outlook
- Approval chain progress

### 6.5 ClosureReviewPane

Displays for closure-pending cases:
- Closure request metadata (who, when, justification)
- Exit criteria checklist (5 items, all pre-checked by requestor)
- Last review summary
- Facility summary

### 6.6 Decision Card

**New/Update tab:**

| Button | Action | Validation |
|---|---|---|
| Decline | Status → `declined` | Comment required |
| Rework | Status → `rework` | Comment required |
| Approve | Status → `approved` | Comment optional |

**Closure tab:**

| Button | Action | Validation |
|---|---|---|
| Decline closure | Status → `approved` (back to active) | Comment required |
| Approve closure | Status → `closed` | Comment optional |

**Scope change handling:** If the pending case has a scope change, Approve applies additions/exclusions; Decline/Rework reverts them.

**After decision:** Advances to next case in queue or navigates to dashboard if queue empty.

---

## 7. Monthly Reviews

**Route:** `/monthly`
**Source:** `src/monthly-review.jsx`
**Components:** `MonthlyReviewQueue`, `MonthlyReviewModal`, `TrendBadge`, `MRStatusPill`

### 7.1 State

| State | Type | Initial |
|---|---|---|
| `tab` | `"overdue" \| "due" \| "submitted" \| "approved"` | `"due"` |
| `q` | `string` | `""` (search) |
| `openCase` | `Case \| null` | `null` |
| `selected` | `Set<string>` | `new Set()` (bulk selection) |
| `bulkConfirm` | `boolean` | `false` |
| `bulkToast` | `string \| null` | `null` |

### 7.2 Scoping

- **Case Owner:** Only own cases where monthly review is required
- **Approver:** All cases where monthly review is required
- Required = `status not in { draft, closed, declined }`

### 7.3 Buckets

| Bucket | Criteria |
|---|---|
| `overdue` | Monthly review past deadline |
| `due` | Monthly review due this month, not yet submitted |
| `submitted` | Submitted, awaiting approval |
| `approved` | Approved for current month |

Tab chips show counts with tones: overdue → severe, due → warn, submitted → accent, approved → ok.

### 7.4 Layout

```
.page
  ├─ .page-h: "Monthly Reviews" + period + deadline
  ├─ .kpis: [Total Active] [Completion %] [Overdue] [Submitted]
  ├─ .card (list)
  │   ├─ Row: tabs + search input + Export button
  │   ├─ Row: bulk-action bar (conditional)
  │   └─ Table
  │       ├─ Columns: [✓] Flag | Group/CP | Case ID | Last Trend | This Month | Owner | Due | Exposure | Actions
  │       └─ Rows with action buttons per context
  └─ MonthlyReviewModal (conditional)
```

### 7.5 Table Columns

| Column | Content |
|---|---|
| Checkbox | Bulk selection (only in due/overdue for officer) |
| Flag | FlagChip |
| Group / Counterparty | Entity + group |
| Case ID | Mono |
| Last Trend | TrendBadge from previous month |
| This Month | MRStatusPill |
| Owner | Name |
| Due | Date (mono) |
| Exposure | fmtMoney (mono, right) |
| Actions | Context-dependent button |

**Action buttons:**
- Due/Overdue + Officer → "Start review"
- Submitted + Approver → "Review →"
- All others → "View"

### 7.6 Bulk Actions

Available for due/overdue tabs when user is officer:
- Select all / individual checkboxes
- "Mark as No material update →" button
- Opens confirmation modal listing selected cases
- On confirm: marks all as "submitted" with trend copied from last review history, `bulk: true` marker

### 7.7 MonthlyReviewModal

**Fields:**

| Field | Type | Validation |
|---|---|---|
| Risk Trend Indicator | 3 radio-like buttons (improving/stable/deteriorating) | Required |
| Financial Commentary | textarea | Min 40 chars |
| Risk Trend Assessment | textarea | Min 30 chars |
| Attestation checkbox | checkbox | Must be checked |
| Attach financials | button | Optional |

**Character counters** below each textarea.

**Submit button:** Disabled unless all validations pass.

**Read-only mode:** If status is "approved" or "submitted", or if user is approver — all fields disabled, no submit button.

**Approver mode:** If `role === "approver" && status === "submitted"` → shows "Confirm review" button.

**Review History section:** Reversed chronological table of prior months.

**Snapshot card:** 4-column grid with case KPIs (exposure, PD, DPD, flag).

---

## 8. CRO Escalations

**Route:** `/cro`
**Source:** `src/cro-review.jsx`
**Components:** `CROReview`, `EscalationTile`, `EscalationDetail`, `KPI`, `CRODirectionForm`, `CaseSnapshot`

### 8.1 Access Control

- **View:** `cro`, `head_credit_risk`, `risk_committee`
- **Log direction:** `cro` only
- All other roles: 403

### 8.2 State

| State | Type | Initial |
|---|---|---|
| `activeId` | `string` | First case in queue |
| `trigFilter` | `string` | `"all"` |
| `direction` | `string` | `""` (selected direction ID) |
| `note` | `string` | `""` (justification text) |

### 8.3 Queue Computation

```
queue = cases
  .filter(c => c.escalation && !c.escalation.resolved && c.status not in [closed, declined])
  .sort(by severity DESC, then triggeredOn ASC)
```

**Trigger filter:** `"all"` shows everything; specific trigger type filters the queue.

**Counts per trigger:** Displayed as chips with badge counts.

### 8.4 Layout

```
.page
  ├─ .page-h
  │   ├─ h1 "CRO Escalations"
  │   ├─ subtitle: "{count} open · {totalExposure} aggregate"
  │   ├─ .page-h-grow
  │   └─ High-severity count chip (if > 0)
  ├─ Trigger filter strip: [All ({n})] [Material Risk Change ({n})] [Severity Threshold ({n})] [Prolonged ({n})]
  └─ Grid: 340px | 1fr
      ├─ Left: EscalationTile list
      └─ Right: col-stack
          ├─ EscalationDetail card
          ├─ CRODirectionForm card
          └─ CaseSnapshot card
```

### 8.5 EscalationTile

```
┌─────────────────────────────────┐
│ [FlagChip] Entity Name       ID │  ← severity-coloured left border (3px)
│ [Trigger chip] [Exposure]       │
│ Triggered: date · Xd            │
│ DPD: N                          │
└─────────────────────────────────┘
```

- Left border: `var(--severe)` if high severity, `var(--warn)` otherwise
- Active tile: `.is-active` class
- Click: sets `activeId`

### 8.6 EscalationDetail

**Header:** Flag, entity, ID (mono), StatusPill, trigger chip, "Triggered {date} · by {actor}"

**Severity-tinted banner:**
- "WHY THIS CASE ESCALATED" (uppercase, 10.5px)
- Full reason text
- Background: `var(--severe-bg)` or `var(--warn-bg)`
- Left border: 3px, coloured by severity

**KPI grid (3×2):**

| KPI | Value | Tone |
|---|---|---|
| Exposure | fmtMoney | — |
| PD Rating | rating string | — |
| DPD | number | severe if ≥30, warn if >0 |
| LTV | percentage | — |
| On Watch Since | date | — |
| Owner | name | — |

**Trigger signals section:**
- Grid (auto-fit, minmax 180px)
- Each signal card: `label`, `before` (mono), direction arrow (↓/↑/→, colour-coded), `after` (mono)
- Arrow colours: ↓ (deteriorating) → severe, ↑ (improving) → ok, → (stable) → ink-3

**Monthly trend strip:**
- Horizontal scrolling row of month cards
- Each: month label (mono), trend badge
- Background by trend: ok-bg / bg-2 / severe-bg

**Prior CRO directions:**
- Only shown if `escalation.directions.length > 0`
- Each: direction label, actor, timestamp, full note text
- Direction dot colour by tone (ok/warn/severe/accent)

### 8.7 CRODirectionForm

**6 direction options (3-column grid):**

| ID | Label | Tone | Hint |
|---|---|---|---|
| `maintain` | Maintain on Watch | ok | "Continue current monitoring posture" |
| `tighten` | Tighten Monitoring | warn | "Increase reporting cadence / add conditions" |
| `rerate` | Mandate Rating Review | warn | "Initiate PD/LGD reassessment" |
| `handover` | Recommend Handover | severe | "Route to Recovery or Restructuring" |
| `closure` | Direct to Closure | ok | "Close watchlist case; risk normalised" |
| `custom` | Custom Direction | accent | "Free-form CRO instruction" |

**Each button:** Coloured dot + label + hint. Selected state: accent ring + shadow.

**Justification textarea:** 4 rows, min 10 characters.
- Placeholder depends on selected direction

**Validation error:** "Add at least 10 characters…" shown if direction selected but note too short.

**Submit button:** Disabled unless direction selected AND note ≥ 10 chars.

**Reset button:** Clears direction and note.

**Footer:** "Logged as **{userName}, CRO**" on left.

**On submit:**
1. Append CRODirection row to escalation
2. Set `escalation.resolved = true`, `resolved_on`, `resolved_by`, `resolved_direction`
3. Append AuditEntry (`action = "CRO direction logged"`)
4. **Do NOT change case.status**
5. Toast: "Direction logged — case returned to normal workflow."
6. Advance to next case in queue

### 8.8 CaseSnapshot

Compact context card:
- Watch reason + approver (2-col grid)
- "Open full case →" button → navigate to `/cases/[id]`
- Last update timestamp

### 8.9 Empty State

When `queue.length === 0`: "No open escalations." message card.

---

## 9. MI & Reporting + Administration

### 9.1 MI & Reporting

**Route:** `/mi`
**Source:** `src/mi-admin.jsx` → `MIReporting` component

#### State

| State | Type | Initial |
|---|---|---|
| `tab` | `"trends" \| "dq" \| "params"` | `"trends"` |

#### Tabs

##### Tab: Trend & Development

**KPI strip (4 cards):**

| KPI | Value | Delta |
|---|---|---|
| Watchlist Coverage | Total exposure (fmtMoney) | — |
| % of Book on Watch | "3.4%" | "+0.6% vs Q1" |
| New Cases This Qtr | "23" | "+8 vs prior qtr" |
| Avg Time to Resolve | "42d" | "trailing 90 days" |

**Chart grid (2×2):**

| Position | Chart | Data |
|---|---|---|
| Top-left | Watchlist Inflows/Outflows | BarChart (6 months) |
| Top-right | Exposure by Division | Horizontal bars per division |
| Bottom-left | Cases by Industry | Sorted horizontal bars |
| Bottom-right | Resolution Distribution | Donut (4 segments: Approved→Resolved, Approved→Active, Handover, Default/Loss) |

##### Tab: Data Quality

Single card with table:
- Columns: ID (mono), Entity, Issue, Severity (chip), Action
- Severity chips: high → tone-severe, medium → tone-warn, low → tone-ok
- "Resolve" button per row → marks issue as resolved

##### Tab: Parameters

2-column grid:
- **Global Parameters:** 4 form fields (threshold, DPD trigger, Review SLA, Default frequency)
- **Local Parameters:** Per-division sections (Corporate Banking, Commercial Banking, Investment Banking)
  - Each: 3 parameter chips (Threshold, Cycle, Approver) + "Edit" button

### 9.2 Administration

**Route:** `/admin`
**Source:** `src/mi-admin.jsx` → `Admin` component

#### State

| State | Type | Initial |
|---|---|---|
| `tab` | `"users" \| "ref" \| "wf" \| "audit"` | `"users"` |
| `uq` | `string` | `""` (search) |
| `uRole` | `string` | `"all"` |
| `uDiv` | `string` | `"all"` |
| `uStatus` | `string` | `"all"` |
| `uPage` | `number` | `1` |
| `uPageSize` | `25 \| 50 \| 100` | `25` |

#### Tab: Users & Roles

**KPI strip:** Total Users, Active, Distinct Roles, In Result.

**Filter bar:** Search (2fr) + Role select + Division select + Status select + "+ Add User" button.

**Table columns:** Avatar, Name+Email, Login (mono), Role, Division, Region, Cases Owned (mono, right), Last Active (mono), Status (chip), Edit button.

**Pagination:** Page size selector [25|50|100], First/Prev/Next/Last, "Page X / Y".

**User search:** Case-insensitive on name, email, login.
**Filters:** Exact match on role, division, status.
**Reset page** on filter/pageSize change.

#### Tab: Reference Data

2×2 grid of 4 cards:
1. **Watchlist Reasons:** Chip list from REASONS + "Add" button
2. **Flag Definitions:** Table with flag dot, label, order
3. **Booking Entities:** Chip list
4. **Industry Taxonomy:** Chip list

#### Tab: Workflow

Single card with numbered approval chain steps:
- Step 1 → 2 → 3 (Author → Approver → Endorser)
- Each step: number badge, label, description
- States: `.is-done`, `.is-on`, pending

#### Tab: System Audit

Single card with table: Timestamp (mono), User, Event, Details.

---

## 10. Workflows & Status Machine

### 10.1 Case Status Machine

```
                           ┌──────────────────────────────────────────────┐
                           │                                              │
draft ──► pending ──┬──► approved ──┬──► update_req ──► pending           │
                    │               │                                     │
                    ├──► rework     ├──► closure_pending ──┬──► closed    │
                    │               │                      └──► approved  │
                    └──► declined   └──► handover                         │
                                                                          │
                   (all transitions log an AuditEntry)                    │
                           └──────────────────────────────────────────────┘
```

**Transition rules:**

| Transition | Actor | Endpoint |
|---|---|---|
| draft → pending | Case owner | `POST /cases/{id}/submit` |
| pending → approved | Approver | `POST /cases/{id}/decide` (decision=approved) |
| pending → rework | Approver | `POST /cases/{id}/decide` (decision=rework) |
| pending → declined | Approver | `POST /cases/{id}/decide` (decision=declined) |
| approved → update_req | System (scope change) | `POST /cases/{id}/scope-change` |
| update_req → pending | Case owner | `POST /cases/{id}/submit` (re-submit) |
| approved → closure_pending | Case owner | `POST /cases/{id}/closure` |
| closure_pending → closed | Approver | `POST /cases/{id}/closure/decide` (approve=true) |
| closure_pending → approved | Approver | `POST /cases/{id}/closure/decide` (approve=false) |
| approved → handover | Case owner | `PATCH /cases/{id}` (status=handover) |

### 10.2 Monthly Review Lifecycle

```
                    Monthly cycle reset
                          │
                     ┌────▼────┐
              ┌──────│   due   │──────┐
              │      └─────────┘      │
         deadline                 submit
         passes                      │
              │      ┌─────────┐     │
              └─────►│ overdue │     │
                     └────┬────┘     │
                          │submit    │
                     ┌────▼──────────▼────┐
                     │     submitted      │
                     └────────┬───────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
              approve               rework
                    │                   │
               ┌────▼────┐        ┌─────▼─────┐
               │approved │        │  rework    │→ back to due
               └─────────┘        └───────────┘
```

**Deadline:** Last business day of month + 2 business days.
**Blocking:** Overdue monthly review blocks case status transitions.

### 10.3 Escalation Engine

**Trigger predicates (run nightly):**

| Trigger | Predicate |
|---|---|
| `material_change` | Flag jumps 2+ severity levels in 30 days OR PD downgrade ≥ 2 notches in 90 days |
| `severity_threshold` | `flag === "red" AND dpd >= 30` |
| `prolonged` | `tenure > 180 days AND (any deteriorating trend in last 3 monthly reviews OR 3× stable without exit progress)` |

**On trigger:**
1. Create `Escalation` row with `triggered_by = "Auto-trigger · {engine}"`
2. Capture `signals[]` JSONB: `[{ label, before, after, direction }]`
3. Set `severity` based on trigger type and metrics

**Idempotency:** Do not create duplicate escalation if one already exists for the case (open or resolved).

### 10.4 CRO Direction Flow

1. CRO selects one of 6 directions
2. CRO enters justification note (≥ 10 chars)
3. On submit:
   - Insert `CRODirection` row
   - Insert `AuditEntry` (action = "CRO direction logged")
   - Set `escalation.resolved = true`, `resolved_on`, `resolved_by_id`, `resolved_direction`
   - **Do NOT mutate case.status**
4. Toast: "Direction logged — case returned to normal workflow."

### 10.5 Closure Flow

1. Case owner opens ClosureModal
2. Checks 5 exit criteria + writes justification (≥ 40 chars)
3. On submit: `status → closure_pending`, closure request stored
4. Approver sees case in Review Queue → Closure tab
5. Approver approves → `status → closed` (case becomes read-only)
6. Approver declines → `status → approved` (back to active)
7. Case owner can "Withdraw" before decision → `status → approved`

### 10.6 Scope Change Flow

1. Case owner enters scope-change mode
2. Toggles facilities with per-item rationale (≥ 20 chars each)
3. Submits scope change → `status → pending`, scope change stored
4. Approver reviews in Review Queue
5. Approve: apply additions/exclusions to case scope, `status → approved`
6. Decline/Rework: revert scope change, `status → rework` or `declined`

---

## 11. API Contracts

### 11.1 Health & Auth

| Method | Path | Response |
|---|---|---|
| `GET` | `/health` | `{ status: "ok" }` |
| `GET` | `/me` | `UserOut` |

### 11.2 Reference Data

| Method | Path | Response |
|---|---|---|
| `GET` | `/reference/reasons` | `string[]` |
| `GET` | `/reference/statuses` | `Record<string, string>` |
| `GET` | `/reference/hierarchy` | `GroupOut[]` (with nested counterparties + facilities) |

### 11.3 Cases

| Method | Path | Request | Response | Roles |
|---|---|---|---|---|
| `GET` | `/cases` | Query: `status`, `flag`, `division`, `owner`, `search`, `page`, `page_size` | `PaginatedResponse<CaseOut>` | Any authenticated |
| `POST` | `/cases` | Body: case fields | `CaseOut` | case_owner, senior_case_owner |
| `GET` | `/cases/{id}` | — | `CaseOut` | Any authenticated |
| `PATCH` | `/cases/{id}` | Body: partial case fields | `CaseOut` | case_owner (own case) |
| `POST` | `/cases/{id}/submit` | — | `CaseOut` | case_owner (own case) |
| `POST` | `/cases/{id}/decide` | Body: `{ decision, note }` | `CaseOut` | approver, head_credit_risk |
| `POST` | `/cases/{id}/closure` | Body: `{ justification, exit_criteria, last_review }` | `CaseOut` | case_owner (own case) |
| `POST` | `/cases/{id}/closure/decide` | Body: `{ approve, note }` | `CaseOut` | approver |
| `POST` | `/cases/{id}/scope-change` | Body: `{ additions, exclusions, rationale }` | `CaseOut` | case_owner (own case) |
| `POST` | `/cases/{id}/scope-change/decide` | Body: `{ decision, note }` | `CaseOut` | approver |
| `GET` | `/cases/{id}/audit` | — | `AuditEntryOut[]` | Any authenticated |
| `GET` | `/cases/{id}/facilities` | — | `FacilityOut[]` | Any authenticated |

### 11.4 Monthly Reviews

| Method | Path | Request | Response | Roles |
|---|---|---|---|---|
| `GET` | `/reviews/queue` | — | `CaseOut[]` | Any authenticated |
| `POST` | `/cases/{id}/reviews` | Body: `{ trend, commentary, risk_assessment }` | `MonthlyReviewOut` | case_owner (own case) |
| `POST` | `/reviews/{id}/approve` | Body: `{ note }` | `MonthlyReviewOut` | approver |
| `POST` | `/reviews/{id}/rework` | Body: `{ note }` | `MonthlyReviewOut` | approver |

### 11.5 Escalations

| Method | Path | Request | Response | Roles |
|---|---|---|---|---|
| `GET` | `/escalations` | Query: `trigger` | `CaseOut[]` | cro, head_credit_risk, risk_committee |
| `GET` | `/escalations/count` | — | `{ open: number }` | Any authenticated |
| `GET` | `/cases/{id}/escalation` | — | `EscalationOut` | Any authenticated |
| `POST` | `/cases/{id}/escalation` | Body: `{ trigger_type, reason, severity, signals }` | `EscalationOut` | Any authenticated (manual) |
| `POST` | `/cases/{id}/escalation/direction` | Body: `{ direction_id, note }` | `EscalationOut` | cro only |

**Direction endpoint contract:**
- `direction_id` must be one of: `maintain`, `tighten`, `rerate`, `handover`, `closure`, `custom`
- `note` must be ≥ 10 characters
- Creates CRODirection row + AuditEntry
- Sets `escalation.resolved = true`
- Does NOT change `case.status`

### 11.6 Users

| Method | Path | Request | Response |
|---|---|---|---|
| `GET` | `/users` | Query: `role`, `division`, `region`, `search`, `page`, `page_size` | `PaginatedResponse<UserOut>` |
| `GET` | `/users/{id}` | — | `UserOut` |

### 11.7 Reporting

| Method | Path | Response |
|---|---|---|
| `GET` | `/reporting/trends` | `TrendsOut` |
| `GET` | `/reporting/data-quality` | `DataQualityIssueOut[]` |
| `POST` | `/reporting/data-quality/{id}/resolve` | `DataQualityIssueOut` |

### 11.8 Parameters

| Method | Path | Request | Response |
|---|---|---|---|
| `GET` | `/parameters` | Query: `scope` | `ParameterOut[]` |
| `PUT` | `/parameters/{scope}/{key}` | Body: `{ value }` | `ParameterOut` |

---

## 12. Data Model & Reference Data

### 12.1 Enums

```python
class CaseStatus(str, Enum):
    draft = "draft"
    pending = "pending"
    rework = "rework"
    update_req = "update_req"
    approved = "approved"
    declined = "declined"
    handover = "handover"
    closure_pending = "closure_pending"
    closed = "closed"

class CaseFlag(str, Enum):
    green = "green"
    amber = "amber"
    orange = "orange"
    red = "red"

class Zone(str, Enum):
    green = "green"
    red = "red"

class ReviewTrend(str, Enum):
    improving = "improving"
    stable = "stable"
    deteriorating = "deteriorating"

class EscalationTrigger(str, Enum):
    material_change = "material_change"
    severity_threshold = "severity_threshold"
    prolonged = "prolonged"

class Severity(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"

class UserRole(str, Enum):
    case_owner = "case_owner"
    senior_case_owner = "senior_case_owner"
    approver = "approver"
    head_credit_risk = "head_credit_risk"
    risk_committee = "risk_committee"
    relationship_manager = "relationship_manager"
    risk_analyst = "risk_analyst"
    compliance = "compliance"
    data_steward = "data_steward"
    auditor = "auditor"
    recovery_officer = "recovery_officer"
    group_approver = "group_approver"
    cro = "cro"
```

### 12.2 Reference Constants

**REASONS:**
```
Covenant Concern, Liquidity Stress, Rating Downgrade, Default Imminent,
Audit Going-Concern, Sector Watch, Fraud Investigation, Geopolitical Exposure
```

**FLAGS:**
| Key | Label | Order |
|---|---|---|
| green | Watch | 1 |
| amber | Caution | 2 |
| orange | High | 3 |
| red | Severe | 4 |

**STATUSES:** (see §1.2 StatusPill)

**ESCALATION_TRIGGERS:**
| Key | Label | CSS |
|---|---|---|
| material_change | Material Risk Change | tone-severe |
| severity_threshold | Severity Threshold Breach | tone-severe |
| prolonged | Prolonged Without Resolution | tone-warn |

**CRO_DIRECTIONS:**
| ID | Label | Tone | Hint |
|---|---|---|---|
| maintain | Maintain on Watch | ok | Continue current monitoring posture |
| tighten | Tighten Monitoring | warn | Increase reporting cadence / add conditions |
| rerate | Mandate Rating Review | warn | Initiate PD/LGD reassessment |
| handover | Recommend Handover | severe | Route to Recovery or Restructuring |
| closure | Direct to Closure | ok | Close watchlist case; risk normalised |
| custom | Custom Direction | accent | Free-form CRO instruction |

**MR_TREND:**
| Key | Label | Icon |
|---|---|---|
| improving | Improving | ↑ |
| stable | Stable | → |
| deteriorating | Deteriorating | ↓ |

**MR_STATUS:**
| Key | Label |
|---|---|
| due | Due This Month |
| submitted | Submitted |
| approved | Approved |
| overdue | Overdue |

### 12.3 Entity Relationships

```
Group (1) ──► (N) Counterparty (1) ──► (N) Facility
                       │
                       ▼
                  Case (1) ──► (N) MonthlyReview
                       │
                       ├──► (0..1) Escalation ──► (N) CRODirection
                       │
                       └──► (N) AuditEntry
```

### 12.4 Seed Data IDs (Must Match Prototype)

**Groups:** GRP-NWH, GRP-CSC, GRP-MER, GRP-HBD, GRP-POL, GRP-ATL, GRP-SUM, GRP-IBR

**Facilities:** FAC-NW-001 through FAC-IB-003 (per counterparty)

**Cases:** WL-2025-0118 through WL-2026-NNNN (200+ generated)

**Users:** r.marlow (case_owner), s.chen (approver), a.patel (cro), m.adeyemi (head_credit_risk), plus 200 generated

### 12.5 RBAC Matrix

| Endpoint | case_owner | senior_case_owner | approver | head_credit_risk | risk_committee | cro | auditor |
|---|---|---|---|---|---|---|---|
| GET /cases | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (read) |
| POST /cases | ✓ | ✓ | — | — | — | — | — |
| PATCH /cases/{id} | ✓ (own) | ✓ (own) | — | — | — | — | — |
| POST /cases/{id}/submit | ✓ (own) | ✓ (own) | — | — | — | — | — |
| POST /cases/{id}/decide | — | — | ✓ | ✓ | — | — | — |
| POST /cases/{id}/closure | ✓ (own) | ✓ (own) | — | — | — | — | — |
| POST /cases/{id}/closure/decide | — | — | ✓ | — | — | — | — |
| GET /escalations | — | — | — | ✓ | ✓ | ✓ | — |
| POST /.../escalation/direction | — | — | — | — | — | ✓ | — |
| POST /cases/{id}/reviews | ✓ (own) | ✓ (own) | — | — | — | — | — |
| POST /reviews/{id}/approve | — | — | ✓ | ✓ | — | — | — |
| GET /users | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

## Appendix A: Component File Map

| Spec Section | Prototype Source | Target Implementation |
|---|---|---|
| §1.11 SideNav | `src/app.jsx` | `web/components/shell/SideNav.tsx` |
| §1.12 Topbar | `src/app.jsx` | `web/components/shell/Topbar.tsx` |
| §1.2–1.7 Shared | `src/icons.jsx` | `web/components/primitives/` |
| §2 Dashboard | `src/dashboard.jsx` | `web/app/(workspace)/dashboard/page.tsx` |
| §3 Case List | `src/case-list.jsx` | `web/app/(workspace)/cases/page.tsx` |
| §4 Case View | `src/case-view.jsx` | `web/app/(workspace)/cases/[id]/page.tsx` |
| §5 New Case | `src/new-case.jsx` | `web/app/(workspace)/new/page.tsx` |
| §6 Review Queue | `src/review.jsx` | `web/app/(workspace)/review/page.tsx` |
| §7 Monthly Reviews | `src/monthly-review.jsx` | `web/app/(workspace)/monthly/page.tsx` |
| §8 CRO Escalations | `src/cro-review.jsx` | `web/app/(workspace)/cro/page.tsx` |
| §9.1 MI & Reporting | `src/mi-admin.jsx` | `web/app/(insights)/mi/page.tsx` |
| §9.2 Administration | `src/mi-admin.jsx` | `web/app/(settings)/admin/page.tsx` |
| §12 Data Model | `src/data.jsx` | `api/app/models/`, `api/scripts/seed.py` |

## Appendix B: Validation Summary

| Screen | Field | Min Chars | Other |
|---|---|---|---|
| Case View: ClosureModal | Justification | 40 | All 5 exit criteria checked |
| Case View: RationaleModal | Rationale | 20 | — |
| CRO Escalations: DirectionForm | Note | 10 | Direction selected |
| Monthly Reviews: ReviewModal | Commentary | 40 | Trend + attestation required |
| Monthly Reviews: ReviewModal | Risk Assessment | 30 | — |
| Review Queue: Decision | Comment | — | Required for Decline/Rework only |
