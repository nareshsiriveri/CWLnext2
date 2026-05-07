import datetime
import uuid

from pydantic import BaseModel, Field

from ..models.enums import CaseFlag, CaseLevel, CaseStatus, Zone
from .reviews import MonthlyReviewOut


class CaseCreate(BaseModel):
    level: CaseLevel
    group_id: str
    counterparty_id: str | None = None
    cascade: bool = True
    selected_counterparty_ids: list[str] = []
    per_cp_facility_ids: dict[str, list[str]] = {}
    selected_facility_ids: list[str] = []
    since_date: datetime.date
    flag: CaseFlag = CaseFlag.amber
    reason: str
    background: str = Field(..., min_length=1)


class CasePatch(BaseModel):
    flag: CaseFlag | None = None
    reason: str | None = None
    pd_rating: str | None = None
    zone: Zone | None = None
    approver_id: str | None = None
    cascade: bool | None = None
    selected_facility_ids: list[str] | None = None


class CaseDecision(BaseModel):
    decision: str = Field(..., pattern=r"^(approved|rework|declined)$")
    note: str = ""


class ClosureRequest(BaseModel):
    justification: str = Field(..., min_length=10)
    exit_criteria: dict


class ClosureDecision(BaseModel):
    approve: bool
    note: str = ""


class ScopeChangeRequest(BaseModel):
    additions: list[str] = []
    exclusions: list[str] = []
    rationale: str = Field(..., min_length=10)


class ScopeChangeDecision(BaseModel):
    decision: str = Field(..., pattern=r"^(approved|declined)$")
    note: str = ""


class OwnerSummary(BaseModel):
    id: str
    name: str
    initials: str

    model_config = {"from_attributes": True}


class EscalationSummary(BaseModel):
    id: uuid.UUID
    trigger_type: str
    severity: str
    resolved: bool

    model_config = {"from_attributes": True}


class CaseOut(BaseModel):
    id: str
    level: CaseLevel
    counterparty_id: str | None
    group_id: str | None
    cascade: bool
    selected_facility_ids: list[str] | None
    selected_counterparty_ids: list[str] | None
    per_cp_facility_ids: dict | None
    status: CaseStatus
    flag: CaseFlag
    reason: str
    since_date: datetime.date | None
    pd_rating: str
    zone: Zone
    owner_id: str
    approver_id: str | None
    owner: OwnerSummary | None = None
    approver: OwnerSummary | None = None
    escalation: EscalationSummary | None = None
    monthly_reviews: list[MonthlyReviewOut] = []
    closure_justification: str | None = None
    closure_exit_criteria: dict | None = None
    closure_requested_on: datetime.datetime | None = None
    closure_decision: str | None = None
    created_at: datetime.datetime
    updated_at: datetime.datetime

    entity: str = ""
    entity_code: str = ""
    group_name: str = ""
    exposure: int = 0
    dpd: int = 0
    ltv: int = 0
    industry: str = ""
    domicile: str = ""
    division: str = ""

    model_config = {"from_attributes": True}


class CaseListFilters(BaseModel):
    status: CaseStatus | None = None
    flag: CaseFlag | None = None
    division: str | None = None
    owner: str | None = None
    search: str | None = None
    page: int = 1
    page_size: int = 25
