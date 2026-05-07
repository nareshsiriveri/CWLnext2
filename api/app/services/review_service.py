import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from ..models.enums import ReviewOutcome, ReviewTrend
from ..models.monthly_review import MonthlyReview
from .audit import log_audit


async def submit_review(
    db: AsyncSession,
    *,
    case_id: str,
    trend: ReviewTrend,
    commentary: str,
    risk_assessment: str,
    actor_id: str,
) -> MonthlyReview:
    now = datetime.datetime.now(datetime.UTC)
    month = now.strftime("%Y-%m")

    review = MonthlyReview(
        case_id=case_id,
        month=month,
        trend=trend,
        commentary=commentary,
        risk_assessment=risk_assessment,
        submitted_by_id=actor_id,
        submitted_on=now,
        outcome=ReviewOutcome.pending,
    )
    db.add(review)

    await log_audit(
        db,
        case_id=case_id,
        actor_id=actor_id,
        action="Monthly review submitted",
        note=f"Trend: {trend.value}",
    )
    await db.flush()
    return review


async def approve_review(
    db: AsyncSession,
    review: MonthlyReview,
    *,
    actor_id: str,
    note: str = "",
) -> MonthlyReview:
    review.outcome = ReviewOutcome.approved
    review.approved_by_id = actor_id

    await log_audit(
        db,
        case_id=review.case_id,
        actor_id=actor_id,
        action="Monthly review approved",
        note=note,
    )
    await db.flush()
    return review


async def rework_review(
    db: AsyncSession,
    review: MonthlyReview,
    *,
    actor_id: str,
    note: str = "",
) -> MonthlyReview:
    review.outcome = ReviewOutcome.rework

    await log_audit(
        db,
        case_id=review.case_id,
        actor_id=actor_id,
        action="Monthly review sent back for rework",
        note=note,
    )
    await db.flush()
    return review
