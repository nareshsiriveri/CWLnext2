// CWLnext Architecture deck
// Layout: 13.3 x 7.5 inches (LAYOUT_WIDE)

const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

const {
  FaReact, FaPython, FaDatabase, FaServer, FaShieldAlt, FaUserCircle,
  FaCogs, FaCloud, FaLock, FaBolt, FaCheckCircle, FaExchangeAlt,
  FaClipboardList, FaChartLine, FaUsersCog, FaFileAlt, FaTriangleExclamation
} = require("react-icons/fa");
const { FaGears, FaTriangleExclamation: FaWarn } = require("react-icons/fa6");
const { SiPostgresql, SiRedis, SiTypescript, SiNextdotjs, SiTailwindcss, SiFastapi } = require("react-icons/si");
const { MdSecurity, MdSchedule } = require("react-icons/md");
const { HiOutlineDocumentReport } = require("react-icons/hi");

// ---------- Palette — UBS red + gray ----------
const C = {
  bgDark:    "2D2D2D",   // UBS charcoal
  bgDarker:  "1A1A1A",   // near-black
  ink:       "1A1A1A",   // body ink
  ink2:      "4A4A4A",
  ink3:      "808080",
  line:      "D6D6D6",
  line2:     "BFBFBF",
  surface:   "FFFFFF",
  surface2:  "F5F5F5",   // light gray
  cream:     "EFEFEF",
  accent:    "E60000",   // UBS red
  accentSoft:"FCE8E8",   // soft red tint
  accentInk: "B30000",   // deep red for text
  ok:        "3FA46A",
  warn:      "D4950A",
  high:      "C97942",
  severe:    "E60000",   // UBS red for severe items
  white:     "FFFFFF",
};

// ---------- Icon helper ----------
function renderIconSvg(IconComponent, color = "#000000", size = 256) {
  return ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
}
async function iconPng(IconComponent, hex, size = 256) {
  const svg = renderIconSvg(IconComponent, "#" + hex, size);
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";       // 13.333 x 7.5
  pres.author = "CWLnext";
  pres.title  = "CWLnext — Architecture & Data Flows";

  const SLIDE_W = 13.333;
  const SLIDE_H = 7.5;

  // Pre-render icons we'll reuse across slides
  const ic = {
    next:     await iconPng(SiNextdotjs, C.white),
    react:    await iconPng(FaReact,     C.accent),
    ts:       await iconPng(SiTypescript,C.accent),
    tw:       await iconPng(SiTailwindcss,C.accent),
    fastapi:  await iconPng(SiFastapi,   C.accent),
    python:   await iconPng(FaPython,    C.accent),
    pg:       await iconPng(SiPostgresql,C.accent),
    redis:    await iconPng(SiRedis,     C.accent),
    server:   await iconPng(FaServer,    C.accent),
    cloud:    await iconPng(FaCloud,     C.accent),
    user:     await iconPng(FaUserCircle,C.accent),
    shield:   await iconPng(FaShieldAlt, C.accent),
    lock:     await iconPng(FaLock,      C.accent),
    bolt:     await iconPng(FaBolt,      C.accent),
    cog:      await iconPng(FaCogs,      C.accent),
    gears:    await iconPng(FaGears,     C.accent),
    check:    await iconPng(FaCheckCircle,C.ok),
    swap:     await iconPng(FaExchangeAlt,C.accent),
    db:       await iconPng(FaDatabase,  C.accent),
    list:     await iconPng(FaClipboardList,C.accent),
    chart:    await iconPng(FaChartLine, C.accent),
    users:    await iconPng(FaUsersCog,  C.accent),
    file:     await iconPng(FaFileAlt,   C.accent),
    report:   await iconPng(HiOutlineDocumentReport, C.accent),
    schedule: await iconPng(MdSchedule,  C.accent),
    security: await iconPng(MdSecurity,  C.accent),
    warn:     await iconPng(FaWarn,      C.severe),
    // White variants for dark cards
    nextW:    await iconPng(SiNextdotjs, C.white),
    fastapiW: await iconPng(SiFastapi,   C.white),
    pgW:      await iconPng(SiPostgresql,C.white),
    redisW:   await iconPng(SiRedis,     C.white),
    userW:    await iconPng(FaUserCircle,C.white),
    boltW:    await iconPng(FaBolt,      C.white),
    cogW:     await iconPng(FaCogs,      C.white),
    shieldW:  await iconPng(FaShieldAlt, C.white),
    scheduleW:await iconPng(MdSchedule,  C.white),
  };

  // ============================================================
  // SLIDE 1 — Title
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.bgDark };

    // Soft accent block (left rail)
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0, y: 0, w: 0.35, h: SLIDE_H,
      fill: { color: C.accent }, line: { color: C.accent },
    });

    // Eyebrow
    s.addText("INTERNAL ARCHITECTURE BRIEF", {
      x: 0.9, y: 1.3, w: 10, h: 0.4,
      fontSize: 12, fontFace: "Calibri", color: C.accent, bold: true, charSpacing: 6,
      margin: 0,
    });

    // Title
    s.addText("CWLnext", {
      x: 0.9, y: 1.7, w: 12, h: 1.4,
      fontSize: 80, fontFace: "Georgia", color: C.white, bold: true,
      margin: 0,
    });
    s.addText("Credit Watchlist · Architecture & Data Flows", {
      x: 0.9, y: 3.0, w: 12, h: 0.7,
      fontSize: 26, fontFace: "Calibri", color: "C9CCE0", italic: true,
      margin: 0,
    });

    // Divider
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.9, y: 3.95, w: 1.2, h: 0.05,
      fill: { color: C.accent }, line: { color: C.accent },
    });

    // Three-tier hint
    const tiers = [
      { t: "Frontend",    s: "Next.js 14 · React 18 · TS",          ico: ic.nextW },
      { t: "Middleware",  s: "FastAPI · SQLAlchemy 2 · APScheduler",ico: ic.fastapiW },
      { t: "Backend",     s: "PostgreSQL 16 · Redis 7 · Alembic",   ico: ic.pgW },
    ];
    tiers.forEach((t, i) => {
      const x = 0.9 + i * 4.05;
      s.addImage({ data: t.ico, x, y: 4.5, w: 0.5, h: 0.5 });
      s.addText(t.t, {
        x: x + 0.65, y: 4.45, w: 3.4, h: 0.4,
        fontSize: 18, fontFace: "Calibri", color: C.white, bold: true, margin: 0,
      });
      s.addText(t.s, {
        x: x + 0.65, y: 4.85, w: 3.4, h: 0.35,
        fontSize: 12, fontFace: "Calibri", color: "9DA1B8", margin: 0,
      });
    });

    // Footer
    s.addText("CWLnext · v1 · Source of truth: CLAUDE.md, CreditWatchlist.html, src/*.jsx", {
      x: 0.9, y: 6.85, w: 12, h: 0.35,
      fontSize: 11, fontFace: "Calibri", color: "7C8099", margin: 0,
    });
  }

  // ============================================================
  // SLIDE 2 — System Overview (the BIG diagram)
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.surface2 };

    // Title (kept narrow on the left so right-side actor pills don't collide)
    s.addText("Three-tier system overview", {
      x: 0.5, y: 0.3, w: 8.5, h: 0.55,
      fontSize: 28, fontFace: "Georgia", color: C.ink, bold: true, margin: 0,
    });
    s.addText("Components, identities, and synchronous + asynchronous data flows", {
      x: 0.5, y: 0.85, w: 8.5, h: 0.35,
      fontSize: 13, fontFace: "Calibri", color: C.ink2, italic: true, margin: 0,
    });

    // ---------- Top-right actor pills (Risk Officer · SSO) ----------
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 9.20, y: 0.35, w: 1.75, h: 0.55,
      fill: { color: C.bgDark }, line: { color: C.bgDark }, rectRadius: 0.08,
    });
    s.addImage({ data: ic.userW, x: 9.32, y: 0.48, w: 0.28, h: 0.28 });
    s.addText("Risk Officer", {
      x: 9.65, y: 0.35, w: 1.25, h: 0.55,
      fontSize: 11, fontFace: "Calibri", color: C.white, bold: true,
      valign: "middle", margin: 0,
    });

    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 11.05, y: 0.35, w: 1.85, h: 0.55,
      fill: { color: C.accent }, line: { color: C.accent }, rectRadius: 0.08,
    });
    s.addImage({ data: ic.shieldW, x: 11.18, y: 0.48, w: 0.28, h: 0.28 });
    s.addText("Azure AD / Okta SSO", {
      x: 11.50, y: 0.35, w: 1.35, h: 0.55,
      fontSize: 10, fontFace: "Calibri", color: C.white, bold: true,
      valign: "middle", margin: 0,
    });

    // Connector between actor pills
    s.addShape(pres.shapes.LINE, {
      x: 10.95, y: 0.625, w: 0.10, h: 0,
      line: { color: C.ink3, width: 1, dashType: "dash" },
    });

    // ---------- Tier banners ----------
    const tierY = 1.45;
    const tierH = 4.55;
    const tierBanner = (x, w) => {
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: tierY, w, h: tierH,
        fill: { color: C.surface }, line: { color: C.line, width: 1 },
      });
    };
    tierBanner(0.4, 4.0);
    tierBanner(4.65, 4.45);
    tierBanner(9.35, 3.55);

    const tierHeader = (x, w, label, sub) => {
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: tierY, w, h: 0.55,
        fill: { color: C.bgDark }, line: { color: C.bgDark },
      });
      s.addText(label, {
        x: x + 0.18, y: tierY + 0.05, w: w - 0.4, h: 0.25,
        fontSize: 11, fontFace: "Calibri", color: C.white, bold: true,
        charSpacing: 4, margin: 0,
      });
      s.addText(sub, {
        x: x + 0.18, y: tierY + 0.28, w: w - 0.4, h: 0.25,
        fontSize: 10, fontFace: "Calibri", color: "9DA1B8", margin: 0,
      });
    };
    tierHeader(0.40, 4.00, "FRONTEND  ·  web/",   "Next.js 14 · TypeScript strict");
    tierHeader(4.65, 4.45, "MIDDLEWARE  ·  api/", "FastAPI · Python 3.12");
    tierHeader(9.35, 3.55, "BACKEND  ·  db/",     "PostgreSQL 16 · Redis 7");

    // ---------- Component card helper ----------
    const card = (x, y, w, h, opts) => {
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h,
        fill: { color: C.surface2 }, line: { color: C.line2, width: 0.75 },
      });
      // Accent left bar
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w: 0.06, h,
        fill: { color: C.accent }, line: { color: C.accent },
      });
      s.addImage({ data: opts.icon, x: x + 0.18, y: y + 0.10, w: 0.28, h: 0.28 });
      s.addText(opts.title, {
        x: x + 0.55, y: y + 0.05, w: w - 0.65, h: 0.32,
        fontSize: 11, fontFace: "Calibri", color: C.ink, bold: true, margin: 0,
      });
      s.addText(opts.body, {
        x: x + 0.18, y: y + 0.42, w: w - 0.30, h: h - 0.47,
        fontSize: 9, fontFace: "Calibri", color: C.ink2, margin: 0,
      });
    };

    const cardH = 0.88, cardGap = 0.06, cardStart = tierY + 0.66;

    // ----- Frontend cards (4) -----
    const fX = 0.55, fW = 3.70;
    [
      { icon: ic.next,  title: "Next.js 14 App Router",
        body: "/dashboard /cases /new /review /monthly /cro /mi /admin · RSC + client islands" },
      { icon: ic.react, title: "UI · React 18 + Tailwind + shadcn/ui",
        body: "Tokens from CreditWatchlist.html · lucide-react · Recharts" },
      { icon: ic.cog,   title: "State & Forms",
        body: "TanStack Query · Zustand · React Hook Form + Zod" },
      { icon: ic.lock,  title: "Auth · NextAuth (Auth.js)",
        body: "SSO → JWT (RS256) · Bearer on every API call" },
    ].forEach((c, i) => card(fX, cardStart + i * (cardH + cardGap), fW, cardH, c));

    // ----- API cards (4) -----
    const aX = 4.80, aW = 4.15;
    [
      { icon: ic.fastapi, title: "FastAPI · /api/v1 routers",
        body: "cases · reviews · escalations · users · reference · health" },
      { icon: ic.gears,   title: "Services (business rules)",
        body: "case_service · review_service · escalation_service · audit · rbac" },
      { icon: ic.shield,  title: "Security",
        body: "JWKS verify · role guards · CORS web-only · Pydantic v2" },
      { icon: ic.schedule,title: "Background jobs",
        body: "APScheduler nightly · escalation_engine · monthly_review_sla · RQ" },
    ].forEach((c, i) => card(aX, cardStart + i * (cardH + cardGap), aW, cardH, c));

    // ----- Backend cards (3) -----
    const bX = 9.50, bW = 3.30;
    card(bX, cardStart + 0 * (cardH + cardGap),       bW, cardH * 1.6, {
      icon: ic.pg, title: "PostgreSQL 16",
      body: "asyncpg · Alembic migrations · seed: api/scripts/seed.py · pgcrypto · uuid-ossp",
    });
    card(bX, cardStart + 1.6 * (cardH + cardGap) + 0.05, bW, cardH, {
      icon: ic.redis, title: "Redis 7",
      body: "RQ queue backend · ephemeral state",
    });
    card(bX, cardStart + 2.6 * (cardH + cardGap) + 0.10, bW, cardH * 1.4, {
      icon: ic.list, title: "Tables (excerpt)",
      body: "case · counterparty · facility · monthly_review · escalation · cro_direction · audit_entry · user",
    });

    // ---------- Inter-tier flow rail (below tiers, above footer) ----------
    const rY = 6.15;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.4, y: rY, w: 12.50, h: 0.85,
      fill: { color: C.surface }, line: { color: C.line, width: 1 },
    });
    s.addText("DATA FLOWS", {
      x: 0.55, y: rY + 0.05, w: 2.0, h: 0.25,
      fontSize: 10, fontFace: "Calibri", color: C.accentInk, bold: true,
      charSpacing: 4, margin: 0,
    });

    // Each flow row: small swatch + label
    const flowRow = (x, y, color, dash, txt) => {
      // line swatch
      s.addShape(pres.shapes.LINE, {
        x, y: y + 0.13, w: 0.32, h: 0,
        line: {
          color, width: 1.8,
          dashType: dash, endArrowType: "triangle",
        },
      });
      s.addText(txt, {
        x: x + 0.40, y, w: 3.3, h: 0.30,
        fontSize: 9.5, fontFace: "Calibri", color: C.ink, valign: "middle", margin: 0,
      });
    };
    // Top row (3 flows)
    flowRow(0.55, rY + 0.32, C.accent, "solid",
      "User → Frontend (HTTPS)");
    flowRow(3.70, rY + 0.32, C.accent, "solid",
      "Frontend ⇄ SSO · NextAuth issues JWT (RS256)");
    flowRow(7.20, rY + 0.32, C.accent, "solid",
      "Frontend → API · HTTPS · JSON · Bearer JWT");
    flowRow(10.90, rY + 0.32, C.accent, "solid",
      "API → Postgres · async SQL");
    // Bottom row (4 flows)
    flowRow(0.55, rY + 0.58, C.ink2, "dash",
      "API → Frontend · OpenAPI → typed client");
    flowRow(3.70, rY + 0.58, C.accent, "solid",
      "API → Redis · RQ enqueue (async work)");
    flowRow(7.20, rY + 0.58, C.severe, "solid",
      "APScheduler · nightly cron · escalation_engine, monthly_review_sla");
    flowRow(10.90, rY + 0.58, C.ink2, "dash",
      "All mutations append AuditEntry");

    // ---------- Connecting arrows in tier gaps (no labels — labels live in rail) ----------
    const arrow = (x1, y1, x2, y2, color, dash) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      s.addShape(pres.shapes.LINE, {
        x, y, w, h,
        flipH: x2 < x1, flipV: y2 < y1,
        line: {
          color, width: 1.6,
          beginArrowType: "none", endArrowType: "triangle",
          dashType: dash || "solid",
        },
      });
    };
    // Risk Officer pill → Frontend tier banner top (downward into web/)
    arrow(10.07, 0.95, 2.40, 1.45, C.accent, "dash");
    // Frontend ↔ API (in the 0.25" gap between the two tiers)
    arrow(4.40, 3.20, 4.65, 3.20, C.accent);            // → request
    arrow(4.65, 4.30, 4.40, 4.30, C.ink2, "dash");      // ← response
    // API ↔ Postgres
    arrow(9.10, 2.50, 9.35, 2.50, C.accent);
    arrow(9.35, 3.30, 9.10, 3.30, C.ink2, "dash");
    // API → Redis (lower band)
    arrow(9.10, 4.95, 9.35, 4.95, C.accent);
  }

  // ============================================================
  // SLIDE 3 — Domain model + status machine
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.surface2 };

    s.addText("Domain model & case status machine", {
      x: 0.5, y: 0.3, w: 12.3, h: 0.55,
      fontSize: 28, fontFace: "Georgia", color: C.ink, bold: true, margin: 0,
    });
    s.addText("Hierarchy enforced server-side · every transition writes an AuditEntry", {
      x: 0.5, y: 0.85, w: 12.3, h: 0.35,
      fontSize: 13, fontFace: "Calibri", color: C.ink2, italic: true, margin: 0,
    });

    // ---------- LEFT: hierarchy ----------
    s.addText("HIERARCHY", {
      x: 0.5, y: 1.4, w: 5.5, h: 0.3,
      fontSize: 11, fontFace: "Calibri", color: C.accentInk, bold: true, charSpacing: 5, margin: 0,
    });

    const hBox = (x, y, w, h, label, sub, fill, fg, subFg) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08,
      });
      s.addText(label, {
        x, y: y + 0.06, w, h: 0.3,
        fontSize: 12, fontFace: "Calibri", color: fg, bold: true, align: "center", margin: 0,
      });
      if (sub) {
        s.addText(sub, {
          x, y: y + 0.36, w, h: 0.25,
          fontSize: 9.5, fontFace: "Calibri", color: subFg, align: "center", margin: 0,
        });
      }
    };

    // Group node
    hBox(2.4, 1.8, 1.7, 0.7, "Group", "GRP-NWH", C.bgDark, C.white, "9DA1B8");
    // Counterparty nodes
    hBox(0.6, 3.0, 1.7, 0.7, "Counterparty", "CP-1042", C.accent, C.white, C.accentSoft);
    hBox(2.4, 3.0, 1.7, 0.7, "Counterparty", "CP-1043", C.accent, C.white, C.accentSoft);
    hBox(4.2, 3.0, 1.7, 0.7, "Counterparty", "CP-1044", C.accent, C.white, C.accentSoft);
    // Facility nodes
    hBox(0.4, 4.2, 1.5, 0.6, "Facility", "FAC-NW-001", C.surface, C.ink, C.ink3);
    hBox(2.0, 4.2, 1.5, 0.6, "Facility", "FAC-NW-002", C.surface, C.ink, C.ink3);
    hBox(3.6, 4.2, 1.5, 0.6, "Facility", "FAC-NW-003", C.surface, C.ink, C.ink3);
    hBox(0.4, 4.95, 1.5, 0.6, "Facility", "FAC-NW-004", C.surface, C.ink, C.ink3);

    // Connector helper (handles arbitrary direction)
    const connector = (x1, y1, x2, y2, color) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      s.addShape(pres.shapes.LINE, {
        x, y, w, h,
        flipH: x2 < x1, flipV: y2 < y1,
        line: { color, width: 1 },
      });
    };
    // Group → counterparties
    [1.45, 3.25, 5.05].forEach(cx => connector(3.25, 2.5, cx, 3.0, C.line2));
    // Counterparty → facilities
    [
      [1.45, 3.7, 1.15, 4.2],
      [1.45, 3.7, 2.75, 4.2],
      [3.25, 3.7, 4.35, 4.2],
      [1.45, 3.7, 1.15, 4.95],
    ].forEach(([x1,y1,x2,y2]) => connector(x1, y1, x2, y2, C.line2));

    // Case overlay
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y: 5.85, w: 5.7, h: 1.25,
      fill: { color: C.surface }, line: { color: C.accent, width: 1.5 }, rectRadius: 0.1,
    });
    s.addImage({ data: ic.file, x: 0.7, y: 6.0, w: 0.3, h: 0.3 });
    s.addText("Case · WL-2026-0118", {
      x: 1.05, y: 5.95, w: 5.0, h: 0.35,
      fontSize: 13, fontFace: "Calibri", color: C.ink, bold: true, margin: 0,
    });
    s.addText("Opened against a Counterparty (or a Group with cascade=true). Scope = cascade OR explicit selected_facility_ids[].", {
      x: 0.7, y: 6.32, w: 5.4, h: 0.7,
      fontSize: 10, fontFace: "Calibri", color: C.ink2, margin: 0,
    });

    // ---------- RIGHT: status machine ----------
    s.addText("STATUS MACHINE  ·  case_service.py", {
      x: 6.7, y: 1.4, w: 6.5, h: 0.3,
      fontSize: 11, fontFace: "Calibri", color: C.accentInk, bold: true, charSpacing: 5, margin: 0,
    });

    const node = (x, y, w, label, fill, fg) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w, h: 0.5,
        fill: { color: fill }, line: { color: fill }, rectRadius: 0.07,
      });
      s.addText(label, {
        x, y, w, h: 0.5,
        fontSize: 11, fontFace: "Calibri", color: fg, bold: true,
        align: "center", valign: "middle", margin: 0,
      });
    };
    const flow = (x1, y1, x2, y2, lbl, dash) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      s.addShape(pres.shapes.LINE, {
        x, y, w, h,
        flipH: x2 < x1, flipV: y2 < y1,
        line: {
          color: C.accent, width: 1.4, endArrowType: "triangle",
          dashType: dash || "solid",
        },
      });
      if (lbl) {
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        s.addText(lbl, {
          x: midX - 0.7, y: midY - 0.18, w: 1.4, h: 0.28,
          fontSize: 8.5, fontFace: "Calibri", color: C.accentInk, italic: true,
          align: "center", margin: 0,
        });
      }
    };

    // Status nodes layout (right half) — pushed down so rework clears the header
    // Row 1: draft → pending
    node(6.7, 2.20, 1.4, "draft",    C.surface, C.ink);
    node(8.6, 2.20, 1.4, "pending",  C.accent,  C.white);
    flow(8.10, 2.45, 8.60, 2.45, "submit");

    // Row 2: pending → approved | rework | declined
    node(10.8, 1.70, 1.4, "rework",   C.warn,   C.white);
    node(10.8, 2.20, 1.4, "approved", C.ok,     C.white);
    node(10.8, 2.70, 1.4, "declined", C.severe, C.white);
    flow(10.0, 2.40, 10.8, 1.95, null);
    flow(10.0, 2.45, 10.8, 2.45, "decide");
    flow(10.0, 2.50, 10.8, 2.95, null);

    // approved → update_req → pending (scope change loop)
    node(8.6, 3.55, 1.6, "update_req", C.high, C.white);
    flow(11.50, 2.70, 11.50, 3.60, null);
    flow(11.50, 3.60, 10.2, 3.80, "scope change");
    flow(8.6, 3.70, 8.10, 2.70, "re-submit", "dash");

    // approved → closure_pending → closed
    node(8.6, 4.50, 1.7, "closure_pending", C.bgDark, C.white);
    node(11.2, 4.50, 1.4, "closed",          C.ink2,   C.white);
    flow(11.50, 2.70, 11.50, 4.55, null);
    flow(10.30, 4.75, 11.2, 4.75, "approve");

    // approved → handover
    node(11.2, 5.25, 1.4, "handover", C.severe, C.white);
    flow(11.50, 2.70, 12.0, 5.25, "recovery");

    // RBAC notes
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 6.5, y: 5.85, w: 6.3, h: 1.25,
      fill: { color: C.accentSoft }, line: { color: C.accent, width: 1 }, rectRadius: 0.1,
    });
    s.addText("RBAC GUARDS", {
      x: 6.7, y: 5.95, w: 6, h: 0.3,
      fontSize: 10, fontFace: "Calibri", color: C.accentInk, bold: true, charSpacing: 4, margin: 0,
    });
    s.addText([
      { text: "submit & closure → ", options: { bold: true } },
      { text: "case_owner   ·   ", options: {} },
      { text: "decide & closure/decide → ", options: { bold: true } },
      { text: "approver / head_credit_risk", options: { breakLine: true } },
      { text: "monthly review → ", options: { bold: true } },
      { text: "owner files, approver approves   ·   ", options: {} },
      { text: "every mutation → ", options: { bold: true } },
      { text: "AuditEntry", options: {} },
    ], {
      x: 6.7, y: 6.25, w: 6, h: 0.85,
      fontSize: 10, fontFace: "Calibri", color: C.ink, margin: 0,
    });
  }

  // ============================================================
  // SLIDE 4 — Data Model / ER Diagram
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.surface2 };

    s.addText("Data model  ·  PostgreSQL 16 schema", {
      x: 0.5, y: 0.25, w: 12.3, h: 0.50,
      fontSize: 28, fontFace: "Georgia", color: C.ink, bold: true, margin: 0,
    });
    s.addText("SQLAlchemy 2 ORM · Alembic migrations · asyncpg driver · all PKs are string or UUID", {
      x: 0.5, y: 0.75, w: 12.3, h: 0.30,
      fontSize: 12, fontFace: "Calibri", color: C.ink2, italic: true, margin: 0,
    });

    // --- Table box helper ---
    const tbl = (x, y, w, name, cols) => {
      const headerH = 0.32;
      const rowH = 0.19;
      const h = headerH + cols.length * rowH + 0.06;
      // Card background
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h,
        fill: { color: C.surface }, line: { color: C.line2, width: 1 },
      });
      // Header bar
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h: headerH,
        fill: { color: C.bgDark }, line: { color: C.bgDark },
      });
      s.addText(name, {
        x: x + 0.15, y, w: w - 0.30, h: headerH,
        fontSize: 11, fontFace: "Consolas", color: C.white, bold: true,
        valign: "middle", margin: 0,
      });
      // Column rows
      cols.forEach((col, i) => {
        const ry = y + headerH + i * rowH + 0.02;
        // Zebra stripe
        if (i % 2 === 0) {
          s.addShape(pres.shapes.RECTANGLE, {
            x: x + 0.02, y: ry, w: w - 0.04, h: rowH,
            fill: { color: C.surface2 }, line: { color: C.surface2 },
          });
        }
        // PK/FK marker
        const marker = col[2] || "";
        if (marker) {
          const mColor = marker === "PK" ? C.accent : C.high;
          s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
            x: x + 0.06, y: ry + 0.02, w: 0.24, h: 0.15,
            fill: { color: mColor }, line: { color: mColor }, rectRadius: 0.03,
          });
          s.addText(marker, {
            x: x + 0.06, y: ry + 0.02, w: 0.24, h: 0.15,
            fontSize: 6.5, fontFace: "Calibri", color: C.white, bold: true,
            align: "center", valign: "middle", margin: 0,
          });
        }
        // Column name
        s.addText(col[0], {
          x: x + (marker ? 0.36 : 0.08), y: ry, w: w * 0.50, h: rowH,
          fontSize: 8.5, fontFace: "Consolas", color: C.ink, valign: "middle", margin: 0,
        });
        // Type
        s.addText(col[1], {
          x: x + w * 0.58, y: ry, w: w * 0.40, h: rowH,
          fontSize: 8.5, fontFace: "Calibri", color: C.ink3, valign: "middle", margin: 0,
        });
      });
      return h;
    };

    // --- FK arrow helper ---
    const fkLine = (x1, y1, x2, y2) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      s.addShape(pres.shapes.LINE, {
        x, y, w, h,
        flipH: x2 < x1, flipV: y2 < y1,
        line: {
          color: C.accent, width: 1.2, dashType: "dash",
          endArrowType: "triangle",
        },
      });
    };

    // ============ Table layout ============
    // Row 1 (top): Group · Counterparty · Facility · User
    tbl(0.35, 1.15, 2.40, "Group", [
      ["id",            "str",     "PK"],
      ["name",          "str",     ""],
      ["domicile",      "str",     ""],
    ]);
    tbl(3.00, 1.15, 2.90, "Counterparty", [
      ["id",            "str",     "PK"],
      ["name",          "str",     ""],
      ["industry",      "str",     ""],
      ["domicile",      "str",     ""],
      ["lei",           "str",     ""],
      ["division",      "str",     ""],
      ["group_id",      "str",     "FK"],
    ]);
    tbl(6.15, 1.15, 2.90, "Facility", [
      ["id",            "str",     "PK"],
      ["counterparty_id","str",    "FK"],
      ["name / type",   "str",     ""],
      ["currency",      "str",     ""],
      ["limit_amt",     "int",     ""],
      ["drawn",         "int",     ""],
      ["collateral",    "str",     ""],
      ["ltv / dpd",     "int",     ""],
      ["maturity",      "date",    ""],
    ]);
    tbl(9.30, 1.15, 2.80, "User", [
      ["id",         "str",       "PK"],
      ["name",       "str",       ""],
      ["initials",   "str",       ""],
      ["role",       "UserRole",  ""],
      ["division",   "str",       ""],
      ["region",     "str",       ""],
      ["email",      "str (uniq)",""],
      ["status",     "str",       ""],
    ]);

    // Row 2: Case · MonthlyReview · Escalation
    const r2y = 3.40;
    tbl(0.35, r2y, 3.40, "Case", [
      ["id",                "str",        "PK"],
      ["level",             "CaseLevel",  ""],
      ["counterparty_id",   "str | null", "FK"],
      ["group_id",          "str | null", "FK"],
      ["cascade",           "bool",       ""],
      ["selected_facility_ids","str[]",   ""],
      ["status",            "CaseStatus", ""],
      ["flag",              "CaseFlag",   ""],
      ["reason / pd_rating","str",        ""],
      ["zone",              "Zone",       ""],
      ["owner_id",          "str",        "FK"],
      ["approver_id",       "str | null", "FK"],
      ["created_at",        "datetime",   ""],
    ]);

    tbl(4.00, r2y, 2.70, "MonthlyReview", [
      ["id",              "UUID",        "PK"],
      ["case_id",         "str",         "FK"],
      ["month",           "YYYY-MM",     ""],
      ["trend",           "ReviewTrend", ""],
      ["commentary",      "str",         ""],
      ["risk_assessment", "str",         ""],
      ["submitted_by_id", "str",         "FK"],
      ["approved_by_id",  "str | null",  "FK"],
      ["outcome",         "str",         ""],
    ]);

    tbl(6.95, r2y, 2.70, "Escalation", [
      ["id",              "UUID",        "PK"],
      ["case_id",         "str (uniq)",  "FK"],
      ["trigger_type",    "EscTrigger",  ""],
      ["reason",          "str",         ""],
      ["severity",        "Severity",    ""],
      ["signals",         "JSONB",       ""],
      ["triggered_by",    "str",         ""],
      ["resolved",        "bool",        ""],
      ["resolved_by_id",  "str | null",  "FK"],
      ["resolved_dir",    "str | null",  ""],
    ]);

    // Row 2 right: CRODirection + AuditEntry (stacked)
    tbl(9.90, r2y, 3.00, "CRODirection", [
      ["id",             "UUID",   "PK"],
      ["escalation_id",  "UUID",   "FK"],
      ["ts",             "datetime",""],
      ["actor_id",       "str",    "FK"],
      ["direction_id",   "str",    ""],
      ["direction_label","str",    ""],
      ["note",           "str",    ""],
    ]);

    tbl(9.90, 5.25, 3.00, "AuditEntry", [
      ["id",        "UUID",     "PK"],
      ["case_id",   "str",      "FK"],
      ["ts",        "datetime", ""],
      ["actor_id",  "str",      "FK"],
      ["action",    "str",      ""],
      ["note",      "str",      ""],
    ]);

    // --- FK relationship lines ---
    // Group → Counterparty
    fkLine(2.75, 1.70, 3.00, 1.70);
    // Counterparty → Facility
    fkLine(5.90, 1.70, 6.15, 1.70);
    // Case.counterparty_id → Counterparty
    fkLine(2.00, 3.40, 4.00, 2.80);
    // Case.owner_id → User
    fkLine(3.75, 3.40, 9.30, 2.85);
    // MonthlyReview.case_id → Case
    fkLine(4.00, 4.20, 3.75, 4.20);
    // Escalation.case_id → Case
    fkLine(6.95, 4.20, 3.75, 5.20);
    // CRODirection.escalation_id → Escalation
    fkLine(9.90, 4.20, 9.65, 4.20);
    // AuditEntry.case_id → Case
    fkLine(9.90, 5.80, 3.75, 5.80);

    // --- Legend ---
    const lgY = 7.10;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.35, y: lgY, w: 0.24, h: 0.17,
      fill: { color: C.accent }, line: { color: C.accent }, rectRadius: 0.03,
    });
    s.addText("PK", {
      x: 0.35, y: lgY, w: 0.24, h: 0.17,
      fontSize: 6.5, fontFace: "Calibri", color: C.white, bold: true,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText("Primary key", {
      x: 0.65, y: lgY - 0.02, w: 1.1, h: 0.22,
      fontSize: 9, fontFace: "Calibri", color: C.ink2, valign: "middle", margin: 0,
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 1.80, y: lgY, w: 0.24, h: 0.17,
      fill: { color: C.high }, line: { color: C.high }, rectRadius: 0.03,
    });
    s.addText("FK", {
      x: 1.80, y: lgY, w: 0.24, h: 0.17,
      fontSize: 6.5, fontFace: "Calibri", color: C.white, bold: true,
      align: "center", valign: "middle", margin: 0,
    });
    s.addText("Foreign key", {
      x: 2.10, y: lgY - 0.02, w: 1.1, h: 0.22,
      fontSize: 9, fontFace: "Calibri", color: C.ink2, valign: "middle", margin: 0,
    });
    s.addShape(pres.shapes.LINE, {
      x: 3.25, y: lgY + 0.08, w: 0.35, h: 0,
      line: { color: C.accent, width: 1.2, dashType: "dash", endArrowType: "triangle" },
    });
    s.addText("FK relationship", {
      x: 3.65, y: lgY - 0.02, w: 1.5, h: 0.22,
      fontSize: 9, fontFace: "Calibri", color: C.ink2, valign: "middle", margin: 0,
    });
  }

  // ============================================================
  // SLIDE 5 — Enums & Reference Data
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.surface2 };

    s.addText("Enums & reference data", {
      x: 0.5, y: 0.25, w: 12.3, h: 0.50,
      fontSize: 28, fontFace: "Georgia", color: C.ink, bold: true, margin: 0,
    });
    s.addText("Python enums mirrored as Postgres enums · enforced at ORM + DB layer", {
      x: 0.5, y: 0.75, w: 12.3, h: 0.30,
      fontSize: 12, fontFace: "Calibri", color: C.ink2, italic: true, margin: 0,
    });

    // --- Enum card helper ---
    const enumCard = (x, y, w, name, values, color) => {
      const headerH = 0.36;
      const valH = 0.22;
      const h = headerH + values.length * valH + 0.10;
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h,
        fill: { color: C.surface }, line: { color: C.line2, width: 1 },
      });
      // Color top strip
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h: 0.06,
        fill: { color }, line: { color },
      });
      // Name
      s.addText(name, {
        x: x + 0.15, y: y + 0.08, w: w - 0.30, h: headerH - 0.08,
        fontSize: 11, fontFace: "Consolas", color: C.ink, bold: true, margin: 0,
      });
      // Values
      values.forEach((v, i) => {
        const vy = y + headerH + i * valH + 0.02;
        if (i % 2 === 0) {
          s.addShape(pres.shapes.RECTANGLE, {
            x: x + 0.02, y: vy, w: w - 0.04, h: valH,
            fill: { color: C.surface2 }, line: { color: C.surface2 },
          });
        }
        // value chip
        const chipColor = v[1] || C.ink3;
        s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
          x: x + 0.12, y: vy + 0.03, w: 0.10, h: 0.14,
          fill: { color: chipColor }, line: { color: chipColor }, rectRadius: 0.02,
        });
        s.addText(v[0], {
          x: x + 0.30, y: vy, w: w - 0.45, h: valH,
          fontSize: 9, fontFace: "Consolas", color: C.ink, valign: "middle", margin: 0,
        });
      });
      return h;
    };

    // Column 1
    enumCard(0.40, 1.20, 2.80, "CaseStatus", [
      ["draft",           C.ink3],
      ["pending",         C.accent],
      ["rework",          C.warn],
      ["update_req",      C.high],
      ["approved",        C.ok],
      ["declined",        C.severe],
      ["handover",        C.severe],
      ["closure_pending", C.bgDark],
      ["closed",          C.ink2],
    ], C.accent);

    enumCard(0.40, 4.15, 2.80, "CaseFlag", [
      ["green",  C.ok],
      ["amber",  C.warn],
      ["orange", C.high],
      ["red",    C.severe],
    ], C.severe);

    enumCard(0.40, 5.55, 2.80, "Zone", [
      ["green",  C.ok],
      ["red",    C.severe],
    ], C.ok);

    // Column 2
    enumCard(3.50, 1.20, 2.80, "UserRole", [
      ["case_owner",           C.accent],
      ["senior_case_owner",    C.accent],
      ["approver",             C.ok],
      ["head_credit_risk",     C.ok],
      ["risk_committee",       C.ok],
      ["relationship_manager", C.ink3],
      ["risk_analyst",         C.ink3],
      ["compliance",           C.ink3],
      ["data_steward",         C.ink3],
      ["auditor",              C.ink3],
      ["recovery_officer",     C.high],
      ["group_approver",       C.ok],
      ["cro",                  C.severe],
    ], C.bgDark);

    // Column 3
    enumCard(6.60, 1.20, 2.70, "ReviewTrend", [
      ["improving",     C.ok],
      ["stable",        C.warn],
      ["deteriorating", C.severe],
    ], C.warn);

    enumCard(6.60, 2.55, 2.70, "EscalationTrigger", [
      ["material_change",      C.severe],
      ["severity_threshold",   C.severe],
      ["prolonged",            C.high],
    ], C.severe);

    enumCard(6.60, 3.70, 2.70, "Severity", [
      ["high",   C.severe],
      ["medium", C.high],
      ["low",    C.warn],
    ], C.high);

    // Column 4: CRO Direction options + status→flag→zone matrix
    enumCard(9.60, 1.20, 3.30, "CRODirection IDs", [
      ["maintain",  C.ok],
      ["tighten",   C.warn],
      ["rerate",    C.high],
      ["handover",  C.severe],
      ["closure",   C.ink2],
      ["custom",    C.accent],
    ], C.accent);

    enumCard(9.60, 3.10, 3.30, "ReviewOutcome", [
      ["approved", C.ok],
      ["rework",   C.warn],
      ["pending",  C.accent],
    ], C.ok);

    // Bottom: notes about enum enforcement
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.40, y: 6.60, w: 12.50, h: 0.65,
      fill: { color: C.accentSoft }, line: { color: C.accent, width: 1 }, rectRadius: 0.08,
    });
    s.addText([
      { text: "Enforcement:  ", options: { bold: true, color: C.accentInk } },
      { text: "All enums stored as Postgres enum types (Alembic creates them).  " },
      { text: "Pydantic v2 ", options: { bold: true } },
      { text: "validates on API ingress.  " },
      { text: "SQLAlchemy ", options: { bold: true } },
      { text: "Mapped[EnumType] enforces at ORM layer.  " },
      { text: "Frontend ", options: { bold: true } },
      { text: "maps enum values to design tokens (status-pill, flag-chip, zone-badge)." },
    ], {
      x: 0.60, y: 6.65, w: 12.1, h: 0.55,
      fontSize: 10.5, fontFace: "Calibri", color: C.ink, valign: "middle", margin: 0,
    });
  }

  // ============================================================
  // SLIDE 6 — Escalation engine (User Story 7)
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.surface2 };

    s.addText("Escalation engine  ·  User Story 7", {
      x: 0.5, y: 0.3, w: 12.3, h: 0.55,
      fontSize: 28, fontFace: "Georgia", color: C.ink, bold: true, margin: 0,
    });
    s.addText("Auto-trigger predicates (nightly) and CRO direction logging without status mutation", {
      x: 0.5, y: 0.85, w: 12.3, h: 0.35,
      fontSize: 13, fontFace: "Calibri", color: C.ink2, italic: true, margin: 0,
    });

    // ---------- 3 trigger cards ----------
    const triggers = [
      {
        name: "material_change",
        body: "Flag jumps two severity levels in 30 days  OR  PD downgrade ≥ 2 notches in 90 days.",
        chip: "AUTO",
      },
      {
        name: "severity_threshold",
        body: "flag == 'red'  AND  any facility dpd ≥ 30 days.",
        chip: "AUTO",
      },
      {
        name: "prolonged",
        body: "tenure_days > 180  AND  deteriorating (or 3 stable without exit-criteria progress) over the last 3 monthly reviews.",
        chip: "AUTO",
      },
    ];

    triggers.forEach((t, i) => {
      const x = 0.5 + i * 4.3;
      const w = 4.0;
      const y = 1.45;
      // Card
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h: 1.95,
        fill: { color: C.surface }, line: { color: C.line2, width: 1 },
      });
      // Top accent
      s.addShape(pres.shapes.RECTANGLE, {
        x, y, w, h: 0.08,
        fill: { color: C.severe }, line: { color: C.severe },
      });
      // Chip
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: x + w - 0.85, y: y + 0.25, w: 0.7, h: 0.28,
        fill: { color: C.severe }, line: { color: C.severe }, rectRadius: 0.05,
      });
      s.addText(t.chip, {
        x: x + w - 0.85, y: y + 0.25, w: 0.7, h: 0.28,
        fontSize: 9, fontFace: "Calibri", color: C.white, bold: true, charSpacing: 3,
        align: "center", valign: "middle", margin: 0,
      });
      // Icon
      s.addImage({ data: ic.warn, x: x + 0.25, y: y + 0.30, w: 0.35, h: 0.35 });
      // Title
      s.addText(t.name, {
        x: x + 0.7, y: y + 0.27, w: w - 1.6, h: 0.4,
        fontSize: 13, fontFace: "Consolas", color: C.ink, bold: true, margin: 0,
      });
      // Body
      s.addText(t.body, {
        x: x + 0.25, y: y + 0.85, w: w - 0.5, h: 1.0,
        fontSize: 10.5, fontFace: "Calibri", color: C.ink2, margin: 0,
      });
    });

    // ---------- Flow diagram bottom ----------
    const fy = 3.85;
    s.addText("ESCALATION FLOW", {
      x: 0.5, y: fy, w: 12.3, h: 0.3,
      fontSize: 11, fontFace: "Calibri", color: C.accentInk, bold: true, charSpacing: 5, margin: 0,
    });

    const flowNode = (x, y, w, h, title, sub, fill, fg, subFg) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08,
      });
      s.addText(title, {
        x, y: y + 0.10, w, h: 0.4,
        fontSize: 12, fontFace: "Calibri", color: fg, bold: true, align: "center", margin: 0,
      });
      if (sub) {
        s.addText(sub, {
          x: x + 0.15, y: y + 0.5, w: w - 0.3, h: h - 0.55,
          fontSize: 9, fontFace: "Calibri", color: subFg, align: "center", margin: 0,
        });
      }
    };
    const flowArrow = (x1, y1, x2, y2, lbl) => {
      const x = Math.min(x1, x2), y = Math.min(y1, y2);
      const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      s.addShape(pres.shapes.LINE, {
        x, y, w, h,
        flipH: x2 < x1, flipV: y2 < y1,
        line: { color: C.accent, width: 1.6, endArrowType: "triangle" },
      });
      if (lbl) {
        s.addText(lbl, {
          x: (x1 + x2) / 2 - 1, y: (y1 + y2) / 2 - 0.4, w: 2, h: 0.3,
          fontSize: 9.5, fontFace: "Calibri", color: C.accentInk, italic: true,
          align: "center", margin: 0,
        });
      }
    };

    const ny = 4.45;
    flowNode(0.5, ny, 2.4, 1.40, "escalation_engine",
      "APScheduler · nightly · idempotent",
      C.bgDark, C.white, "9DA1B8");
    flowNode(3.5, ny, 2.4, 1.40, "Escalation row",
      "trigger_type · signals JSONB · severity",
      C.surface, C.ink, C.ink3);
    flowNode(6.5, ny, 2.4, 1.40, "/cro queue",
      "cro · head_credit_risk · risk_committee",
      C.accent, C.white, C.accentSoft);
    flowNode(9.5, ny, 3.4, 1.40, "POST  /cases/{id}/escalation/direction",
      "cro only · direction_id ∈ {6} · note ≥ 10 chars",
      C.accentInk, C.white, C.accentSoft);

    flowArrow(2.9, ny + 0.7, 3.5, ny + 0.7, "writes");
    flowArrow(5.9, ny + 0.7, 6.5, ny + 0.7, "renders");
    flowArrow(8.9, ny + 0.7, 9.5, ny + 0.7, "submit");

    // Manual escalation arrow into Escalation row (points up)
    s.addShape(pres.shapes.LINE, {
      x: 4.7, y: 5.90, w: 0, h: 0.50,
      flipV: true,
      line: { color: C.ink2, width: 1.3, dashType: "dash", endArrowType: "triangle" },
    });
    s.addText("Manual escalate · case detail page", {
      x: 3.7, y: 6.42, w: 2.6, h: 0.3,
      fontSize: 9.5, fontFace: "Calibri", color: C.ink2, italic: true,
      align: "center", margin: 0,
    });

    // Direction outcome card
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y: 6.10, w: 8.4, h: 1.05,
      fill: { color: C.accentSoft }, line: { color: C.accent, width: 1 }, rectRadius: 0.08,
    });
    s.addText("ON SUCCESS", {
      x: 0.7, y: 6.16, w: 7.7, h: 0.3,
      fontSize: 10, fontFace: "Calibri", color: C.accentInk, bold: true, charSpacing: 4, margin: 0,
    });
    s.addText([
      { text: "cro_direction ", options: { bold: true } }, { text: "row inserted   ·   " },
      { text: "audit_entry ", options: { bold: true } }, { text: "row inserted   ·   " },
      { text: "escalation.resolved=true ", options: { bold: true } }, { text: "  ·   " },
      { text: "case.status unchanged", options: { bold: true } }, { text: "   →   " },
      { text: "Toast: ", options: {} },
      { text: "“Direction logged — case returned to normal workflow.”", options: { italic: true } },
    ], {
      x: 0.7, y: 6.45, w: 8.0, h: 0.65,
      fontSize: 10, fontFace: "Calibri", color: C.ink, margin: 0,
    });

    // 6-direction chip strip
    s.addText("DIRECTION OPTIONS", {
      x: 9.5, y: 6.10, w: 3.4, h: 0.3,
      fontSize: 10, fontFace: "Calibri", color: C.accentInk, bold: true, charSpacing: 4, margin: 0,
    });
    const dirs = ["maintain", "tighten", "rerate", "handover", "closure", "custom"];
    dirs.forEach((d, i) => {
      const x = 9.5 + (i % 3) * 1.15;
      const y = 6.40 + Math.floor(i / 3) * 0.38;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w: 1.05, h: 0.30,
        fill: { color: C.surface }, line: { color: C.accent, width: 0.75 }, rectRadius: 0.05,
      });
      s.addText(d, {
        x, y, w: 1.05, h: 0.30,
        fontSize: 9.5, fontFace: "Consolas", color: C.accentInk, bold: true,
        align: "center", valign: "middle", margin: 0,
      });
    });
  }

  // ============================================================
  // SLIDE 5 — Stack & integration summary
  // ============================================================
  {
    const s = pres.addSlide();
    s.background = { color: C.surface2 };

    s.addText("Stack, integration contract & local dev", {
      x: 0.5, y: 0.3, w: 12.3, h: 0.55,
      fontSize: 28, fontFace: "Georgia", color: C.ink, bold: true, margin: 0,
    });
    s.addText("Per-tier picks (non-negotiable per CLAUDE.md), the typed-API contract, and the docker-compose surface", {
      x: 0.5, y: 0.85, w: 12.3, h: 0.35,
      fontSize: 13, fontFace: "Calibri", color: C.ink2, italic: true, margin: 0,
    });

    // Three columns of stack
    const colTitle = (x, w, label) => {
      s.addShape(pres.shapes.RECTANGLE, {
        x, y: 1.45, w, h: 0.42,
        fill: { color: C.bgDark }, line: { color: C.bgDark },
      });
      s.addText(label, {
        x: x + 0.18, y: 1.45, w: w - 0.4, h: 0.42,
        fontSize: 11, fontFace: "Calibri", color: C.white, bold: true, charSpacing: 5,
        valign: "middle", margin: 0,
      });
    };
    const stackBlock = (x, y, w, items) => {
      const rowH = 0.36;
      items.forEach((row, i) => {
        const ry = y + i * rowH;
        if (i % 2 === 0) {
          s.addShape(pres.shapes.RECTANGLE, {
            x, y: ry, w, h: rowH,
            fill: { color: C.surface }, line: { color: C.surface },
          });
        }
        s.addText(row[0], {
          x: x + 0.15, y: ry, w: w * 0.4, h: rowH,
          fontSize: 10, fontFace: "Calibri", color: C.ink2,
          valign: "middle", margin: 0,
        });
        s.addText(row[1], {
          x: x + w * 0.42, y: ry, w: w * 0.55, h: rowH,
          fontSize: 10, fontFace: "Calibri", color: C.ink, bold: true,
          valign: "middle", margin: 0,
        });
      });
    };

    // Frontend col
    colTitle(0.5, 4.0, "FRONTEND  ·  web/");
    stackBlock(0.5, 1.92, 4.0, [
      ["Framework", "Next.js 14 App Router"],
      ["Language",  "TypeScript (strict)"],
      ["UI",        "Tailwind · shadcn/ui"],
      ["Forms",     "RHF + Zod"],
      ["Server state","TanStack Query"],
      ["Client state","Zustand"],
      ["Auth",      "NextAuth (Auth.js)"],
      ["HTTP client","openapi-fetch (typed)"],
      ["Tests",     "Vitest · RTL · Playwright"],
    ]);

    // API col
    colTitle(4.65, 4.0, "MIDDLEWARE  ·  api/");
    stackBlock(4.65, 1.92, 4.0, [
      ["Runtime",  "Python 3.12"],
      ["Framework","FastAPI · uvicorn/gunicorn"],
      ["ORM",      "SQLAlchemy 2 (async)"],
      ["Validation","Pydantic v2"],
      ["Migrations","Alembic (api/alembic)"],
      ["Auth",     "JWT · RS256 · JWKS"],
      ["Jobs",     "APScheduler · RQ"],
      ["OpenAPI",  "/api/v1/openapi.json"],
      ["Tests",    "pytest · Testcontainers"],
    ]);

    // Backend col
    colTitle(8.8, 4.0, "BACKEND  ·  db/");
    stackBlock(8.8, 1.92, 4.0, [
      ["Engine",     "PostgreSQL 16"],
      ["Driver",     "asyncpg"],
      ["Migrations", "Alembic (api-owned)"],
      ["Seed",       "api/scripts/seed.py"],
      ["Cache / queue","Redis 7"],
      ["Extensions", "pgcrypto · uuid-ossp"],
      ["Backups",    "pg_dump cron (prod)"],
      ["Dev volume", "docker-compose"],
      ["Conventions","ISO YYYY-MM-DD at API"],
    ]);

    // ---------- Integration contract callout ----------
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y: 5.55, w: 7.7, h: 1.55,
      fill: { color: C.surface }, line: { color: C.accent, width: 1.2 }, rectRadius: 0.1,
    });
    s.addImage({ data: ic.swap, x: 0.7, y: 5.70, w: 0.32, h: 0.32 });
    s.addText("Integration contract", {
      x: 1.10, y: 5.65, w: 6.5, h: 0.4,
      fontSize: 14, fontFace: "Calibri", color: C.ink, bold: true, margin: 0,
    });
    s.addText([
      { text: "1.  ", options: { bold: true, color: C.accentInk } },
      { text: "api/ exposes OpenAPI at /api/v1/openapi.json", options: { breakLine: true } },
      { text: "2.  ", options: { bold: true, color: C.accentInk } },
      { text: "web/ runs `pnpm gen:api` → generates web/lib/api/types.ts via openapi-typescript (CI + pre-commit)", options: { breakLine: true } },
      { text: "3.  ", options: { bold: true, color: C.accentInk } },
      { text: "All HTTP calls go through web/lib/api-client.ts — no untyped fetch anywhere", options: { breakLine: true } },
      { text: "4.  ", options: { bold: true, color: C.accentInk } },
      { text: "Errors share { error: { code, message, details } } → mapped to toasts and form errors", options: {} },
    ], {
      x: 0.7, y: 6.05, w: 7.4, h: 1.05,
      fontSize: 10.5, fontFace: "Calibri", color: C.ink2, margin: 0,
    });

    // ---------- Local dev callout ----------
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 8.4, y: 5.55, w: 4.4, h: 1.55,
      fill: { color: C.bgDark }, line: { color: C.bgDark }, rectRadius: 0.1,
    });
    s.addImage({ data: ic.boltW, x: 8.6, y: 5.70, w: 0.32, h: 0.32 });
    s.addText("Local dev", {
      x: 9.0, y: 5.65, w: 3.2, h: 0.4,
      fontSize: 14, fontFace: "Calibri", color: C.white, bold: true, margin: 0,
    });
    s.addText([
      { text: "docker compose up -d postgres redis", options: { breakLine: true, color: "C9CCE0" } },
      { text: "cd api && uv sync && alembic upgrade head", options: { breakLine: true, color: "C9CCE0" } },
      { text: "python scripts/seed.py", options: { breakLine: true, color: "C9CCE0" } },
      { text: "uvicorn app.main:app --reload --port 8000", options: { breakLine: true, color: "C9CCE0" } },
      { text: "cd web && pnpm install && pnpm gen:api && pnpm dev", options: { color: "C9CCE0" } },
    ], {
      x: 8.6, y: 6.03, w: 4.1, h: 1.07,
      fontSize: 10, fontFace: "Consolas", color: "C9CCE0", margin: 0,
    });
  }

  // Write file
  await pres.writeFile({ fileName: "CWLnext_Architecture.pptx" });
  console.log("Wrote CWLnext_Architecture.pptx");
})();
