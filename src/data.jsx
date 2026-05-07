// Mock data for CWLnext
//
// HIERARCHY MODEL
// ──────────────────────────────────────────────────────────────────────
//   Group ─┬─ Counterparty ─┬─ Facility
//          │                ├─ Facility
//          │                └─ Facility
//          └─ Counterparty …
//
// A watchlist case is opened against ONE counterparty and is scoped to
// either:
//   • the entire counterparty (cascade=true → covers ALL facilities,
//     including any new facility added later), or
//   • a specific subset of facilities (cascade=false → selectedFacilityIds).
//
// Each facility carries its own exposure / collateral / DPD attributes,
// which the case rolls up.

const HIERARCHY = [
  {
    id: "GRP-NWH", name: "Northwind Holdings", domicile: "Delaware, USA",
    counterparties: [
      {
        id: "CP-1042", name: "Northwind Aerospace Ltd.",
        industry: "Aerospace & Defense", domicile: "Delaware, USA",
        lei: "529900F2W4M3Q1KZ4P28", division: "Corporate Banking",
        facilities: [
          { id: "FAC-NW-001", name: "Senior RCF — $250M", type: "Revolver",        currency: "USD", limit: 250_000_000, drawn: 168_000_000, collateral: "Aircraft fleet", ltv: 68, dpd: 12, maturity: "2027-09-30" },
          { id: "FAC-NW-002", name: "Term Loan B",        type: "Term Loan",       currency: "USD", limit:  80_000_000, drawn:  80_000_000, collateral: "AR pledge",      ltv: 72, dpd:  0, maturity: "2028-06-15" },
          { id: "FAC-NW-003", name: "Trade Finance Line", type: "Trade Finance",   currency: "USD", limit:  20_000_000, drawn:     600_000, collateral: "Unsecured",      ltv:  0, dpd:  0, maturity: "2026-12-31" },
        ],
      },
      {
        id: "CP-1043", name: "Northwind MRO Services",
        industry: "Aerospace & Defense", domicile: "Atlanta, GA",
        lei: "529900F2W4M3Q1KZ4P29", division: "Corporate Banking",
        facilities: [
          { id: "FAC-NW-101", name: "Working Capital Line", type: "Revolver", currency: "USD", limit: 35_000_000, drawn: 11_000_000, collateral: "Inventory", ltv: 58, dpd: 0, maturity: "2027-03-30" },
        ],
      },
    ],
  },
  {
    id: "GRP-CSC", name: "Cascadia Retail Co.", domicile: "Seattle, WA",
    counterparties: [
      {
        id: "CP-3318", name: "Cascadia OpCo",
        industry: "Specialty Retail", domicile: "Seattle, WA",
        lei: "549300CSC1OPCO000018", division: "Commercial Banking",
        facilities: [
          { id: "FAC-CSC-001", name: "ABL Facility — $90M",   type: "ABL",         currency: "USD", limit:  90_000_000, drawn:  72_400_000, collateral: "AR + Inventory", ltv: 91, dpd: 47, maturity: "2026-08-15" },
          { id: "FAC-CSC-002", name: "Real Estate Term Loan", type: "Term Loan",   currency: "USD", limit:  40_000_000, drawn:  37_500_000, collateral: "Stores",         ltv: 88, dpd: 47, maturity: "2029-04-01" },
          { id: "FAC-CSC-003", name: "Letter of Credit Line", type: "LC Line",     currency: "USD", limit:  15_000_000, drawn:   8_400_000, collateral: "Cash collateral", ltv: 0, dpd: 0,  maturity: "2026-11-30" },
        ],
      },
    ],
  },
  {
    id: "GRP-MER", name: "Meridian Energy Group", domicile: "Houston, TX",
    counterparties: [
      {
        id: "CP-2210", name: "Meridian Upstream Inc.",
        industry: "Oil & Gas", domicile: "Houston, TX",
        lei: "529900MER1UPS000022", division: "Investment Banking",
        facilities: [
          { id: "FAC-MER-001", name: "Reserve-Based Loan",       type: "RBL",       currency: "USD", limit: 600_000_000, drawn: 412_000_000, collateral: "Proven reserves", ltv: 79, dpd: 0, maturity: "2030-12-31" },
          { id: "FAC-MER-002", name: "Hedge Margining Facility", type: "Derivative",currency: "USD", limit:  50_000_000, drawn:           0, collateral: "Cash",            ltv:  0, dpd: 0, maturity: "2027-06-30" },
        ],
      },
      {
        id: "CP-2211", name: "Meridian Midstream LLC",
        industry: "Oil & Gas", domicile: "Houston, TX",
        lei: "529900MER1MID000023", division: "Investment Banking",
        facilities: [
          { id: "FAC-MER-101", name: "Pipeline Term Loan", type: "Term Loan", currency: "USD", limit: 220_000_000, drawn: 198_000_000, collateral: "Pipeline assets", ltv: 76, dpd: 0, maturity: "2031-03-31" },
        ],
      },
    ],
  },
  {
    id: "GRP-HBD", name: "Halberd Industrial", domicile: "Lyon, FR",
    counterparties: [
      {
        id: "CP-4108", name: "Halberd Polymers SA",
        industry: "Chemicals", domicile: "Lyon, FR",
        lei: "5493HBDPOL00000041", division: "Corporate Banking",
        facilities: [
          { id: "FAC-HBD-001", name: "Multi-Currency RCF",     type: "Revolver", currency: "EUR", limit: 100_000_000, drawn:  87_000_000, collateral: "Receivables", ltv: 74, dpd: 5, maturity: "2027-12-31" },
          { id: "FAC-HBD-002", name: "Capex Term Loan",        type: "Term Loan",currency: "EUR", limit:  60_000_000, drawn:  47_200_000, collateral: "Plant & equipment", ltv: 80, dpd: 0, maturity: "2030-06-30" },
        ],
      },
    ],
  },
  {
    id: "GRP-POL", name: "Polaris Holdings", domicile: "Athens, GR",
    counterparties: [
      {
        id: "CP-5021", name: "Polaris Maritime Group",
        industry: "Shipping", domicile: "Athens, GR",
        lei: "5493POL1MAR00000050", division: "Corporate Banking",
        facilities: [
          { id: "FAC-POL-001", name: "Vessel Mortgage A", type: "Term Loan", currency: "USD", limit: 110_000_000, drawn:  98_500_000, collateral: "Vessel mortgage", ltv: 84, dpd: 0, maturity: "2029-08-31" },
          { id: "FAC-POL-002", name: "Vessel Mortgage B", type: "Term Loan", currency: "USD", limit:  95_000_000, drawn:  86_000_000, collateral: "Vessel mortgage", ltv: 81, dpd: 0, maturity: "2030-02-28" },
        ],
      },
    ],
  },
  {
    id: "GRP-ATL", name: "Atlas Civil Group", domicile: "London, UK",
    counterparties: [
      {
        id: "CP-6610", name: "Atlas Construction PLC",
        industry: "Construction", domicile: "London, UK",
        lei: "5493ATL1CON00000066", division: "Corporate Banking",
        facilities: [
          { id: "FAC-ATL-001", name: "Project Finance — Heathrow", type: "Project",  currency: "GBP", limit: 65_000_000, drawn: 52_000_000, collateral: "Project receivables", ltv: 71, dpd: 0, maturity: "2028-09-30" },
          { id: "FAC-ATL-002", name: "Bonding Line",                type: "Bond Line",currency: "GBP", limit: 45_000_000, drawn: 36_100_000, collateral: "Cash + parental",     ltv: 70, dpd: 0, maturity: "2026-12-31" },
        ],
      },
    ],
  },
  {
    id: "GRP-SUM", name: "Sumida Group", domicile: "Tokyo, JP",
    counterparties: [
      {
        id: "CP-7340", name: "Sumida Foods KK",
        industry: "Food & Bev", domicile: "Tokyo, JP",
        lei: "5493SUM1FOO00000073", division: "Commercial Banking",
        facilities: [
          { id: "FAC-SUM-001", name: "Working Capital Facility", type: "Revolver", currency: "JPY", limit:  6_000_000_000, drawn: 5_300_000_000, collateral: "Receivables",  ltv: 58, dpd: 0, maturity: "2027-03-31" },
          { id: "FAC-SUM-002", name: "Capex Term Loan",          type: "Term Loan",currency: "JPY", limit:  3_500_000_000, drawn: 2_900_000_000, collateral: "Plant",        ltv: 60, dpd: 0, maturity: "2029-09-30" },
        ],
      },
    ],
  },
  {
    id: "GRP-IBR", name: "Iberdrola Group", domicile: "Madrid, ES",
    counterparties: [
      {
        id: "CP-8801", name: "Iberdrola Renew SL",
        industry: "Renewables", domicile: "Madrid, ES",
        lei: "5493IBR1REN00000088", division: "Corporate Banking",
        facilities: [
          { id: "FAC-IBR-001", name: "Wind Farm Project Loan A", type: "Project",  currency: "EUR", limit: 180_000_000, drawn: 168_000_000, collateral: "Project SPV", ltv: 88, dpd: 22, maturity: "2032-06-30" },
          { id: "FAC-IBR-002", name: "Wind Farm Project Loan B", type: "Project",  currency: "EUR", limit: 160_000_000, drawn: 144_000_000, collateral: "Project SPV", ltv: 87, dpd: 22, maturity: "2032-12-31" },
          { id: "FAC-IBR-003", name: "Holdco PIK Notes",         type: "Notes",    currency: "EUR", limit:  35_000_000, drawn:  35_000_000, collateral: "Unsecured",   ltv: 95, dpd: 0,  maturity: "2030-12-31" },
        ],
      },
    ],
  },
];

// Helpers ─────────────────────────────────────────────────────────────
function findGroup(groupId)         { return HIERARCHY.find(g => g.id === groupId); }
function findCounterparty(cpId)     { for (const g of HIERARCHY) for (const c of g.counterparties) if (c.id === cpId) return { group: g, counterparty: c }; return null; }
function findFacility(facId)        { for (const g of HIERARCHY) for (const c of g.counterparties) for (const f of c.facilities) if (f.id === facId) return { group: g, counterparty: c, facility: f }; return null; }
function facilitiesForCase(c) {
  // Group-level case: roll up across counterparties in the group
  if (c.level === "group") {
    const g = findGroup(c.groupId);
    if (!g) return [];
    if (c.cascade) {
      return g.counterparties.flatMap(cp => cp.facilities);
    }
    const selectedCps = c.selectedCounterpartyIds || [];
    const perCp = c.perCpFacilityIds || {};
    let out = [];
    for (const cp of g.counterparties) {
      if (!selectedCps.includes(cp.id)) continue;
      const ids = perCp[cp.id]; // undefined = all
      out = out.concat(ids ? cp.facilities.filter(f => ids.includes(f.id)) : cp.facilities);
    }
    return out;
  }
  // Counterparty-level (legacy)
  const found = findCounterparty(c.entityCode);
  if (!found) return [];
  if (c.cascade) return found.counterparty.facilities;
  return found.counterparty.facilities.filter(f => (c.selectedFacilityIds || []).includes(f.id));
}
function rollupExposure(facilities) { return facilities.reduce((s, f) => s + (f.drawn || 0), 0); }

// Cases ───────────────────────────────────────────────────────────────
const CASES = [
  {
    id: "WL-2026-0118", entity: "Northwind Aerospace Ltd.", entityCode: "CP-1042",
    group: "Northwind Holdings", groupId: "GRP-NWH",
    cascade: false, selectedFacilityIds: ["FAC-NW-001", "FAC-NW-002"],
    status: "pending", flag: "amber", reason: "Covenant Concern",
    sinceDate: "2026-01-22", lastUpdate: "2026-04-22",
    exposure: 248_000_000, dpd: 12, pdRating: "BB-", ltv: 68,
    owner: "R. Marlow", ownerInitials: "RM", approver: "S. Chen",
    industry: "Aerospace & Defense", domicile: "Delaware, USA",
    division: "Corporate Banking", zone: "green",
  },
  {
    id: "WL-2025-0398", entity: "Cascadia OpCo", entityCode: "CP-3318",
    group: "Cascadia Retail Co.", groupId: "GRP-CSC",
    cascade: true, selectedFacilityIds: [],
    status: "update-req", flag: "red", reason: "Default Imminent",
    sinceDate: "2025-11-08", lastUpdate: "2026-04-25",
    exposure: 118_300_000, dpd: 47, pdRating: "B", ltv: 91,
    owner: "R. Marlow", ownerInitials: "RM", approver: "S. Chen",
    industry: "Specialty Retail", domicile: "Seattle, WA",
    division: "Commercial Banking", zone: "red",
  },
  {
    id: "WL-2026-0072", entity: "Meridian Upstream Inc.", entityCode: "CP-2210",
    group: "Meridian Energy Group", groupId: "GRP-MER",
    cascade: true, selectedFacilityIds: [],
    status: "approved", flag: "green", reason: "Sector Watch",
    sinceDate: "2026-02-04", lastUpdate: "2026-04-18",
    exposure: 412_000_000, dpd: 0, pdRating: "BB", ltv: 79,
    owner: "T. Okafor", ownerInitials: "TO", approver: "S. Chen",
    industry: "Oil & Gas", domicile: "Houston, TX",
    division: "Investment Banking", zone: "green",
  },
  {
    id: "WL-2025-0211", entity: "Northwind MRO Services", entityCode: "CP-1043",
    group: "Northwind Holdings", groupId: "GRP-NWH",
    cascade: true, selectedFacilityIds: [],
    status: "closure-pending", flag: "green", reason: "Liquidity Stress",
    sinceDate: "2025-07-22", lastUpdate: "2026-04-24",
    exposure: 11_000_000, dpd: 0, pdRating: "BBB-", ltv: 54,
    owner: "R. Marlow", ownerInitials: "RM", approver: "S. Chen",
    industry: "Aerospace & Defense", domicile: "Atlanta, GA",
    division: "Corporate Banking", zone: "green",
    closureRequest: {
      requestedBy: "R. Marlow",
      requestedOn: "2026-04-24",
      justification: "Liquidity restored after the parent guarantee was extended on 2026-03-12. Three consecutive monthly reviews now show stable trend with covenant headroom above 0.8x. RM sign-off received on 2026-04-22 confirming no residual concerns. Recommend exit from watchlist.",
      exitCriteria: { covenant: true, liquidity: true, ratings: true, dpd: true, rmSignoff: true },
      lastReview: "2026-04-15 — Trend: Stable. PD held at BBB-. No covenant breach. RM confirmed normalized relationship.",
    },
  },
  {
    id: "WL-2025-0044", entity: "Sumida Foods KK", entityCode: "CP-7340",
    group: "Sumida Group", groupId: "GRP-SUM",
    cascade: true, selectedFacilityIds: [],
    status: "closed", flag: "green", reason: "Covenant Concern",
    sinceDate: "2025-02-10", lastUpdate: "2026-03-30",
    exposure: 56_900_000, dpd: 0, pdRating: "BBB", ltv: 49,
    owner: "R. Marlow", ownerInitials: "RM", approver: "S. Chen",
    industry: "Food & Bev", domicile: "Tokyo, JP",
    division: "Commercial Banking", zone: "green",
    closureRequest: {
      requestedBy: "R. Marlow",
      requestedOn: "2026-03-26",
      justification: "Refinancing completed 2026-02-28. New senior facility at lower margin replaces all watchlisted exposure. Covenant package re-cut with 25% headroom. Counterparty has returned to standard portfolio monitoring.",
      exitCriteria: { covenant: true, liquidity: true, ratings: true, dpd: true, rmSignoff: true },
      lastReview: "2026-03-15 — Trend: Improving. PD upgraded to BBB. All exit criteria met.",
      decision: "approved",
      decisionBy: "S. Chen",
      decisionOn: "2026-03-30",
      decisionNote: "Confirmed. Exit conditions cleanly met. Routing to monitoring archive.",
    },
  },
  {
    id: "WL-2026-0144", entity: "Halberd Polymers SA", entityCode: "CP-4108",
    group: "Halberd Industrial", groupId: "GRP-HBD",
    cascade: false, selectedFacilityIds: ["FAC-HBD-001"],
    status: "draft", flag: "amber", reason: "Liquidity Stress",
    sinceDate: "—", lastUpdate: "2026-04-26",
    exposure: 87_000_000, dpd: 5, pdRating: "BB-", ltv: 74,
    owner: "R. Marlow", ownerInitials: "RM", approver: "—",
    industry: "Chemicals", domicile: "Lyon, FR",
    division: "Corporate Banking", zone: "green",
  },
  {
    id: "WL-2026-0102", entity: "Polaris Maritime Group", entityCode: "CP-5021",
    group: "Polaris Holdings", groupId: "GRP-POL",
    cascade: true, selectedFacilityIds: [],
    status: "rework", flag: "orange", reason: "Rating Downgrade",
    sinceDate: "2026-03-11", lastUpdate: "2026-04-21",
    exposure: 184_500_000, dpd: 0, pdRating: "B+", ltv: 82,
    owner: "T. Okafor", ownerInitials: "TO", approver: "S. Chen",
    industry: "Shipping", domicile: "Athens, GR",
    division: "Corporate Banking", zone: "green",
  },
  {
    id: "WL-2026-0151", entity: "Atlas Construction PLC", entityCode: "CP-6610",
    group: "Atlas Civil Group", groupId: "GRP-ATL",
    cascade: false, selectedFacilityIds: ["FAC-ATL-001"],
    status: "pending", flag: "amber", reason: "Covenant Concern",
    sinceDate: "2026-04-08", lastUpdate: "2026-04-26",
    exposure: 52_000_000, dpd: 0, pdRating: "BB", ltv: 71,
    owner: "R. Marlow", ownerInitials: "RM", approver: "S. Chen",
    industry: "Construction", domicile: "London, UK",
    division: "Corporate Banking", zone: "red",
  },
  {
    id: "WL-2025-0287", entity: "Sumida Foods KK", entityCode: "CP-7340",
    group: "Sumida Group", groupId: "GRP-SUM",
    cascade: true, selectedFacilityIds: [],
    status: "approved", flag: "green", reason: "Geopolitical Exposure",
    sinceDate: "2025-09-14", lastUpdate: "2026-04-10",
    exposure: 56_900_000, dpd: 0, pdRating: "BBB-", ltv: 58,
    owner: "T. Okafor", ownerInitials: "TO", approver: "S. Chen",
    industry: "Food & Bev", domicile: "Tokyo, JP",
    division: "Commercial Banking", zone: "green",
  },
  {
    id: "WL-2026-0019", entity: "Iberdrola Renew SL", entityCode: "CP-8801",
    group: "Iberdrola Group", groupId: "GRP-IBR",
    cascade: true, selectedFacilityIds: [],
    status: "handover", flag: "orange", reason: "Default Imminent",
    sinceDate: "2026-01-04", lastUpdate: "2026-04-23",
    exposure: 347_000_000, dpd: 22, pdRating: "B+", ltv: 88,
    owner: "Recovery Team", ownerInitials: "RT", approver: "S. Chen",
    industry: "Renewables", domicile: "Madrid, ES",
    division: "Corporate Banking", zone: "red",
  },
];

const REASONS_BASE = ["Covenant Concern","Liquidity Stress","Rating Downgrade","Default Imminent","Audit Going-Concern","Sector Watch","Fraud Investigation","Geopolitical Exposure"];

// ─── Scale-up: synthesize ~1000 cases for non-functional load ──────
// Procedurally generated on top of the curated CASES so the prototype
// reflects production-scale (~1000 watchlist cases, ~1000 users).
(function generateBulkCases() {
  const STATUSES_K = ["draft","pending","rework","update-req","approved","declined","handover","closed","closure-pending","approved","approved","approved"];
  const FLAGS_K = ["green","amber","orange","red"];
  const OWNERS = [
    ["R. Marlow","RM"],["T. Okafor","TO"],["S. Chen","SC"],["A. Patel","AP"],["M. Adeyemi","MA"],
    ["L. Hoffmann","LH"],["K. Tanaka","KT"],["P. Costa","PC"],["N. Volkov","NV"],["E. Johansson","EJ"],
    ["J. Rivera","JR"],["F. Bianchi","FB"],["H. Park","HP"],["Y. Mensah","YM"],["D. Singh","DS"],
  ];
  const cpPool = [];
  for (const g of HIERARCHY) for (const cp of g.counterparties) cpPool.push({ group: g, cp });
  const TARGET = 200 - CASES.length;
  let seed = 42;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  for (let i = 0; i < TARGET; i++) {
    const { group: g, cp } = pick(cpPool);
    const status = pick(STATUSES_K);
    const flag = pick(FLAGS_K);
    const cascade = rand() > 0.5;
    const facs = cascade ? cp.facilities : cp.facilities.slice(0, Math.max(1, Math.floor(rand() * cp.facilities.length) + 1));
    const exposure = facs.reduce((s,f) => s + (f.drawn||0), 0);
    const dpd = flag === "red" ? Math.floor(30 + rand() * 60) : flag === "orange" ? Math.floor(rand() * 30) : Math.floor(rand() * 10);
    const owner = pick(OWNERS);
    const yr = rand() > 0.7 ? 2025 : 2026;
    const num = String(300 + i).padStart(4, "0");
    CASES.push({
      id: `WL-${yr}-${num}`, entity: cp.name, entityCode: cp.id,
      group: g.name, groupId: g.id,
      cascade, selectedFacilityIds: cascade ? [] : facs.map(f => f.id),
      status, flag, reason: pick(REASONS_BASE),
      sinceDate: `${yr}-${String(1 + Math.floor(rand()*12)).padStart(2,"0")}-${String(1 + Math.floor(rand()*28)).padStart(2,"0")}`,
      lastUpdate: "2026-04-25",
      exposure, dpd,
      pdRating: pick(["AAA","AA","A","BBB","BB","BB-","B+","B","B-","CCC"]),
      ltv: Math.floor(40 + rand() * 55),
      owner: owner[0], ownerInitials: owner[1],
      approver: pick(["S. Chen","M. Adeyemi","Risk Committee"]),
      industry: cp.industry, domicile: cp.domicile,
      division: cp.division || "Corporate Banking",
      zone: rand() > 0.85 ? "red" : "green",
    });
  }
})();

// ─── Synthesize ~1000 users for the directory ──────────────────────
const USERS = (function genUsers() {
  const FIRST = ["Aria","Ben","Chen","Diego","Elena","Farouk","Greta","Hiro","Ines","Jamal","Kira","Luca","Mei","Nadia","Omar","Priya","Quentin","Rosa","Sam","Tariq","Uma","Viktor","Wren","Xiu","Yusuf","Zara","Aisha","Bjorn","Camila","Dmitri","Esha","Felix","Gita","Hugo","Iris","Javier","Kenji","Lina","Mateo","Noor","Olek","Pia","Rafael","Sora","Theo","Una","Vera","Will","Xander","Yara"];
  const LAST = ["Marlow","Chen","Okafor","Patel","Adeyemi","Hoffmann","Tanaka","Costa","Volkov","Johansson","Rivera","Bianchi","Park","Mensah","Singh","Schmidt","Lopez","Nguyen","Khan","Yamamoto","Andersen","Müller","Rossi","Silva","Kowalski","Eriksson","Cohen","Petrov","Mendez","Brennan","Sato","Choudhury","Kim","Hassan","DuPont","Kovac","Morales","Olsen","Reyes","Ito","Goldberg","Larsen","Mitra","Novak","Park","Quinn","Rashid","Stein","Takahashi","Vega"];
  const ROLES = ["Case Owner","Senior Case Owner","Approver","Head of Credit Risk","Risk Committee","Relationship Manager","Risk Analyst","Compliance","Data Steward","Read-only Auditor","Recovery Officer","Group Approver"];
  const DIVS = ["Corporate Banking","Commercial Banking","Investment Banking","Recovery","All"];
  const REGIONS = ["EMEA","Americas","APAC","UK","Switzerland"];
  let seed = 7;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  const used = new Set();
  const out = [];
  for (let i = 0; i < 200; i++) {
    const f = pick(FIRST), l = pick(LAST);
    let id = `${f[0]}.${l}`.toLowerCase();
    let n = 1;
    while (used.has(id)) { id = `${f[0]}.${l}${n++}`.toLowerCase(); }
    used.add(id);
    const lastDays = Math.floor(rand() * 60);
    const last = lastDays === 0 ? "Today" : lastDays === 1 ? "Yesterday" : lastDays < 7 ? `${lastDays}d ago` : lastDays < 30 ? `${Math.floor(lastDays/7)}w ago` : `${Math.floor(lastDays/30)}mo ago`;
    out.push({
      id, name: `${f} ${l}`,
      initials: (f[0] + l[0]).toUpperCase(),
      role: pick(ROLES),
      division: pick(DIVS),
      region: pick(REGIONS),
      email: `${id}@bankcorp.com`,
      lastActive: last,
      status: rand() > 0.06 ? "Active" : (rand() > 0.5 ? "On leave" : "Disabled"),
      casesOwned: Math.floor(rand() * 30),
    });
  }
  return out;
})();

const REASONS = REASONS_BASE;
const STATUSES = {
  draft:        { label: "Draft",         cls: "status-draft" },
  pending:      { label: "Pending Approval", cls: "status-pending" },
  rework:       { label: "Rework Required",  cls: "status-rework" },
  "update-req": { label: "Update Required",  cls: "status-update-req" },
  approved:     { label: "Approved",      cls: "status-approved" },
  declined:     { label: "Declined",      cls: "status-declined" },
  handover:     { label: "In Handover",   cls: "status-handover" },
  "closure-pending": { label: "Closure Pending", cls: "status-closure-pending" },
  closed:       { label: "Closed",        cls: "status-closed" },
};
const FLAGS = {
  green:  { label: "Watch",   cls: "flag-green",  ord: 1 },
  amber:  { label: "Caution", cls: "flag-amber",  ord: 2 },
  orange: { label: "High",    cls: "flag-orange", ord: 3 },
  red:    { label: "Severe",  cls: "flag-red",    ord: 4 },
};

const AUDIT_LOG = {
  "WL-2026-0118": [
    { ts: "2026-04-22 14:08", actor: "R. Marlow", action: "Updated mitigation plan", note: "Added engine inventory collateral terms." },
    { ts: "2026-04-18 09:31", actor: "S. Chen",   action: "Reverted to Rework",      note: "Need 13-week cashflow detail." },
    { ts: "2026-04-15 16:44", actor: "R. Marlow", action: "Submitted for approval",  note: "Initial covenant concern write-up." },
    { ts: "2026-01-22 10:02", actor: "R. Marlow", action: "Case opened",             note: "Q4 missed guidance by 18%. Scoped to RCF + Term Loan B." },
  ],
};

function fmtMoney(n) {
  if (n == null) return "—";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n.toLocaleString()}`;
}

// ─── Monthly Review (User Story 3) ─────────────────────────────────
// Active watchlist cases require ONE review per calendar month. Trend
// indicator (Improving/Stable/Deteriorating) + financial commentary +
// risk trend assessment are mandatory. Deadline = last business day
// of the month + 2 business days; past that, the case flags overdue.

const MR_TREND = {
  improving:     { label: "Improving",     cls: "trend-up",   icon: "↑" },
  stable:        { label: "Stable",        cls: "trend-flat", icon: "→" },
  deteriorating: { label: "Deteriorating", cls: "trend-down", icon: "↓" },
};

const MR_STATUS = {
  due:       { label: "Due This Month",  cls: "status-update-req" },
  submitted: { label: "Submitted",       cls: "status-pending" },
  approved:  { label: "Approved",        cls: "status-approved" },
  overdue:   { label: "Overdue",         cls: "status-rework" },
  "n/a":     { label: "Not Required",    cls: "status-closed" },
};

const TODAY = new Date("2026-04-26"); // anchor for the prototype
function ymOf(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }
const CURRENT_MONTH = ymOf(TODAY);

// Procedurally attach a monthly-review record + 6-month history to each case
(function attachMonthlyReviews() {
  let seed = 1337;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const TRENDS = ["improving","stable","stable","stable","deteriorating"];
  const COMMENTARIES = {
    improving:     "Q-on-Q EBITDA up 9%; liquidity headroom restored above covenant. RCF utilization down to 62%. Continue to monitor receivables aging.",
    stable:        "Performance broadly in line with last quarter. No covenant stress; DSCR stable at 1.6x. Maintaining current rating outlook.",
    deteriorating: "Two consecutive quarters of margin compression; sector headwinds persist. Refi window narrowing — engaged Treasury. Recommend tightening monitoring cadence.",
  };
  const RISK_NOTES = {
    improving:     "Risk trend favourable. No change to PD/LGD inputs. Recommend retain on watch for one further cycle.",
    stable:        "Risk profile unchanged. Trigger metrics within tolerance. Continue normal monitoring.",
    deteriorating: "Watchlist flag colour reviewed; recommend escalation to next severity if liquidity ratio drops below 1.1x.",
  };

  for (const c of CASES) {
    // Skip non-active cases (draft/closed) for monthly review enforcement
    const active = !["draft","closed","declined"].includes(c.status);
    if (!active) { c.monthlyReview = { required: false, status: "n/a", history: [] }; continue; }

    // Build six months of history ending last month
    const history = [];
    for (let i = 6; i >= 1; i--) {
      const d = new Date(TODAY); d.setMonth(d.getMonth() - i); d.setDate(15);
      const trend = pick(TRENDS);
      history.push({
        month: ymOf(d),
        submittedOn: `${ymOf(d)}-${String(8 + Math.floor(rand()*15)).padStart(2,"0")}`,
        submittedBy: c.owner,
        approvedBy: rand() > 0.1 ? c.approver : null,
        trend,
        commentary: COMMENTARIES[trend],
        riskAssessment: RISK_NOTES[trend],
        outcome: rand() > 0.05 ? "approved" : "rework",
      });
    }

    // Current month state — distribution: ~55% approved, ~15% submitted, ~20% due, ~10% overdue
    const r = rand();
    let status, current = null;
    if (r < 0.55) {
      const trend = pick(TRENDS);
      status = "approved";
      current = {
        month: CURRENT_MONTH,
        submittedOn: `${CURRENT_MONTH}-${String(5 + Math.floor(rand()*10)).padStart(2,"0")}`,
        submittedBy: c.owner, approvedBy: c.approver,
        trend, commentary: COMMENTARIES[trend], riskAssessment: RISK_NOTES[trend],
        outcome: "approved",
      };
    } else if (r < 0.70) {
      const trend = pick(TRENDS);
      status = "submitted";
      current = {
        month: CURRENT_MONTH,
        submittedOn: `${CURRENT_MONTH}-${String(20 + Math.floor(rand()*5)).padStart(2,"0")}`,
        submittedBy: c.owner, approvedBy: null,
        trend, commentary: COMMENTARIES[trend], riskAssessment: RISK_NOTES[trend],
        outcome: "pending",
      };
    } else if (r < 0.90) {
      status = "due";
    } else {
      status = "overdue";
    }

    c.monthlyReview = {
      required: true,
      status,
      dueDate: "2026-05-04", // EoM Apr + 2 business days
      current,
      history,
    };
  }
})();

function getMonthlyReview(c) { return c.monthlyReview || { required: false, status: "n/a", history: [] }; }
function isMRDueOrOverdue(c)  { return ["due","overdue"].includes(getMonthlyReview(c).status); }

// ─── Escalation Model (User Story 7) ───────────────────────────────
// Cases escalate to Senior Risk Management (CRO) when ANY of:
//   • Material risk change      — flag jumps two severity levels OR PD downgrades sharply
//   • Severity threshold        — flag becomes "red" with DPD ≥ 30
//   • Prolonged without resolution — case on watch > 180 days with deteriorating
//                                    monthly-review trend in any of the last 3 months
//
// Once escalated, the case is visible to the CRO queue and carries an
// `escalation` object with { triggerType, reason, triggeredOn, triggeredBy,
// severity, signals[], directions[] }. The CRO logs a direction
// (Maintain Watch / Tighten Monitoring / Recommend Handover / Recommend Closure
// / Custom) which is appended to `directions[]` and clears the escalation
// flag — the case returns to its normal workflow with the audit trail
// preserving every CRO touchpoint.

const ESCALATION_TRIGGERS = {
  "material-change":   { label: "Material Risk Change",        cls: "tone-severe" },
  "severity-threshold":{ label: "Severity Threshold Breach",   cls: "tone-severe" },
  "prolonged":         { label: "Prolonged Without Resolution",cls: "tone-warn" },
};

const CRO_DIRECTIONS = [
  { id: "maintain",   label: "Maintain on Watch",       tone: "ok",     hint: "Continue current monitoring cadence; no scope change." },
  { id: "tighten",    label: "Tighten Monitoring",      tone: "warn",   hint: "Increase reporting frequency to weekly; require independent review." },
  { id: "rerate",     label: "Mandate Rating Review",   tone: "warn",   hint: "Refer to credit risk for PD/LGD reassessment within 10 business days." },
  { id: "handover",   label: "Recommend Handover",      tone: "severe", hint: "Refer to Recovery; case should move into handover workflow." },
  { id: "closure",    label: "Direct to Closure",       tone: "ok",     hint: "Conditions for exit substantively met; instruct owner to file closure." },
  { id: "custom",     label: "Custom Direction",        tone: "accent", hint: "Free-text direction (full justification required)." },
];

(function attachEscalations() {
  // Curate a small, deliberate set of escalations + auto-detect from synthesized cases.
  const seedEscalations = {
    "WL-2025-0398": {
      triggerType: "severity-threshold",
      triggeredOn: "2026-04-23",
      triggeredBy: "Auto-trigger · Threshold Engine",
      reason: "Flag escalated to Severe and DPD reached 47 across both ABL and Real-Estate Term Loan. Combined exposure of $118M crosses the CRO-level threshold.",
      signals: [
        { label: "Flag", before: "High", after: "Severe", direction: "down" },
        { label: "DPD",  before: "31",   after: "47",     direction: "down" },
        { label: "PD",   before: "B+",   after: "B",      direction: "down" },
        { label: "LTV",  before: "87",   after: "91",     direction: "down" },
      ],
      severity: "high",
      directions: [],
    },
    "WL-2026-0019": {
      triggerType: "material-change",
      triggeredOn: "2026-04-22",
      triggeredBy: "R. Marlow",
      reason: "Two consecutive deteriorating monthly reviews and a ratings downgrade following sponsor liquidity event. Project SPVs now drawing on liquidity reserve.",
      signals: [
        { label: "Trend", before: "Stable",     after: "Deteriorating", direction: "down" },
        { label: "PD",    before: "BB-",         after: "B+",            direction: "down" },
        { label: "DPD",   before: "0",           after: "22",            direction: "down" },
      ],
      severity: "high",
      directions: [],
    },
    "WL-2025-0211": {
      triggerType: "prolonged",
      triggeredOn: "2026-04-20",
      triggeredBy: "Auto-trigger · Tenure Engine",
      reason: "Counterparty has remained on watch for 278 days. Last three monthly reviews flagged as Stable with no exit-criteria breach — exceeds the 180-day governance threshold without resolution.",
      signals: [
        { label: "Tenure", before: "180d", after: "278d", direction: "down" },
        { label: "Trend",  before: "—",    after: "Stable × 3", direction: "flat" },
      ],
      severity: "medium",
      directions: [],
    },
  };

  // Auto-escalate any other red-flag, high-DPD case in the synthesized pool — a few only.
  let added = 0;
  for (const c of CASES) {
    if (c.escalation) continue;
    if (seedEscalations[c.id]) {
      c.escalation = seedEscalations[c.id];
      continue;
    }
    if (added >= 4) continue;
    if (c.flag === "red" && c.dpd >= 30 && !["closed","draft","declined"].includes(c.status)) {
      c.escalation = {
        triggerType: "severity-threshold",
        triggeredOn: "2026-04-24",
        triggeredBy: "Auto-trigger · Threshold Engine",
        reason: `Severity flag at Severe with DPD of ${c.dpd}. Crosses the CRO escalation threshold for ${c.industry.toLowerCase()} portfolio.`,
        signals: [
          { label: "Flag", before: "High",  after: "Severe", direction: "down" },
          { label: "DPD",  before: "≥30",   after: String(c.dpd), direction: "down" },
        ],
        severity: c.exposure > 100_000_000 ? "high" : "medium",
        directions: [],
      };
      added++;
    }
  }
})();

function isEscalated(c) { return !!c.escalation && (!c.escalation.directions || c.escalation.directions.length === 0 || c.escalation.open !== false) && !c.escalation.resolved; }
function escalatedCases(list) { return list.filter(c => isEscalated(c) && !["closed","declined"].includes(c.status)); }

Object.assign(window, {
  HIERARCHY, CASES, USERS, REASONS, STATUSES, FLAGS, AUDIT_LOG,
  MR_TREND, MR_STATUS, CURRENT_MONTH, TODAY,
  ESCALATION_TRIGGERS, CRO_DIRECTIONS,
  getMonthlyReview, isMRDueOrOverdue,
  isEscalated, escalatedCases,
  findGroup, findCounterparty, findFacility, facilitiesForCase, rollupExposure,
  fmtMoney,
});
