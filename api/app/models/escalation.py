from __future__ import annotations

import datetime
import uuid

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..compat import PortableJSON
from ..database import Base
from .enums import EscalationTrigger, Severity


class Escalation(Base):
    __tablename__ = "escalations"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    case_id: Mapped[str] = mapped_column(ForeignKey("cases.id"), unique=True)
    trigger_type: Mapped[EscalationTrigger]
    reason: Mapped[str] = mapped_column(Text)
    triggered_on: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    triggered_by: Mapped[str] = mapped_column(String(200))
    severity: Mapped[Severity]
    signals: Mapped[dict | None] = mapped_column(PortableJSON(), nullable=True)

    resolved: Mapped[bool] = mapped_column(Boolean, default=False)
    resolved_on: Mapped[datetime.datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    resolved_by_id: Mapped[str | None] = mapped_column(
        ForeignKey("users.id"), nullable=True
    )
    resolved_direction: Mapped[str | None] = mapped_column(String(50), nullable=True)

    case: Mapped["Case"] = relationship(back_populates="escalation")
    directions: Mapped[list["CRODirection"]] = relationship(
        back_populates="escalation", lazy="selectin",
        order_by="CRODirection.ts.desc()"
    )


class CRODirection(Base):
    __tablename__ = "cro_directions"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    escalation_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("escalations.id"))
    ts: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    actor_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    direction_id: Mapped[str] = mapped_column(String(20))
    direction_label: Mapped[str] = mapped_column(String(100))
    note: Mapped[str] = mapped_column(Text)

    escalation: Mapped["Escalation"] = relationship(back_populates="directions")
    actor: Mapped["User"] = relationship()
