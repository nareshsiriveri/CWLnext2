"""Seed the database with data from the CWLnext prototype (data.jsx)."""

import asyncio
import datetime
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database import async_session_factory, engine, Base
from app.models import (
    AuditEntry,
    Case,
    Counterparty,
    DataQualityIssue,
    Escalation,
    Facility,
    Group,
    Parameter,
    User,
)
from app.models.enums import (
    CaseFlag,
    CaseLevel,
    CaseStatus,
    EscalationTrigger,
    Severity,
    UserRole,
    Zone,
)

# ── Hierarchy ────────────────────────────────────────────────────────

HIERARCHY = [
    {
        "id": "GRP-NWH", "name": "Northwind Holdings", "domicile": "Delaware, USA",
        "counterparties": [
            {
                "id": "CP-1042", "name": "Northwind Aerospace Ltd.",
                "industry": "Aerospace & Defense", "domicile": "Delaware, USA",
                "lei": "529900F2W4M3Q1KZ4P28", "division": "Corporate Banking",
                "facilities": [
                    {"id": "FAC-NW-001", "name": "Senior RCF — $250M", "type": "Revolver", "currency": "USD", "limit": 250_000_000, "drawn": 168_000_000, "collateral": "Aircraft fleet", "ltv": 68, "dpd": 12, "maturity": "2027-09-30"},
                    {"id": "FAC-NW-002", "name": "Term Loan B", "type": "Term Loan", "currency": "USD", "limit": 80_000_000, "drawn": 80_000_000, "collateral": "AR pledge", "ltv": 72, "dpd": 0, "maturity": "2028-06-15"},
                    {"id": "FAC-NW-003", "name": "Trade Finance Line", "type": "Trade Finance", "currency": "USD", "limit": 20_000_000, "drawn": 600_000, "collateral": "Unsecured", "ltv": 0, "dpd": 0, "maturity": "2026-12-31"},
                ],
            },
            {
                "id": "CP-1043", "name": "Northwind MRO Services",
                "industry": "Aerospace & Defense", "domicile": "Atlanta, GA",
                "lei": "529900F2W4M3Q1KZ4P29", "division": "Corporate Banking",
                "facilities": [
                    {"id": "FAC-NW-101", "name": "Working Capital Line", "type": "Revolver", "currency": "USD", "limit": 35_000_000, "drawn": 11_000_000, "collateral": "Inventory", "ltv": 58, "dpd": 0, "maturity": "2027-03-30"},
                ],
            },
        ],
    },
    {
        "id": "GRP-CSC", "name": "Cascadia Retail Co.", "domicile": "Seattle, WA",
        "counterparties": [{"id": "CP-3318", "name": "Cascadia OpCo", "industry": "Specialty Retail", "domicile": "Seattle, WA", "lei": "549300CSC1OPCO000018", "division": "Commercial Banking", "facilities": [
            {"id": "FAC-CSC-001", "name": "ABL Facility — $90M", "type": "ABL", "currency": "USD", "limit": 90_000_000, "drawn": 72_400_000, "collateral": "AR + Inventory", "ltv": 91, "dpd": 47, "maturity": "2026-08-15"},
            {"id": "FAC-CSC-002", "name": "Real Estate Term Loan", "type": "Term Loan", "currency": "USD", "limit": 40_000_000, "drawn": 37_500_000, "collateral": "Stores", "ltv": 88, "dpd": 47, "maturity": "2029-04-01"},
            {"id": "FAC-CSC-003", "name": "Letter of Credit Line", "type": "LC Line", "currency": "USD", "limit": 15_000_000, "drawn": 8_400_000, "collateral": "Cash collateral", "ltv": 0, "dpd": 0, "maturity": "2026-11-30"},
        ]}],
    },
    {
        "id": "GRP-MER", "name": "Meridian Energy Group", "domicile": "Houston, TX",
        "counterparties": [
            {"id": "CP-2210", "name": "Meridian Upstream Inc.", "industry": "Oil & Gas", "domicile": "Houston, TX", "lei": "529900MER1UPS000022", "division": "Investment Banking", "facilities": [
                {"id": "FAC-MER-001", "name": "Reserve-Based Loan", "type": "RBL", "currency": "USD", "limit": 600_000_000, "drawn": 412_000_000, "collateral": "Proven reserves", "ltv": 79, "dpd": 0, "maturity": "2030-12-31"},
                {"id": "FAC-MER-002", "name": "Hedge Margining Facility", "type": "Derivative", "currency": "USD", "limit": 50_000_000, "drawn": 0, "collateral": "Cash", "ltv": 0, "dpd": 0, "maturity": "2027-06-30"},
            ]},
            {"id": "CP-2211", "name": "Meridian Midstream LLC", "industry": "Oil & Gas", "domicile": "Houston, TX", "lei": "529900MER1MID000023", "division": "Investment Banking", "facilities": [
                {"id": "FAC-MER-101", "name": "Pipeline Term Loan", "type": "Term Loan", "currency": "USD", "limit": 220_000_000, "drawn": 198_000_000, "collateral": "Pipeline assets", "ltv": 76, "dpd": 0, "maturity": "2031-03-31"},
            ]},
        ],
    },
    {
        "id": "GRP-HBD", "name": "Halberd Industrial", "domicile": "Lyon, FR",
        "counterparties": [{"id": "CP-4108", "name": "Halberd Polymers SA", "industry": "Chemicals", "domicile": "Lyon, FR", "lei": "5493HBDPOL00000041", "division": "Corporate Banking", "facilities": [
            {"id": "FAC-HBD-001", "name": "Multi-Currency RCF", "type": "Revolver", "currency": "EUR", "limit": 100_000_000, "drawn": 87_000_000, "collateral": "Receivables", "ltv": 74, "dpd": 5, "maturity": "2027-12-31"},
            {"id": "FAC-HBD-002", "name": "Capex Term Loan", "type": "Term Loan", "currency": "EUR", "limit": 60_000_000, "drawn": 47_200_000, "collateral": "Plant & equipment", "ltv": 80, "dpd": 0, "maturity": "2030-06-30"},
        ]}],
    },
    {
        "id": "GRP-POL", "name": "Polaris Holdings", "domicile": "Athens, GR",
        "counterparties": [{"id": "CP-5021", "name": "Polaris Maritime Group", "industry": "Shipping", "domicile": "Athens, GR", "lei": "5493POL1MAR00000050", "division": "Corporate Banking", "facilities": [
            {"id": "FAC-POL-001", "name": "Vessel Mortgage A", "type": "Term Loan", "currency": "USD", "limit": 110_000_000, "drawn": 98_500_000, "collateral": "Vessel mortgage", "ltv": 84, "dpd": 0, "maturity": "2029-08-31"},
            {"id": "FAC-POL-002", "name": "Vessel Mortgage B", "type": "Term Loan", "currency": "USD", "limit": 95_000_000, "drawn": 86_000_000, "collateral": "Vessel mortgage", "ltv": 81, "dpd": 0, "maturity": "2030-02-28"},
        ]}],
    },
    {
        "id": "GRP-ATL", "name": "Atlas Civil Group", "domicile": "London, UK",
        "counterparties": [{"id": "CP-6610", "name": "Atlas Construction PLC", "industry": "Construction", "domicile": "London, UK", "lei": "5493ATL1CON00000066", "division": "Corporate Banking", "facilities": [
            {"id": "FAC-ATL-001", "name": "Project Finance — Heathrow", "type": "Project", "currency": "GBP", "limit": 65_000_000, "drawn": 52_000_000, "collateral": "Project receivables", "ltv": 71, "dpd": 0, "maturity": "2028-09-30"},
            {"id": "FAC-ATL-002", "name": "Bonding Line", "type": "Bond Line", "currency": "GBP", "limit": 45_000_000, "drawn": 36_100_000, "collateral": "Cash + parental", "ltv": 70, "dpd": 0, "maturity": "2026-12-31"},
        ]}],
    },
    {
        "id": "GRP-SUM", "name": "Sumida Group", "domicile": "Tokyo, JP",
        "counterparties": [{"id": "CP-7340", "name": "Sumida Foods KK", "industry": "Food & Bev", "domicile": "Tokyo, JP", "lei": "5493SUM1FOO00000073", "division": "Commercial Banking", "facilities": [
            {"id": "FAC-SUM-001", "name": "Working Capital Facility", "type": "Revolver", "currency": "JPY", "limit": 6_000_000_000, "drawn": 5_300_000_000, "collateral": "Receivables", "ltv": 58, "dpd": 0, "maturity": "2027-03-31"},
            {"id": "FAC-SUM-002", "name": "Capex Term Loan", "type": "Term Loan", "currency": "JPY", "limit": 3_500_000_000, "drawn": 2_900_000_000, "collateral": "Plant", "ltv": 60, "dpd": 0, "maturity": "2029-09-30"},
        ]}],
    },
    {
        "id": "GRP-IBR", "name": "Iberdrola Group", "domicile": "Madrid, ES",
        "counterparties": [{"id": "CP-8801", "name": "Iberdrola Renew SL", "industry": "Renewables", "domicile": "Madrid, ES", "lei": "5493IBR1REN00000088", "division": "Corporate Banking", "facilities": [
            {"id": "FAC-IBR-001", "name": "Wind Farm Project Loan A", "type": "Project", "currency": "EUR", "limit": 180_000_000, "drawn": 168_000_000, "collateral": "Project SPV", "ltv": 88, "dpd": 22, "maturity": "2032-06-30"},
            {"id": "FAC-IBR-002", "name": "Wind Farm Project Loan B", "type": "Project", "currency": "EUR", "limit": 160_000_000, "drawn": 144_000_000, "collateral": "Project SPV", "ltv": 87, "dpd": 22, "maturity": "2032-12-31"},
            {"id": "FAC-IBR-003", "name": "Holdco PIK Notes", "type": "Notes", "currency": "EUR", "limit": 35_000_000, "drawn": 35_000_000, "collateral": "Unsecured", "ltv": 95, "dpd": 0, "maturity": "2030-12-31"},
        ]}],
    },
]

CASES = [
    {"id": "WL-2026-0118", "cp": "CP-1042", "grp": "GRP-NWH", "cascade": False, "facs": ["FAC-NW-001", "FAC-NW-002"], "status": "pending", "flag": "amber", "reason": "Covenant Concern", "since": "2026-01-22", "pd": "BB-", "zone": "green", "owner": "r.marlow", "approver": "s.chen"},
    {"id": "WL-2025-0398", "cp": "CP-3318", "grp": "GRP-CSC", "cascade": True, "facs": [], "status": "update-req", "flag": "red", "reason": "Default Imminent", "since": "2025-11-08", "pd": "B", "zone": "red", "owner": "r.marlow", "approver": "s.chen"},
    {"id": "WL-2026-0072", "cp": "CP-2210", "grp": "GRP-MER", "cascade": True, "facs": [], "status": "approved", "flag": "green", "reason": "Sector Watch", "since": "2026-02-04", "pd": "BB", "zone": "green", "owner": "t.okafor", "approver": "s.chen"},
    {"id": "WL-2025-0211", "cp": "CP-1043", "grp": "GRP-NWH", "cascade": True, "facs": [], "status": "closure-pending", "flag": "green", "reason": "Liquidity Stress", "since": "2025-07-22", "pd": "BBB-", "zone": "green", "owner": "r.marlow", "approver": "s.chen"},
    {"id": "WL-2025-0044", "cp": "CP-7340", "grp": "GRP-SUM", "cascade": True, "facs": [], "status": "closed", "flag": "green", "reason": "Covenant Concern", "since": "2025-02-10", "pd": "BBB", "zone": "green", "owner": "r.marlow", "approver": "s.chen"},
    {"id": "WL-2026-0144", "cp": "CP-4108", "grp": "GRP-HBD", "cascade": False, "facs": ["FAC-HBD-001"], "status": "draft", "flag": "amber", "reason": "Liquidity Stress", "since": None, "pd": "BB-", "zone": "green", "owner": "r.marlow", "approver": None},
    {"id": "WL-2026-0102", "cp": "CP-5021", "grp": "GRP-POL", "cascade": True, "facs": [], "status": "rework", "flag": "orange", "reason": "Rating Downgrade", "since": "2026-03-11", "pd": "B+", "zone": "green", "owner": "t.okafor", "approver": "s.chen"},
    {"id": "WL-2026-0151", "cp": "CP-6610", "grp": "GRP-ATL", "cascade": False, "facs": ["FAC-ATL-001"], "status": "pending", "flag": "amber", "reason": "Covenant Concern", "since": "2026-04-08", "pd": "BB", "zone": "red", "owner": "r.marlow", "approver": "s.chen"},
    {"id": "WL-2025-0287", "cp": "CP-7340", "grp": "GRP-SUM", "cascade": True, "facs": [], "status": "approved", "flag": "green", "reason": "Geopolitical Exposure", "since": "2025-09-14", "pd": "BBB-", "zone": "green", "owner": "t.okafor", "approver": "s.chen"},
    {"id": "WL-2026-0019", "cp": "CP-8801", "grp": "GRP-IBR", "cascade": True, "facs": [], "status": "handover", "flag": "orange", "reason": "Default Imminent", "since": "2026-01-04", "pd": "B+", "zone": "red", "owner": "recovery.team", "approver": "s.chen"},
]

USERS_DATA = [
    {"id": "r.marlow", "name": "R. Marlow", "initials": "RM", "role": UserRole.case_owner, "division": "Corporate Banking", "region": "Americas", "email": "r.marlow@bankcorp.com"},
    {"id": "t.okafor", "name": "T. Okafor", "initials": "TO", "role": UserRole.case_owner, "division": "Investment Banking", "region": "EMEA", "email": "t.okafor@bankcorp.com"},
    {"id": "s.chen", "name": "S. Chen", "initials": "SC", "role": UserRole.approver, "division": "Corporate Banking", "region": "APAC", "email": "s.chen@bankcorp.com"},
    {"id": "m.adeyemi", "name": "M. Adeyemi", "initials": "MA", "role": UserRole.head_credit_risk, "division": "All", "region": "EMEA", "email": "m.adeyemi@bankcorp.com"},
    {"id": "a.patel", "name": "A. Patel", "initials": "AP", "role": UserRole.cro, "division": "All", "region": "EMEA", "email": "a.patel@bankcorp.com"},
    {"id": "l.hoffmann", "name": "L. Hoffmann", "initials": "LH", "role": UserRole.risk_committee, "division": "All", "region": "EMEA", "email": "l.hoffmann@bankcorp.com"},
    {"id": "recovery.team", "name": "Recovery Team", "initials": "RT", "role": UserRole.recovery_officer, "division": "Recovery", "region": "All", "email": "recovery.team@bankcorp.com"},
    {"id": "j.rivera", "name": "J. Rivera", "initials": "JR", "role": UserRole.auditor, "division": "All", "region": "Americas", "email": "j.rivera@bankcorp.com"},
]

ESCALATIONS = [
    {"case_id": "WL-2025-0398", "trigger_type": EscalationTrigger.severity_threshold, "triggered_on": "2026-04-23", "triggered_by": "Auto-trigger · Threshold Engine", "reason": "Flag escalated to Severe and DPD reached 47 across both ABL and Real-Estate Term Loan. Combined exposure of $118M crosses the CRO-level threshold.", "severity": Severity.high, "signals": [{"label": "Flag", "before": "High", "after": "Severe", "direction": "down"}, {"label": "DPD", "before": "31", "after": "47", "direction": "down"}, {"label": "PD", "before": "B+", "after": "B", "direction": "down"}, {"label": "LTV", "before": "87", "after": "91", "direction": "down"}]},
    {"case_id": "WL-2026-0019", "trigger_type": EscalationTrigger.material_change, "triggered_on": "2026-04-22", "triggered_by": "R. Marlow", "reason": "Two consecutive deteriorating monthly reviews and a ratings downgrade following sponsor liquidity event. Project SPVs now drawing on liquidity reserve.", "severity": Severity.high, "signals": [{"label": "Trend", "before": "Stable", "after": "Deteriorating", "direction": "down"}, {"label": "PD", "before": "BB-", "after": "B+", "direction": "down"}, {"label": "DPD", "before": "0", "after": "22", "direction": "down"}]},
    {"case_id": "WL-2025-0211", "trigger_type": EscalationTrigger.prolonged, "triggered_on": "2026-04-20", "triggered_by": "Auto-trigger · Tenure Engine", "reason": "Counterparty has remained on watch for 278 days. Last three monthly reviews flagged as Stable with no exit-criteria breach — exceeds the 180-day governance threshold without resolution.", "severity": Severity.medium, "signals": [{"label": "Tenure", "before": "180d", "after": "278d", "direction": "down"}, {"label": "Trend", "before": "—", "after": "Stable × 3", "direction": "flat"}]},
]

AUDIT_LOG = [
    {"case_id": "WL-2026-0118", "ts": "2026-04-22T14:08:00", "actor_id": "r.marlow", "action": "Updated mitigation plan", "note": "Added engine inventory collateral terms."},
    {"case_id": "WL-2026-0118", "ts": "2026-04-18T09:31:00", "actor_id": "s.chen", "action": "Reverted to Rework", "note": "Need 13-week cashflow detail."},
    {"case_id": "WL-2026-0118", "ts": "2026-04-15T16:44:00", "actor_id": "r.marlow", "action": "Submitted for approval", "note": "Initial covenant concern write-up."},
    {"case_id": "WL-2026-0118", "ts": "2026-01-22T10:02:00", "actor_id": "r.marlow", "action": "Case opened", "note": "Q4 missed guidance by 18%. Scoped to RCF + Term Loan B."},
]

DQ_ISSUES = [
    {"id": "DQ-001", "entity": "Cascadia OpCo", "issue": "Collateral valuation > 90 days old", "severity": "high"},
    {"id": "DQ-002", "entity": "Halberd Polymers SA", "issue": "Missing LEI", "severity": "medium"},
    {"id": "DQ-003", "entity": "Polaris Maritime Group", "issue": "Industry classification mismatch", "severity": "low"},
    {"id": "DQ-004", "entity": "Atlas Construction PLC", "issue": "Approver not assigned", "severity": "high"},
]

PARAMETERS = [
    {"key": "exposure_threshold", "scope": "global", "value": "$50M"},
    {"key": "dpd_trigger", "scope": "global", "value": "14 days"},
    {"key": "review_sla", "scope": "global", "value": "2 business days"},
    {"key": "review_frequency", "scope": "global", "value": "Monthly"},
    {"key": "threshold", "scope": "Corporate Banking", "value": "$25M"},
    {"key": "cycle", "scope": "Corporate Banking", "value": "Monthly"},
    {"key": "approver", "scope": "Corporate Banking", "value": "Head of CR"},
    {"key": "threshold", "scope": "Commercial Banking", "value": "$25M"},
    {"key": "cycle", "scope": "Commercial Banking", "value": "Monthly"},
    {"key": "approver", "scope": "Commercial Banking", "value": "Head of CR"},
    {"key": "threshold", "scope": "Investment Banking", "value": "$25M"},
    {"key": "cycle", "scope": "Investment Banking", "value": "Monthly"},
    {"key": "approver", "scope": "Investment Banking", "value": "Head of CR"},
]


def _parse_date(s):
    if not s:
        return None
    return datetime.date.fromisoformat(s)


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_factory() as db:
        for u in USERS_DATA:
            db.add(User(**u, status="Active"))
        await db.flush()

        for g in HIERARCHY:
            db.add(Group(id=g["id"], name=g["name"], domicile=g["domicile"]))
            await db.flush()
            for cp in g["counterparties"]:
                db.add(Counterparty(id=cp["id"], name=cp["name"], industry=cp["industry"], domicile=cp["domicile"], lei=cp["lei"], division=cp["division"], group_id=g["id"]))
                await db.flush()
                for fac in cp["facilities"]:
                    db.add(Facility(id=fac["id"], counterparty_id=cp["id"], name=fac["name"], type=fac["type"], currency=fac["currency"], limit_amt=fac["limit"], drawn=fac["drawn"], collateral=fac["collateral"], ltv=fac["ltv"], dpd=fac["dpd"], maturity=datetime.date.fromisoformat(fac["maturity"])))
                await db.flush()

        for c in CASES:
            db.add(Case(id=c["id"], level=CaseLevel.counterparty, counterparty_id=c["cp"], group_id=c["grp"], cascade=c["cascade"], selected_facility_ids=c["facs"] or None, status=CaseStatus(c["status"]), flag=CaseFlag(c["flag"]), reason=c["reason"], since_date=_parse_date(c["since"]), pd_rating=c["pd"], zone=Zone(c["zone"]), owner_id=c["owner"], approver_id=c["approver"]))
        await db.flush()

        for e in ESCALATIONS:
            db.add(Escalation(case_id=e["case_id"], trigger_type=e["trigger_type"], reason=e["reason"], triggered_on=datetime.datetime.fromisoformat(e["triggered_on"]), triggered_by=e["triggered_by"], severity=e["severity"], signals=e["signals"]))
        await db.flush()

        for a in AUDIT_LOG:
            db.add(AuditEntry(case_id=a["case_id"], ts=datetime.datetime.fromisoformat(a["ts"]), actor_id=a["actor_id"], action=a["action"], note=a["note"]))
        await db.flush()

        for dq in DQ_ISSUES:
            db.add(DataQualityIssue(**dq))
        await db.flush()

        for p in PARAMETERS:
            db.add(Parameter(**p))
        await db.flush()

        await db.commit()

    print(f"Seeded: {len(USERS_DATA)} users, {len(CASES)} cases, {len(ESCALATIONS)} escalations, {len(DQ_ISSUES)} DQ issues, {len(PARAMETERS)} parameters")


if __name__ == "__main__":
    asyncio.run(seed())
