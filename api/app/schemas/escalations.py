import datetime
import uuid

from pydantic import BaseModel, Field

from ..models.enums import EscalationTrigger, Severity


class DirectionSubmit(BaseModel):
    direction_id: str = Field(
        ..., pattern=r"^(maintain|tighten|rerate|handover|closure|custom)$"
    )
    note: str = Field(..., min_length=10)


class ManualEscalate(BaseModel):
    trigger_type: EscalationTrigger
    reason: str = Field(..., min_length=10)
    severity: Severity
    signals: list[dict] = []


class CRODirectionOut(BaseModel):
    id: uuid.UUID
    escalation_id: uuid.UUID
    ts: datetime.datetime
    actor_id: str
    direction_id: str
    direction_label: str
    note: str

    model_config = {"from_attributes": True}


class EscalationOut(BaseModel):
    id: uuid.UUID
    case_id: str
    trigger_type: EscalationTrigger
    reason: str
    triggered_on: datetime.datetime
    triggered_by: str
    severity: Severity
    signals: dict | list | None
    resolved: bool
    resolved_on: datetime.datetime | None
    resolved_by_id: str | None
    resolved_direction: str | None
    directions: list[CRODirectionOut] = []

    model_config = {"from_attributes": True}
