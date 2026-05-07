from __future__ import annotations

import datetime

from sqlalchemy import BigInteger, Date, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class Facility(Base):
    __tablename__ = "facilities"

    id: Mapped[str] = mapped_column(String(20), primary_key=True)
    counterparty_id: Mapped[str] = mapped_column(ForeignKey("counterparties.id"))
    name: Mapped[str] = mapped_column(String(200))
    type: Mapped[str] = mapped_column(String(50))
    currency: Mapped[str] = mapped_column(String(3))
    limit_amt: Mapped[int] = mapped_column(BigInteger)
    drawn: Mapped[int] = mapped_column(BigInteger)
    collateral: Mapped[str] = mapped_column(String(200))
    ltv: Mapped[int] = mapped_column(Integer)
    dpd: Mapped[int] = mapped_column(Integer)
    maturity: Mapped[datetime.date] = mapped_column(Date)

    counterparty: Mapped["Counterparty"] = relationship(back_populates="facilities")
