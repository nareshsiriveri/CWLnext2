import datetime

from pydantic import BaseModel


class FacilityOut(BaseModel):
    id: str
    counterparty_id: str
    name: str
    type: str
    currency: str
    limit_amt: int
    drawn: int
    collateral: str
    ltv: int
    dpd: int
    maturity: datetime.date

    model_config = {"from_attributes": True}


class CounterpartyOut(BaseModel):
    id: str
    name: str
    industry: str
    domicile: str
    lei: str
    division: str
    group_id: str
    facilities: list[FacilityOut] = []

    model_config = {"from_attributes": True}


class GroupOut(BaseModel):
    id: str
    name: str
    domicile: str
    counterparties: list[CounterpartyOut] = []

    model_config = {"from_attributes": True}
