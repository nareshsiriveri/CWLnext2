from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..deps import CurrentUser, DbSession, require_roles
from ..models import Case, CaseStatus, Counterparty, Group, MonthlyReview, User, UserRole
from ..schemas import CaseOut, MonthlyReviewOut, ReviewDecision, ReviewSubmit
from ..services import review_service
from ..services.case_enrichment import enrich_case

router = APIRouter(tags=["monthly-reviews"])

ACTIVE_STATUSES = {
    CaseStatus.pending,
    CaseStatus.approved,
    CaseStatus.rework,
    CaseStatus.update_req,
    CaseStatus.closure_pending,
    CaseStatus.handover,
}


@router.get("/reviews/queue", response_model=list[CaseOut])
async def review_queue(db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(Case)
        .where(Case.status.in_(ACTIVE_STATUSES))
        .options(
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
    return [enrich_case(c) for c in result.scalars().all()]


@router.post(
    "/cases/{case_id}/reviews",
    response_model=MonthlyReviewOut,
    status_code=201,
)
async def submit_review(
    db: DbSession,
    case_id: str,
    body: ReviewSubmit,
    user: CurrentUser,
):
    result = await db.execute(select(Case).where(Case.id == case_id))
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(404, "Case not found")
    if case.owner_id != user.id:
        raise HTTPException(403, "Only the case owner can submit reviews")

    review = await review_service.submit_review(
        db,
        case_id=case_id,
        trend=body.trend,
        commentary=body.commentary,
        risk_assessment=body.risk_assessment,
        actor_id=user.id,
    )
    await db.commit()
    await db.refresh(review)
    return MonthlyReviewOut.model_validate(review)


@router.post("/reviews/{review_id}/approve", response_model=MonthlyReviewOut)
async def approve_review(
    db: DbSession,
    review_id: str,
    body: ReviewDecision,
    user: User = Depends(
        require_roles(UserRole.approver, UserRole.head_credit_risk)
    ),
):
    result = await db.execute(
        select(MonthlyReview).where(MonthlyReview.id == review_id)
    )
    review = result.scalar_one_or_none()
    if not review:
        raise HTTPException(404, "Review not found")

    review = await review_service.approve_review(
        db, review, actor_id=user.id, note=body.note
    )
    await db.commit()
    await db.refresh(review)
    return MonthlyReviewOut.model_validate(review)


@router.post("/reviews/{review_id}/rework", response_model=MonthlyReviewOut)
async def rework_review(
    db: DbSession,
    review_id: str,
    body: ReviewDecision,
    user: User = Depends(
        require_roles(UserRole.approver, UserRole.head_credit_risk)
    ),
):
    result = await db.execute(
        select(MonthlyReview).where(MonthlyReview.id == review_id)
    )
    review = result.scalar_one_or_none()
    if not review:
        raise HTTPException(404, "Review not found")

    review = await review_service.rework_review(
        db, review, actor_id=user.id, note=body.note
    )
    await db.commit()
    await db.refresh(review)
    return MonthlyReviewOut.model_validate(review)
