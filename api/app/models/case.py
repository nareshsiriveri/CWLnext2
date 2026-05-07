from __future__ import annotations

import datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..compat import PortableJSON, PortableStringArray
from ..database import Base
from .enums import CaseFlag, CaseLevel, CaseStatus, Zone


class Case(Base):
    __tablename__ = "cases"

    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    level: Mapped[CaseLevel]
    counterparty_id: Mapped[str | None] = mapped_column(
        ForeignKey("counterparties.id"), nullable=True
    )
    group_id: Mapped[str | None] = mapped_column(
        ForeignKey("groups.id"), nullable=True
    )
    cascade: Mapped[bool] = mapped_column(Boolean, default=True)
    selected_facility_ids: Mapped[list[str] | None] = mapped_column(
        PortableStringArray(), nullable=True
    )
    selected_counterparty_ids: Mapped[list[str] | None] = mapped_column(
        PortableStringArray(), nullable=True
    )
    per_cp_facility_ids: Mapped[dict | None] = mapped_column(PortableJSON(), nullable=True)

    status: Mapped[CaseStatus]
    flag: Mapped[CaseFlag]
    reason: Mapped[str] = mapped_column(String(200))
    since_date: Mapped[datetime.date | None] = mapped_column(Date, nullable=True)
    pd_rating: Mapped[str] = mapped_column(String(10))
    zone: Mapped[Zone]

    owner_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    approver_id: Mapped[str | None] = mapped_column(
        ForeignKey("users.id"), nullable=True
    )

    closure_justification: Mapped[str | None] = mapped_column(Text, nullable=True)
    closure_exit_criteria: Mapped[dict | None] = mapped_column(PortableJSON(), nullable=True)
    closure_requested_on: Mapped[datetime.datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    closure_decision: Mapped[str | None] = mapped_column(String(20), nullable=True)
    closure_decided_by: Mapped[str | None] = mapped_column(String(50), nullable=True)
    closure_decided_on: Mapped[datetime.datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    closure_decision_note: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    owner: Mapped["User"] = relationship(foreign_keys=[owner_id])
    approver: Mapped["User | None"] = relationship(foreign_keys=[approver_id])
    counterparty: Mapped["Counterparty | None"] = relationship()
    group: Mapped["Group | None"] = relationship()
    monthly_reviews: Mapped[list["MonthlyReview"]] = relationship(
        back_populates="case", lazy="selectin"
    )
    escalation: Mapped["Escalation | None"] = relationship(
        back_populates="case", uselist=False, lazy="selectin"
    )
    audit_log: Mapped[list["AuditEntry"]] = relationship(
        back_populates="case", lazy="selectin", order_by="AuditEntry.ts.desc()"
    )
