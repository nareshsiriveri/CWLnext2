from __future__ import annotations

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class Group(Base):
    __tablename__ = "groups"

    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    domicile: Mapped[str] = mapped_column(String(200))

    counterparties: Mapped[list["Counterparty"]] = relationship(
        back_populates="group", lazy="selectin"
    )
