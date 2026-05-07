from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from ..deps import CurrentUser, DbSession, require_roles
from ..models import Case, CaseFlag, CaseStatus, Counterparty, Group, User, UserRole
from ..schemas import (
    CaseCreate,
    CaseDecision,
    CaseListFilters,
    CaseOut,
    CasePatch,
    ClosureDecision,
    ClosureRequest,
    PaginatedResponse,
    ScopeChangeDecision,
    ScopeChangeRequest,
)
from ..schemas.audit import AuditEntryOut
from ..schemas.hierarchy import FacilityOut
from ..services import case_service, audit
from ..services.case_enrichment import enrich_case

router = APIRouter(tags=["cases"])

CASE_LOAD_OPTS = (
    selectinload(Case.owner),
    selectinload(Case.approver),
    selectinload(Case.escalation),
    selectinload(Case.monthly_reviews),
    selectinload(Case.counterparty).selectinload(Counterparty.facilities),
    selectinload(Case.group)
    .selectinload(Group.counterparties)
    .selectinload(Counterparty.facilities),
)


@router.get("/cases", response_model=PaginatedResponse[CaseOut])
async def list_cases(
    db: DbSession,
    user: CurrentUser,
    status: CaseStatus | None = None,
    flag: CaseFlag | None = None,
    division: str | None = None,
    owner: str | None = None,
    search: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
):
    q = select(Case).options(*CASE_LOAD_OPTS)
    count_q = select(func.count()).select_from(Case)

    if status:
        q = q.where(Case.status == status)
        count_q = count_q.where(Case.status == status)
    if flag:
        q = q.where(Case.flag == flag)
        count_q = count_q.where(Case.flag == flag)
    if division:
        q = q.join(Case.counterparty).where(
            Case.counterparty.has(division=division)
        )
    if owner:
        q = q.where(Case.owner_id == owner)
        count_q = count_q.where(Case.owner_id == owner)
    if search:
        like = f"%{search}%"
        q = q.where(Case.id.ilike(like) | Case.reason.ilike(like))
        count_q = count_q.where(Case.id.ilike(like) | Case.reason.ilike(like))

    total = (await db.execute(count_q)).scalar_one()
    q = q.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    items = [enrich_case(c) for c in result.scalars().all()]

    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/cases/{case_id}", response_model=CaseOut)
async def get_case(db: DbSession, case_id: str, user: CurrentUser):
    result = await db.execute(
        select(Case).where(Case.id == case_id).options(*CASE_LOAD_OPTS)
    )
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")
    return enrich_case(case)


@router.post("/cases", response_model=CaseOut, status_code=201)
async def create_case(
    db: DbSession,
    body: CaseCreate,
    user: CurrentUser,
):
    case = await case_service.create_draft(db, body, user)
    await db.commit()
    result = await db.execute(
        select(Case).where(Case.id == case.id).options(*CASE_LOAD_OPTS)
    )
    case = result.scalar_one()
    return enrich_case(case)


@router.patch("/cases/{case_id}", response_model=CaseOut)
async def update_case(
    db: DbSession, case_id: str, body: CasePatch, user: CurrentUser
):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(case, field, value)

    await audit.log_audit(
        db, case_id=case.id, actor_id=user.id, action="Case updated"
    )
    await db.commit()
    await db.refresh(case, ["owner", "approver", "escalation", "counterparty", "group"])
    return enrich_case(case)


@router.post("/cases/{case_id}/submit", response_model=CaseOut)
async def submit_case(db: DbSession, case_id: str, user: CurrentUser):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")
    if case.owner_id != user.id:
        raise HTTPException(403, "Only the case owner can submit")
    await case_service.submit_for_approval(db, case, user.id)
    await db.commit()
    await db.refresh(case, ["owner", "approver", "escalation", "counterparty", "group"])
    return enrich_case(case)


@router.post("/cases/{case_id}/decide", response_model=CaseOut)
async def decide_case(
    db: DbSession,
    case_id: str,
    body: CaseDecision,
    user: User = Depends(
        require_roles(UserRole.approver, UserRole.head_credit_risk)
    ),
):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")
    await case_service.decide_case(db, case, body.decision, body.note, user.id)
    await db.commit()
    await db.refresh(case, ["owner", "approver", "escalation", "counterparty", "group"])
    return enrich_case(case)


@router.post("/cases/{case_id}/closure", response_model=CaseOut)
async def request_closure(
    db: DbSession, case_id: str, body: ClosureRequest, user: CurrentUser
):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")
    if case.owner_id != user.id:
        raise HTTPException(403, "Only the case owner can request closure")
    await case_service.request_closure(
        db, case, body.justification, body.exit_criteria, user.id
    )
    await db.commit()
    await db.refresh(case, ["owner", "approver", "escalation", "counterparty", "group"])
    return enrich_case(case)


@router.post("/cases/{case_id}/closure/decide", response_model=CaseOut)
async def decide_closure(
    db: DbSession,
    case_id: str,
    body: ClosureDecision,
    user: User = Depends(
        require_roles(UserRole.approver, UserRole.head_credit_risk)
    ),
):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")
    await case_service.decide_closure(db, case, body.approve, body.note, user.id)
    await db.commit()
    await db.refresh(case, ["owner", "approver", "escalation", "counterparty", "group"])
    return enrich_case(case)


@router.get("/cases/{case_id}/audit", response_model=list[AuditEntryOut])
async def get_case_audit(db: DbSession, case_id: str, user: CurrentUser):
    from ..models.audit import AuditEntry

    result = await db.execute(
        select(AuditEntry)
        .where(AuditEntry.case_id == case_id)
        .order_by(AuditEntry.ts.desc())
    )
    return [AuditEntryOut.model_validate(e) for e in result.scalars().all()]


@router.get("/cases/{case_id}/facilities", response_model=list[FacilityOut])
async def get_case_facilities(db: DbSession, case_id: str, user: CurrentUser):
    from ..models.facility import Facility

    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")

    if case.counterparty_id:
        q = select(Facility).where(Facility.counterparty_id == case.counterparty_id)
        if not case.cascade and case.selected_facility_ids:
            q = q.where(Facility.id.in_(case.selected_facility_ids))
    else:
        raise HTTPException(501, "Group-level facility resolution not yet implemented")

    result = await db.execute(q)
    return [FacilityOut.model_validate(f) for f in result.scalars().all()]
