from __future__ import annotations

import datetime
import uuid

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enums import ReviewOutcome, ReviewTrend


class MonthlyReview(Base):
    __tablename__ = "monthly_reviews"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    case_id: Mapped[str] = mapped_column(ForeignKey("cases.id"))
    month: Mapped[str] = mapped_column(String(7))
    trend: Mapped[ReviewTrend]
    commentary: Mapped[str] = mapped_column(Text)
    risk_assessment: Mapped[str] = mapped_column(Text)
    submitted_by_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    submitted_on: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    approved_by_id: Mapped[str | None] = mapped_column(
        ForeignKey("users.id"), nullable=True
    )
    outcome: Mapped[ReviewOutcome] = mapped_column(default=ReviewOutcome.pending)

    case: Mapped["Case"] = relationship(back_populates="monthly_reviews")
    submitted_by: Mapped["User"] = relationship(foreign_keys=[submitted_by_id])
    approved_by: Mapped["User | None"] = relationship(foreign_keys=[approved_by_id])
