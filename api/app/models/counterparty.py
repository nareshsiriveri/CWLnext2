from __future__ import annotations

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class Counterparty(Base):
    __tablename__ = "counterparties"

    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    industry: Mapped[str] = mapped_column(String(100))
    domicile: Mapped[str] = mapped_column(String(200))
    lei: Mapped[str] = mapped_column(String(20))
    division: Mapped[str] = mapped_column(String(100))
    group_id: Mapped[str] = mapped_column(ForeignKey("groups.id"))

    group: Mapped["Group"] = relationship(back_populates="counterparties")
    facilities: Mapped[list["Facility"]] = relationship(
        back_populates="counterparty", lazy="selectin"
    )
