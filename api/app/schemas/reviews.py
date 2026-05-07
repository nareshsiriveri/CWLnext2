import datetime
import uuid

from pydantic import BaseModel, Field

from ..models.enums import ReviewOutcome, ReviewTrend


class ReviewSubmit(BaseModel):
    trend: ReviewTrend
    commentary: str = Field(..., min_length=10)
    risk_assessment: str = Field(..., min_length=10)


class ReviewDecision(BaseModel):
    note: str = ""


class MonthlyReviewOut(BaseModel):
    id: uuid.UUID
    case_id: str
    month: str
    trend: ReviewTrend
    commentary: str
    risk_assessment: str
    submitted_by_id: str
    submitted_on: datetime.datetime
    approved_by_id: str | None
    outcome: ReviewOutcome

    model_config = {"from_attributes": True}
