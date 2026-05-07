import datetime

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.case import Case
from ..models.enums import CaseFlag, CaseLevel, CaseStatus, Zone
from ..models.user import User
from ..schemas.cases import CaseCreate
from .audit import log_audit

VALID_TRANSITIONS: dict[CaseStatus, list[CaseStatus]] = {
    CaseStatus.draft: [CaseStatus.pending],
    CaseStatus.pending: [CaseStatus.approved, CaseStatus.rework, CaseStatus.declined],
    CaseStatus.rework: [CaseStatus.pending],
    CaseStatus.approved: [
        CaseStatus.update_req,
        CaseStatus.closure_pending,
        CaseStatus.handover,
    ],
    CaseStatus.update_req: [CaseStatus.pending],
    CaseStatus.closure_pending: [CaseStatus.closed, CaseStatus.approved],
    CaseStatus.declined: [],
    CaseStatus.closed: [],
    CaseStatus.handover: [],
}


def validate_transition(current: CaseStatus, target: CaseStatus) -> None:
    allowed = VALID_TRANSITIONS.get(current, [])
    if target not in allowed:
        raise HTTPException(
            400,
            f"Cannot transition from {current.value} to {target.value}",
        )


async def submit_for_approval(
    db: AsyncSession, case: Case, actor_id: str
) -> Case:
    validate_transition(case.status, CaseStatus.pending)
    case.status = CaseStatus.pending
    if case.since_date is None:
        case.since_date = datetime.date.today()
    await log_audit(
        db, case_id=case.id, actor_id=actor_id, action="Submitted for approval"
    )
    await db.flush()
    return case


async def decide_case(
    db: AsyncSession, case: Case, decision: str, note: str, actor_id: str
) -> Case:
    target = CaseStatus(decision)
    validate_transition(case.status, target)
    case.status = target
    await log_audit(
        db,
        case_id=case.id,
        actor_id=actor_id,
        action=f"Decision: {decision}",
        note=note,
    )
    await db.flush()
    return case


async def request_closure(
    db: AsyncSession,
    case: Case,
    justification: str,
    exit_criteria: dict,
    actor_id: str,
) -> Case:
    validate_transition(case.status, CaseStatus.closure_pending)
    case.status = CaseStatus.closure_pending
    case.closure_justification = justification
    case.closure_exit_criteria = exit_criteria
    case.closure_requested_on = datetime.datetime.now(datetime.UTC)
    await log_audit(
        db,
        case_id=case.id,
        actor_id=actor_id,
        action="Closure requested",
        note=justification[:100],
    )
    await db.flush()
    return case


async def decide_closure(
    db: AsyncSession, case: Case, approve: bool, note: str, actor_id: str
) -> Case:
    target = CaseStatus.closed if approve else CaseStatus.approved
    validate_transition(case.status, target)
    case.status = target
    case.closure_decision = "approved" if approve else "declined"
    case.closure_decided_by = actor_id
    case.closure_decided_on = datetime.datetime.now(datetime.UTC)
    case.closure_decision_note = note
    action = "Closure approved" if approve else "Closure declined"
    await log_audit(
        db, case_id=case.id, actor_id=actor_id, action=action, note=note
    )
    await db.flush()
    return case


async def _next_case_id(db: AsyncSession) -> str:
    year = datetime.date.today().year
    prefix = f"WL-{year}-"
    result = await db.execute(
        select(func.count()).select_from(Case).where(Case.id.like(f"{prefix}%"))
    )
    count = result.scalar_one()
    return f"{prefix}{str(count + 1).zfill(4)}"


async def create_draft(
    db: AsyncSession, body: CaseCreate, user: User
) -> Case:
    case_id = await _next_case_id(db)
    scope_label = "cascade" if body.cascade else "specific"

    case = Case(
        id=case_id,
        level=body.level,
        group_id=body.group_id,
        counterparty_id=body.counterparty_id,
        cascade=body.cascade,
        selected_facility_ids=body.selected_facility_ids or None,
        selected_counterparty_ids=body.selected_counterparty_ids or None,
        per_cp_facility_ids=body.per_cp_facility_ids or None,
        status=CaseStatus.draft,
        flag=body.flag,
        reason=body.reason,
        since_date=body.since_date,
        pd_rating="NR",
        zone=Zone.green,
        owner_id=user.id,
    )
    db.add(case)
    await db.flush()
    await log_audit(
        db,
        case_id=case.id,
        actor_id=user.id,
        action="Case created",
        note=f"Draft created via New Case wizard ({body.level.value} · {scope_label})",
    )
    return case
