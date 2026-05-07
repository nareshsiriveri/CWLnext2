from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from ..deps import CurrentUser, DbSession, require_roles
from ..models import Case, CaseStatus, Counterparty, Escalation, Group, User, UserRole
from ..schemas import CaseOut, DirectionSubmit, EscalationOut, ManualEscalate
from ..services import escalation_service
from ..services.case_enrichment import enrich_case

router = APIRouter(tags=["escalations"])

CRO_VIEW_ROLES = {UserRole.cro, UserRole.head_credit_risk, UserRole.risk_committee}


@router.get("/escalations", response_model=list[CaseOut])
async def escalation_queue(
    db: DbSession,
    user: User = Depends(
        require_roles(
            UserRole.cro, UserRole.head_credit_risk, UserRole.risk_committee
        )
    ),
    trigger: str | None = None,
):
    q = (
        select(Case)
        .join(Case.escalation)
        .where(
            Escalation.resolved == False,  # noqa: E712
            Case.status.notin_([CaseStatus.closed, CaseStatus.declined]),
        )
        .options(
            selectinload(Case.owner),
            selectinload(Case.approver),
            selectinload(Case.escalation).selectinload(Escalation.directions),
            selectinload(Case.monthly_reviews),
            selectinload(Case.counterparty).selectinload(Counterparty.facilities),
            selectinload(Case.group)
            .selectinload(Group.counterparties)
            .selectinload(Counterparty.facilities),
        )
    )
    if trigger:
        q = q.where(Escalation.trigger_type == trigger)

    result = await db.execute(q)
    return [enrich_case(c) for c in result.scalars().all()]


@router.get("/escalations/count")
async def escalation_count(
    db: DbSession,
    user: CurrentUser,
):
    q = (
        select(func.count())
        .select_from(Escalation)
        .join(Case, Case.id == Escalation.case_id)
        .where(
            Escalation.resolved == False,  # noqa: E712
            Case.status.notin_([CaseStatus.closed, CaseStatus.declined]),
        )
    )
    result = await db.execute(q)
    return {"open": result.scalar() or 0}


@router.get("/cases/{case_id}/escalation", response_model=EscalationOut)
async def get_escalation(db: DbSession, case_id: str, user: CurrentUser):
    result = await db.execute(
        select(Escalation)
        .where(Escalation.case_id == case_id)
        .options(selectinload(Escalation.directions))
    )
    esc = result.scalar_one_or_none()
    if not esc:
        raise HTTPException(404, "No escalation for this case")
    return EscalationOut.model_validate(esc)


@router.post(
    "/cases/{case_id}/escalation",
    response_model=EscalationOut,
    status_code=201,
)
async def manual_escalate(
    db: DbSession,
    case_id: str,
    body: ManualEscalate,
    user: CurrentUser,
):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")

    existing = await db.execute(
        select(Escalation).where(
            Escalation.case_id == case_id, Escalation.resolved == False  # noqa: E712
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Case already has an open escalation")

    esc = await escalation_service.create_escalation(
        db,
        case_id=case_id,
        trigger_type=body.trigger_type,
        reason=body.reason,
        triggered_by=user.id,
        severity=body.severity,
        signals=body.signals,
    )
    await db.commit()
    await db.refresh(esc, ["directions"])
    return EscalationOut.model_validate(esc)


@router.post(
    "/cases/{case_id}/escalation/direction",
    response_model=EscalationOut,
)
async def log_direction(
    db: DbSession,
    case_id: str,
    body: DirectionSubmit,
    user: User = Depends(require_roles(UserRole.cro)),
):
    result = await db.execute(
        select(Escalation)
        .where(Escalation.case_id == case_id)
        .options(selectinload(Escalation.directions))
    )
    esc = result.scalar_one_or_none()
    if not esc:
        raise HTTPException(404, "No escalation for this case")

    esc = await escalation_service.log_direction(
        db,
        esc,
        direction_id=body.direction_id,
        note=body.note,
        actor_id=user.id,
    )
    await db.commit()
    await db.refresh(esc, ["directions"])
    return EscalationOut.model_validate(esc)
