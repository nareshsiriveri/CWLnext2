# SKILL — "Quiet enterprise" design system used in Credit Watchlist

This is the full visual recipe behind the CWLnext prototype. It's not a generic enterprise palette — it's a deliberate combination of paper-warm canvas + ink-blue chrome + functional traffic-light tones, with monospaced numerics for a finance-control feel. Replicating it precisely means matching tokens, density, type, and a small set of component patterns.

Drop the `:root`/`[data-theme="dark"]` blocks and the component CSS verbatim into your project's global stylesheet. Then use the patterns below for layout.

---

## 0. Aesthetic in one paragraph

A bank-grade workbench, not a marketing site. The canvas is a warm parchment (`#f5f1ea`), surfaces are pure white, ink is deep navy. The left navigation is near-black (`#161826`) — it grounds the page like a window frame. Accent is a calm violet (`oklch(0.52 0.13 270)`), used sparingly. Status uses four traffic-light tones (green/amber/orange/red) tuned in OKLCH so they read as a coherent family. **Numbers are monospaced**; text is Inter. Border-radii are small (6/8/12); shadows are barely-there. No gradients except the brand mark. Density is comfortable by default with a `compact` data-density mode for power users.

---

## 1. Type system

Two families, loaded together:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap">
```

```css
:root {
  --font: "Inter", system-ui, -apple-system, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}
body {
  font-family: var(--font);
  font-size: 13px;
  line-height: 1.5;
  letter-spacing: -0.005em;       /* subtle global tightening */
  -webkit-font-smoothing: antialiased;
}
.mono {
  font-family: var(--mono);
  font-feature-settings: "tnum";  /* tabular numerals so figures align */
}
```

### Type scale (use these exact values)

| Role | Size | Weight | Letter-spacing | Notes |
|---|---|---|---|---|
| Page H1 | 22px | 600 | -0.02em | `.page-h-title` |
| Page subtitle | 13px | 400 | — | `.page-h-sub`, `var(--ink-2)` |
| Section H2 | 16px | 600 | -0.01em | `.h2` |
| Card / panel header | 13px | 600 | — | `.card-h` |
| H3 / minor heading | 13.5px | 600 | — | `.h3` |
| Body / form input | 13px | 400 | — | default |
| Table cell | 12.5px | 400 | — | `.table td` |
| Table header | 11px | 600 | 0.06em uppercase | `.table th` |
| KPI number | 24px | 600 | -0.02em mono | `.kpi-card .value` |
| Section eyebrow | 11px | 600 | 0.08em uppercase | `.section-title` (`var(--ink-3)`) |
| Form label | 11px | 600 | 0.06em uppercase | `label.f` (`var(--ink-2)`) |
| Chip / pill | 11px | 500 | — | `.chip`, `.status-pill` |
| Mono micro | 10.5px | 400/500 | — | case ids, codes, dates |
| Nav section header | 10.5px | 600 | 0.08em uppercase | `.nav-section-h` |

**Rule of thumb:** anything that's a number, code, id, or date → `.mono`. Anything that's a category/eyebrow/form-label → uppercase 11px with tracking. Anything in-between is plain Inter at 12.5–13px.

---

## 2. Color tokens (paste verbatim)

```css
:root {
  /* Surfaces */
  --bg:        #f5f1ea;   /* page canvas — warm paper */
  --bg-2:      #ebe5d9;   /* hover / inset */
  --surface:   #ffffff;   /* cards, modals */
  --surface-2: #faf7f1;   /* table headers, footers, soft fills */
  --line:      #e2dccf;   /* primary divider */
  --line-2:    #cec6b3;   /* button border, stronger divider */

  /* Ink (text) */
  --ink:       #1f2230;   /* primary */
  --ink-2:     #4d5266;   /* secondary */
  --ink-3:     #7e8294;   /* tertiary / muted */

  /* Navigation rail (dark) */
  --nav-bg:     #161826;
  --nav-bg-2:   #1f2233;  /* hover / active row */
  --nav-line:   #2a2e44;
  --nav-ink:    #c9cce0;
  --nav-ink-2:  #7c8099;

  /* Accent — calm violet */
  --accent:    oklch(0.52 0.13 270);
  --accent-2:  oklch(0.95 0.03 270);   /* tinted bg */
  --accent-ink:oklch(0.42 0.13 270);   /* readable on tint */

  /* Functional (traffic light) */
  --ok:        oklch(0.62 0.14 145);
  --ok-bg:     oklch(0.95 0.05 145);
  --warn:      oklch(0.74 0.15 85);
  --warn-bg:   oklch(0.95 0.07 85);
  --warn-ink:  oklch(0.46 0.13 70);
  --high:      oklch(0.66 0.16 50);
  --high-bg:   oklch(0.95 0.06 50);
  --high-ink:  oklch(0.48 0.14 50);
  --severe:    oklch(0.58 0.17 25);
  --severe-bg: oklch(0.95 0.05 25);
}

[data-theme="dark"] {
  --bg:        #0f1119;
  --bg-2:      #161826;
  --surface:   #1a1d2c;
  --surface-2: #21243a;
  --line:      #2a2e44;
  --line-2:    #353a55;
  --ink:       #e7e9f3;
  --ink-2:     #a7abc4;
  --ink-3:     #6f7493;
  --nav-bg:    #0a0c14;
  --nav-bg-2:  #11131e;
  --nav-line:  #1f2233;
  --accent:    oklch(0.68 0.14 270);   /* lift L for dark */
  --accent-2:  oklch(0.32 0.08 270);
  --accent-ink:oklch(0.78 0.13 270);
  --ok-bg:     oklch(0.32 0.08 145);
  --warn-bg:   oklch(0.32 0.10 85);
  --warn-ink:  oklch(0.78 0.14 85);
  --high-bg:   oklch(0.32 0.10 50);
  --high-ink:  oklch(0.78 0.14 50);
  --severe-bg: oklch(0.32 0.10 25);
}
```

**Why OKLCH for tones**: lightness is perceptually uniform, so `green/amber/orange/red` at `L=0.6–0.74` look like a family, and their `*-bg` siblings at `L=0.95` form a consistent tint set without manually tweaking each.

### Where each token goes

- Page background → `--bg`. Always.
- Cards / modals / nav drop targets → `--surface`.
- Table-header rows, modal footers, inset wells → `--surface-2`.
- Hover backgrounds on rows/buttons → `--bg-2`.
- Dividers — vertical & horizontal → `--line`. Stronger borders (button outline, separator before footer) → `--line-2`.
- Primary text → `--ink`. Labels and supporting copy → `--ink-2`. Eyebrows, helper text, placeholders → `--ink-3`.
- Sidebar — always its own dark scale, even in light mode (this is the signature move).

---

## 3. Radii, spacing, shadows

```css
:root {
  --r-sm: 6px;   /* buttons, inputs, chips, tiles */
  --r-md: 8px;   /* cards, modals, KPI cards */
  --r-lg: 12px;  /* rare; reserved for large containers */
  --r-xl: 16px;  /* not used in shipped UI */

  --shadow-sm: 0 1px 0 rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 1px 2px rgba(0,0,0,0.06), 0 8px 24px rgba(20,24,40,0.08);
}
```

**Spacing rhythm**: 4 / 6 / 8 / 10 / 12 / 14 / 16 / 18 / 22 / 24. No 5s, 7s, 11s. Use `gap:` on flex/grid containers; never margin-stack siblings.

**Shadows**: lighter than typical SaaS. Cards have **no** default shadow — only border. Tile hover gets `--shadow-sm`. Modals get `--shadow-md`. Active tile gets a 3px ring instead of a shadow.

---

## 4. Layout shell

The whole app is a 240px sidebar + content column, minimum width 1200px, horizontal scroll if narrower (this is by design — it's a workbench).

```css
.shell { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; min-width: 1200px; }
html, body { overflow-x: auto; }

.nav { position: sticky; top: 0; height: 100vh; padding: 16px 0; display: flex; flex-direction: column;
       background: var(--nav-bg); color: var(--nav-ink); border-right: 1px solid var(--nav-line); }

.main { min-width: 0; display: flex; flex-direction: column; }
.topbar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 16px;
          padding: 10px 24px; background: var(--surface); border-bottom: 1px solid var(--line); }
.page { padding: 24px; flex: 1; overflow: auto; }
```

Page header pattern, every screen:

```jsx
<div className="page-h">
  <div>
    <h1 className="page-h-title">Page Title</h1>
    <div className="page-h-sub">One-line context · with <strong className="mono">CODES</strong></div>
  </div>
  <div className="page-h-grow" />
  <div className="page-h-actions">{/* primary + secondary buttons */}</div>
</div>
```

---

## 5. Sidebar (signature element)

The dark rail is 240px, sticky, with three vertical sections: brand → grouped nav items → user pill at the bottom.

```css
.nav-brand { display: flex; align-items: center; gap: 10px; padding: 4px 18px 18px;
             border-bottom: 1px solid var(--nav-line); }
.nav-brand .mark { width: 28px; height: 28px; border-radius: 7px;
  background: linear-gradient(135deg, oklch(0.62 0.18 270) 0%, oklch(0.52 0.18 295) 100%);
  display: grid; place-items: center; color: white; font-weight: 700; font-size: 13px; letter-spacing: -0.02em; }
.nav-brand .name { font-weight: 600; font-size: 14px; color: white; letter-spacing: -0.01em; }
.nav-brand .sub  { font-size: 11px; color: var(--nav-ink-2); margin-top: 1px; }

.nav-section-h { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.08em;
                 color: var(--nav-ink-2); padding: 4px 18px; font-weight: 600; }

.nav-item { display: flex; align-items: center; gap: 10px; padding: 8px 18px;
            color: var(--nav-ink); background: transparent; border: none; width: 100%; text-align: left;
            border-left: 2px solid transparent; transition: background 100ms, color 100ms, border-color 100ms;
            font-size: 13px; }
.nav-item:hover { background: var(--nav-bg-2); color: white; }
.nav-item.is-on { background: var(--nav-bg-2); color: white; border-left-color: oklch(0.7 0.18 270); }
.nav-item .icon  { width: 16px; height: 16px; flex-shrink: 0; opacity: 0.85; }
.nav-item .badge { margin-left: auto; font-family: var(--mono); font-size: 10px;
                   background: oklch(0.4 0.13 270); color: white; padding: 1px 6px; border-radius: 999px; font-weight: 500; }
.nav-item .badge.hot { background: oklch(0.5 0.17 25); }

.nav-foot { margin-top: auto; padding: 12px 18px; border-top: 1px solid var(--nav-line);
            display: flex; align-items: center; gap: 10px; }
```

**Don't tint the sidebar in light mode.** Always keep it on the dark scale; it's the visual anchor.

---

## 6. Top bar

```css
.topbar { padding: 10px 24px; gap: 16px; }
.crumbs { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--ink-2); }
.crumbs .here { color: var(--ink); font-weight: 500; }
.crumbs .sep  { color: var(--ink-3); }
.topbar-search { display: flex; align-items: center; gap: 8px; width: 320px; padding: 6px 10px;
                 border: 1px solid var(--line); border-radius: var(--r-md); background: var(--surface-2); }
.topbar-search input { border: none; outline: none; background: transparent; flex: 1; }
.topbar-search kbd { font-family: var(--mono); font-size: 10px; padding: 1px 6px;
                     border: 1px solid var(--line); border-radius: 3px; color: var(--ink-3); background: var(--surface); }
.icon-btn { width: 32px; height: 32px; border-radius: var(--r-sm); border: 1px solid var(--line);
            background: var(--surface); color: var(--ink-2); display: grid; place-items: center; }
.icon-btn:hover { background: var(--bg-2); color: var(--ink); }
```

Order in the bar: breadcrumbs · grow spacer · search (320px, inset on `--surface-2`) · icon buttons.

---

## 7. Cards

Every meaningful container is a card. Cards have a 1px `--line` border, `--r-md` (8px) radius, **no shadow** by default.

```css
.card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md); overflow: hidden; }
.card-h { padding: 12px 16px; font-size: 13px; font-weight: 600;
          border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 10px; }
.card-h .h-sub { font-weight: 400; color: var(--ink-2); font-size: 12px; margin-left: auto; }
.card-b { padding: 16px; }
```

**Variants by purpose:**

- *Severity-tinted card* — top border 3px in `--severe`/`--warn`. Used by escalation detail, banners.
- *Inset well* — `background: var(--surface-2)`; for KPI strips inside modals, summary blocks.
- *Dashed-border well* — `border: 1px dashed var(--line-2)`; for empty states / filter scopes.

---

## 8. Buttons

```css
.btn { padding: 7px 14px; border-radius: var(--r-sm); border: 1px solid transparent;
       font-size: 12.5px; font-weight: 500; transition: all 120ms; white-space: nowrap; }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-primary { background: var(--ink);    color: var(--surface); }
.btn-accent  { background: var(--accent); color: white; }
.btn-ghost   { background: transparent;   color: var(--ink); border-color: var(--line-2); }
.btn-success { background: var(--ok);     color: white; }
.btn-warn    { background: var(--warn-bg); color: var(--warn-ink); border-color: var(--warn); }
.btn-danger  { background: var(--severe); color: white; }
.btn-primary:hover, .btn-accent:hover, .btn-success:hover, .btn-danger:hover { filter: brightness(1.08); }
.btn-ghost:hover { background: var(--bg-2); }
[data-theme="dark"] .btn-primary { background: var(--accent); color: white; }
```

**When to use which:**

- `btn-primary` (ink) — the most committal action on a page (Approve, Submit case, Confirm closure).
- `btn-accent` (violet) — primary in modals and within cards (Start review, Mark as no update, Open).
- `btn-ghost` — secondary / cancel / view.
- `btn-warn` / `btn-danger` — only for destructive or warning paths (Decline, Withdraw).

---

## 9. Inputs

```css
.input, .select, .textarea {
  width: 100%; padding: 7px 10px; border: 1px solid var(--line); border-radius: var(--r-sm);
  background: var(--surface); color: var(--ink); outline: none; font-size: 13px;
  transition: border-color 120ms, box-shadow 120ms;
}
.textarea { min-height: 80px; resize: vertical; line-height: 1.55; padding: 10px; }
.input:focus, .select:focus, .textarea:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px oklch(0.65 0.15 270 / 0.2);   /* the focus ring — use everywhere */
}

label.f { display: flex; flex-direction: column; gap: 4px;
          font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em;
          color: var(--ink-2); font-weight: 600; }
label.f .input, label.f .select, label.f .textarea {
  text-transform: none; letter-spacing: 0; font-weight: 400; color: var(--ink); font-size: 13px;
}
```

The `0 0 0 3px accent/0.2` focus ring is non-negotiable — it's the only place we use a glow, so it's instantly readable as "this is focused".

---

## 10. Tables

```css
.table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.table th, .table td { padding: 9px 12px; text-align: left;
                       border-bottom: 1px solid var(--line); vertical-align: middle; }
.table th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em;
            color: var(--ink-2); font-weight: 600; background: var(--surface-2); }
.table tr:hover td { background: var(--bg-2); }
.table tr.is-active td { background: var(--accent-2); }
```

**Conventions:**
- Numbers/codes/ids/dates → `.mono`, often `style={{ textAlign: "right" }}` for currency.
- DPD coloured by severity bands inline (`>=30 severe`, `>0 warn-ink`, else `ink`).
- Last column → action button (`Start review`, `Open`, `Review →`).
- First column for tables that need batch action → 32px-wide checkbox column. Tri-state header. Keep the column rendered (empty `<td>`) on rows that aren't eligible so alignment stays clean.

---

## 11. KPI cards

```css
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.kpi-card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md);
            padding: 14px 16px; }
.kpi-card .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em;
                   color: var(--ink-2); font-weight: 600; }
.kpi-card .value { font-size: 24px; font-weight: 600; letter-spacing: -0.02em; margin-top: 4px;
                   font-family: var(--mono); font-feature-settings: "tnum"; }
.kpi-card .delta { font-size: 11px; margin-left: 8px; font-weight: 500; font-family: var(--font); }
.kpi-card .delta.up   { color: var(--severe); }   /* "up" is bad in risk */
.kpi-card .delta.down { color: var(--ok); }
.kpi-card .meta  { font-size: 11.5px; color: var(--ink-3); margin-top: 4px; }
```

Always 4 across at desktop. Number is mono; deltas drop back to Inter.

In risk land **up = bad** — invert the convention deliberately.

---

## 12. Status, flag, chip language

This is the heart of the visual vocabulary.

### Chips (inline tags)

```css
.chip { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 4px;
        font-size: 11px; font-weight: 500; background: var(--bg-2); color: var(--ink-2); }
.chip-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.chip.tone-ok     { background: var(--ok-bg);     color: var(--ok); }
.chip.tone-warn   { background: var(--warn-bg);   color: var(--warn-ink); }
.chip.tone-high   { background: var(--high-bg);   color: var(--high-ink); }
.chip.tone-severe { background: var(--severe-bg); color: var(--severe); }
.chip.tone-accent { background: var(--accent-2);  color: var(--accent-ink); }
```

### Status pills (workflow state)

`.status-pill` is the wider sibling of `.chip` — it always has a 1px coloured border on a tinted bg, denoting *state* not *category*. There's exactly one per status; they are the canonical labels.

```css
.status-pill { display: inline-flex; align-items: center; gap: 5px; padding: 2px 9px;
               border-radius: 999px; font-size: 11px; font-weight: 500; border: 1px solid; }
.status-draft         { color: var(--ink-2);     border-color: var(--line-2); background: var(--bg-2); }
.status-pending       { color: var(--accent-ink);border-color: var(--accent);  background: var(--accent-2); }
.status-rework        { color: var(--warn-ink); border-color: var(--warn);    background: var(--warn-bg); }
.status-update-req    { color: var(--high-ink); border-color: var(--high);    background: var(--high-bg); }
.status-approved      { color: var(--ok);       border-color: var(--ok);      background: var(--ok-bg); }
.status-declined      { color: var(--severe);   border-color: var(--severe);  background: var(--severe-bg); }
.status-handover      { color: var(--accent-ink);border-color: var(--accent); background: var(--accent-2); }
.status-closure-pending{ color: var(--warn-ink); border-color: var(--warn);   background: var(--warn-bg); }
.status-closed        { color: var(--ink-3);    border-color: var(--line-2); background: var(--surface-2); }
```

### Flag dots (risk colour code)

```css
.flag-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
.flag-green  { background: var(--ok); }
.flag-amber  { background: var(--warn); }
.flag-orange { background: var(--high); }
.flag-red    { background: var(--severe); }
```

### The four-tone family

| Tone | Meaning | `--ink` token | `--bg` token |
|---|---|---|---|
| **OK** (green) | Safe / approved / improving | `--ok` | `--ok-bg` |
| **Warn** (amber) | Watch / pending / rework | `--warn-ink` | `--warn-bg` |
| **High** (orange) | Heightened / update required | `--high-ink` | `--high-bg` |
| **Severe** (red) | Declined / overdue / red-zone | `--severe` | `--severe-bg` |

Use them only with semantic meaning. Don't decorate with these colours.

---

## 13. Tabs and segments

```css
.tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--line); padding: 0 4px; }
.tab  { padding: 9px 14px; border: none; background: transparent; color: var(--ink-2);
        font-size: 13px; font-weight: 500; border-bottom: 2px solid transparent; margin-bottom: -1px; }
.tab:hover { color: var(--ink); }
.tab.is-on { color: var(--ink); border-bottom-color: var(--accent); }

.seg { display: inline-flex; gap: 2px; padding: 3px; border: 1px solid var(--line);
       background: var(--surface-2); border-radius: var(--r-sm); }
.seg button { padding: 5px 12px; border: none; background: transparent; border-radius: 4px;
              font-size: 12px; color: var(--ink-2); }
.seg button.is-on { background: var(--surface); color: var(--ink); box-shadow: var(--shadow-sm); font-weight: 500; }
```

Tabs = page-level navigation between content sets. Segmented = view toggles inside a card.

---

## 14. Tiles (dashboard / case selectors)

```css
.case-tile { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md);
             padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; cursor: pointer;
             transition: border-color 120ms, box-shadow 120ms, transform 120ms; position: relative; }
.case-tile:hover { border-color: var(--line-2); box-shadow: var(--shadow-sm); }
.case-tile.is-active { border-color: var(--accent); box-shadow: 0 0 0 3px oklch(0.65 0.15 270 / 0.15); }
.case-tile .topline { display: flex; align-items: center; gap: 8px; }
.case-tile .name    { font-weight: 600; font-size: 14px; letter-spacing: -0.01em; }
.case-tile .id      { font-family: var(--mono); font-size: 10.5px; color: var(--ink-3); margin-left: auto; }
.case-tile .stats   { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; padding-top: 8px;
                      border-top: 1px solid var(--line); font-size: 11.5px; }
.case-tile .stats .k { color: var(--ink-3); font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; }
.case-tile .stats .v { font-family: var(--mono); color: var(--ink); font-weight: 500; }
```

Severity-marked tile — add `style={{ borderLeft: "3px solid var(--severe)" }}` (or `--warn`) for escalation gallery items.

---

## 15. Process steps (wizard)

```css
.steps { display: flex; gap: 0; }
.step  { flex: 1; padding: 8px 12px; background: var(--surface-2); border: 1px solid var(--line); border-right: none;
         font-size: 12px; display: flex; align-items: center; gap: 8px; color: var(--ink-2); }
.step:first-child { border-radius: var(--r-sm) 0 0 var(--r-sm); }
.step:last-child  { border-radius: 0 var(--r-sm) var(--r-sm) 0; border-right: 1px solid var(--line); }
.step.is-on   { background: var(--accent); color: white; border-color: var(--accent); }
.step.is-done { background: var(--ok-bg); color: var(--ok); border-color: var(--ok); }
.step .num    { width: 18px; height: 18px; border-radius: 50%; background: var(--bg-2); color: var(--ink-2);
                display: grid; place-items: center; font-family: var(--mono); font-size: 10.5px; font-weight: 600; }
.step.is-on .num   { background: white;       color: var(--accent); }
.step.is-done .num { background: var(--ok);   color: white; }
```

Single connected bar (no chevrons), three states (`default | is-on | is-done`).

---

## 16. Modals

```css
.modal-backdrop { position: fixed; inset: 0; z-index: 200; padding: 24px;
  background: oklch(0.20 0.02 280 / 0.45); backdrop-filter: blur(2px);
  display: flex; align-items: center; justify-content: center; animation: fin 140ms ease-out; }
.modal { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md);
         box-shadow: 0 24px 48px rgba(0,0,0,0.18); animation: msl 180ms ease-out; }
.modal-h { display: flex; align-items: center; gap: 12px; padding: 14px 20px; border-bottom: 1px solid var(--line); }
.modal-f { display: flex; align-items: center; gap: 10px; padding: 12px 20px;
           border-top: 1px solid var(--line); background: var(--surface-2); }
@keyframes fin { from { opacity: 0; } to { opacity: 1; } }
@keyframes msl { from { opacity: 0; transform: translateY(8px) scale(0.99); } to { opacity: 1; transform: none; } }
```

Standard widths: confirm `min(560px, 96vw)`, full form `min(880px, 96vw)`. Footer always uses `--surface-2` so the action row separates visually from the body.

---

## 17. Toasts

```css
.toast-wrap { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 100; }
.toast { background: var(--ink); color: var(--surface); padding: 10px 16px; border-radius: var(--r-md);
         font-size: 12.5px; box-shadow: var(--shadow-md); animation: tin 200ms; }
[data-theme="dark"] .toast { background: var(--surface); color: var(--ink); border: 1px solid var(--line); }
@keyframes tin { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
```

Inverse colours so they're obviously a system-level message. Centre-bottom, ~4.5s auto-dismiss for confirmations.

---

## 18. Tree (entity / facility selector)

```css
.tree-row { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: var(--r-sm);
            cursor: pointer; border: 1px solid transparent; }
.tree-row:hover { background: var(--bg-2); }
.tree-row.is-on { background: var(--accent-2); border-color: var(--accent); color: var(--accent-ink); }
.tree-row.fac   { font-size: 12px; padding-left: 26px; color: var(--ink-2); }
.tree-cb { width: 14px; height: 14px; border: 1.5px solid var(--line-2); border-radius: 3px;
           display: grid; place-items: center; background: var(--surface); flex-shrink: 0; }
.tree-cb.checked { background: var(--accent); border-color: var(--accent); }
.tree-cb.checked::after { content: ""; width: 6px; height: 3px;
  border-left: 1.5px solid white; border-bottom: 1.5px solid white; transform: rotate(-45deg) translateY(-1px); }
.tree-cb.indeterminate { background: var(--accent-2); border-color: var(--accent); }
.tree-cb.indeterminate::after { content: ""; width: 7px; height: 1.5px; background: var(--accent); }
```

Two-row checkbox parents have a tri-state (`checked / indeterminate / empty`) rendered as a CSS-only checkmark / dash glyph. Use the same recipe wherever you need a custom checkbox.

---

## 19. Bars (progress / utilisation)

```css
.bar { height: 6px; background: var(--bg-2); border-radius: 3px; overflow: hidden; }
.bar > i { display: block; height: 100%; background: var(--accent); }
.bar.tone-ok > i     { background: var(--ok); }
.bar.tone-warn > i   { background: var(--warn); }
.bar.tone-severe > i { background: var(--severe); }
```

6px tall, never bigger; track is `--bg-2` (matches inset wells).

---

## 20. Density mode

```css
body[data-density="compact"] .card-b   { padding: 12px; }
body[data-density="compact"] .page     { padding: 18px; }
body[data-density="compact"] .kpi-card { padding: 10px 14px; }
body[data-density="compact"] .kpi-card .value { font-size: 20px; }
```

Toggle `<body data-density="compact">` and you get a tighter, terminal-feeling layout without rewriting components. Two modes only: `comfortable` (default) and `compact`.

---

## 21. Composition rules (the bits that make it look like CWLnext, not Bootstrap)

1. **Mono everywhere it's a number.** Currency, IDs, dates, percentages, deltas. Inter for prose. Mixing the two within a row is fine and is part of the look.
2. **Eyebrows over headings for grouping.** Use the `.section-title` pattern (uppercase 11px, tracked, `--ink-3`) before lists/tables, not big H2s.
3. **Cards over rules.** Don't use `<hr>` — separate concerns with cards. Cards may be bordered, shadowless, and stacked tightly with 16px gaps.
4. **One accent.** Violet `--accent` is the only chromatic colour for branding; everything else is a functional tone (ok/warn/high/severe) or grey ink.
5. **Severity reads three ways at once:** the *flag dot* (case attribute), the *status pill* (workflow state), and the *card top-border* (escalation severity). Never collapse them into one — the redundancy is the readability.
6. **Borders, not shadows.** Cards rest on the canvas with a 1px line. Reserve shadow for things actively floating (hover tile, modal, toast).
7. **Inset wells = `--surface-2`.** KPI strips inside modals, table headers, modal footers all share this background. It signals "this is metadata about the surrounding card", not "this is a new card".
8. **Use `gap`, never margins.** Every flex/grid layout uses `gap`; siblings never carry their own outer margins. Direct-edit-safe.
9. **Sticky chrome.** Sidebar sticky to the viewport. Topbar sticky to the page. In two-column case views, the rail is sticky to `top: 76px` (under topbar).
10. **`-0.02em` letter-spacing on display sizes** (page H1, KPI value). Not on body. Helps the workbench feel without feeling tech-bro.
11. **Min width 1200px.** Don't try to make this responsive to phones — it's a workbench, designed for ≥1440px monitors. Horizontal scroll below that is fine.
12. **Up = bad on KPIs.** Risk inverts the SaaS default — `delta.up { color: var(--severe) }`.

---

## 22. Minimal page skeleton

```jsx
<div className="shell">
  <aside className="nav">
    <div className="nav-brand">
      <div className="mark">CW</div>
      <div>
        <div className="name">Credit Watchlist</div>
        <div className="sub">Risk control · v2026.04</div>
      </div>
    </div>
    <div className="nav-section">
      <div className="nav-section-h">Workspace</div>
      <button className="nav-item is-on">{/* icon */} Dashboard</button>
      <button className="nav-item">Cases <span className="badge">142</span></button>
      <button className="nav-item">CRO Escalations <span className="badge hot">3</span></button>
    </div>
    <div className="nav-foot">
      <div className="nav-user-avatar">RM</div>
      <div>
        <div className="nav-user-name">R. Marlow</div>
        <div className="nav-user-role">Case Owner</div>
      </div>
    </div>
  </aside>

  <main className="main">
    <header className="topbar">
      <nav className="crumbs"><span>Workspace</span><span className="sep">/</span><span className="here">Dashboard</span></nav>
      <div className="topbar-grow" />
      <div className="topbar-search"><input placeholder="Search cases, entities…" /><kbd>⌘K</kbd></div>
    </header>

    <section className="page">
      <div className="page-h">
        <div>
          <h1 className="page-h-title">Dashboard</h1>
          <div className="page-h-sub">Period <strong className="mono">2026-04</strong></div>
        </div>
        <div className="page-h-grow" />
        <div className="page-h-actions">
          <button className="btn btn-ghost">Export</button>
          <button className="btn btn-accent">New case</button>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi-card">
          <div className="label">Active cases</div>
          <div className="value">142 <span className="delta up">▲ 8</span></div>
          <div className="meta">vs prior month</div>
        </div>
        {/* …three more */}
      </div>
    </section>
  </main>
</div>
```

That's the whole skill. Drop the tokens, copy the components above, and stick to the composition rules — anything you build will look like it belongs to CWLnext.
