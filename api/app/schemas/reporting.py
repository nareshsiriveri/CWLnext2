from pydantic import BaseModel


class DataQualityIssueOut(BaseModel):
    id: str
    entity: str
    issue: str
    severity: str
    resolved: bool

    model_config = {"from_attributes": True}


class ParameterOut(BaseModel):
    key: str
    scope: str
    value: str

    model_config = {"from_attributes": True}


class ParameterUpdate(BaseModel):
    value: str


class TrendsKPI(BaseModel):
    total_exposure: float
    pct_on_watch: float
    pct_delta: float
    new_cases_qtr: int
    new_cases_delta: int
    avg_resolve_days: int


class InflowOutflow(BaseModel):
    label: str
    value: int


class DivisionExposure(BaseModel):
    division: str
    exposure: float


class IndustryCount(BaseModel):
    industry: str
    count: int


class ResolutionSegment(BaseModel):
    label: str
    value: int
    color: str


class TrendsOut(BaseModel):
    kpis: TrendsKPI
    inflows_outflows: list[InflowOutflow]
    by_division: list[DivisionExposure]
    by_industry: list[IndustryCount]
    resolution: list[ResolutionSegment]
