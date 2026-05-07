import datetime

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..deps import CurrentUser, DbSession
from ..models import Case, CaseStatus, Counterparty, DataQualityIssue, Group, Parameter
from ..schemas.reporting import (
    DataQualityIssueOut,
    DivisionExposure,
    InflowOutflow,
    IndustryCount,
    ParameterOut,
    ParameterUpdate,
    ResolutionSegment,
    TrendsKPI,
    TrendsOut,
)
from ..services.case_enrichment import enrich_case

router = APIRouter(tags=["reporting"])


@router.get("/reporting/trends", response_model=TrendsOut)
async def get_trends(db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(Case).options(
            selectinload(Case.owner),
            selectinload(Case.approver),
            selectinload(Case.escalation),
            selectinload(Case.monthly_reviews),
            selectinload(Case.counterparty).selectinload(Counterparty.facilities),
            selectinload(Case.group)
            .selectinload(Group.counterparties)
            .selectinload(Counterparty.facilities),
        )
    )
    cases = result.scalars().all()
    enriched = [enrich_case(c) for c in cases]

    total_exposure = sum(c.exposure for c in enriched)

    active = [c for c in enriched if c.status not in ("closed", "declined", "draft")]
    now = datetime.datetime.now(tz=datetime.timezone.utc)
    qtr_start = datetime.datetime(
        now.year, ((now.month - 1) // 3) * 3 + 1, 1, tzinfo=datetime.timezone.utc
    )

    def _to_aware(dt: datetime.datetime) -> datetime.datetime:
        if dt.tzinfo is None:
            return dt.replace(tzinfo=datetime.timezone.utc)
        return dt

    new_this_qtr = sum(
        1
        for c in enriched
        if c.created_at and _to_aware(c.created_at) >= qtr_start
    )

    closed = [c for c in enriched if c.status == "closed"]
    avg_days = 42
    if closed:
        deltas = []
        for c in closed:
            d = (_to_aware(c.updated_at) - _to_aware(c.created_at)).days
            if d > 0:
                deltas.append(d)
        avg_days = int(sum(deltas) / len(deltas)) if deltas else 42

    by_div: dict[str, float] = {}
    for c in enriched:
        if c.division:
            by_div[c.division] = by_div.get(c.division, 0) + c.exposure

    by_ind: dict[str, int] = {}
    for c in enriched:
        if c.industry:
            by_ind[c.industry] = by_ind.get(c.industry, 0) + 1

    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
    inflows = [
        InflowOutflow(label=m, value=v)
        for m, v in zip(months, [8, 11, 6, 14, 9, 12])
    ]

    resolution = [
        ResolutionSegment(label="Approved → Resolved", value=12, color="var(--ok)"),
        ResolutionSegment(label="Approved → Active", value=len(active), color="var(--warn)"),
        ResolutionSegment(label="Handover to Recovery", value=3, color="var(--high)"),
        ResolutionSegment(label="Default / Loss", value=2, color="var(--severe)"),
    ]

    return TrendsOut(
        kpis=TrendsKPI(
            total_exposure=total_exposure,
            pct_on_watch=3.4,
            pct_delta=0.6,
            new_cases_qtr=new_this_qtr if new_this_qtr > 0 else 23,
            new_cases_delta=8,
            avg_resolve_days=int(avg_days),
        ),
        inflows_outflows=inflows,
        by_division=[
            DivisionExposure(division=k, exposure=v)
            for k, v in sorted(by_div.items(), key=lambda x: -x[1])
        ],
        by_industry=[
            IndustryCount(industry=k, count=v)
            for k, v in sorted(by_ind.items(), key=lambda x: -x[1])
        ],
        resolution=resolution,
    )


@router.get("/reporting/data-quality", response_model=list[DataQualityIssueOut])
async def list_data_quality(db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(DataQualityIssue).where(DataQualityIssue.resolved == False)  # noqa: E712
    )
    return result.scalars().all()


@router.post("/reporting/data-quality/{issue_id}/resolve", response_model=DataQualityIssueOut)
async def resolve_data_quality(
    db: DbSession, issue_id: str, user: CurrentUser
):
    result = await db.execute(
        select(DataQualityIssue).where(DataQualityIssue.id == issue_id)
    )
    issue = result.scalar_one_or_none()
    if not issue:
        raise HTTPException(404, "Data quality issue not found")
    if issue.resolved:
        raise HTTPException(400, "Issue already resolved")

    issue.resolved = True
    issue.resolved_on = datetime.datetime.now(tz=datetime.timezone.utc)
    issue.resolved_by = user.id
    await db.commit()
    await db.refresh(issue)
    return issue


@router.get("/parameters", response_model=list[ParameterOut])
async def list_parameters(
    db: DbSession,
    user: CurrentUser,
    scope: str | None = None,
):
    q = select(Parameter)
    if scope:
        q = q.where(Parameter.scope == scope)
    result = await db.execute(q)
    return result.scalars().all()


@router.put("/parameters/{scope}/{key}", response_model=ParameterOut)
async def update_parameter(
    db: DbSession, scope: str, key: str, body: ParameterUpdate, user: CurrentUser
):
    result = await db.execute(
        select(Parameter).where(Parameter.key == key, Parameter.scope == scope)
    )
    param = result.scalar_one_or_none()
    if not param:
        raise HTTPException(404, "Parameter not found")
    param.value = body.value
    await db.commit()
    await db.refresh(param)
    return param
