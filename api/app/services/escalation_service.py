import datetime

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.enums import EscalationTrigger, Severity
from ..models.escalation import CRODirection, Escalation
from .audit import log_audit

DIRECTION_LABELS = {
    "maintain": "Maintain on Watch",
    "tighten": "Tighten Monitoring",
    "rerate": "Mandate Rating Review",
    "handover": "Recommend Handover",
    "closure": "Direct to Closure",
    "custom": "Custom Direction",
}


async def create_escalation(
    db: AsyncSession,
    *,
    case_id: str,
    trigger_type: EscalationTrigger,
    reason: str,
    triggered_by: str,
    severity: Severity,
    signals: list[dict],
) -> Escalation:
    esc = Escalation(
        case_id=case_id,
        trigger_type=trigger_type,
        reason=reason,
        triggered_by=triggered_by,
        severity=severity,
        signals=signals,
        triggered_on=datetime.datetime.now(datetime.UTC),
    )
    db.add(esc)
    await log_audit(
        db,
        case_id=case_id,
        actor_id=triggered_by,
        action=f"Escalated — {trigger_type.value}",
        note=reason[:100],
    )
    await db.flush()
    return esc


async def log_direction(
    db: AsyncSession,
    escalation: Escalation,
    *,
    direction_id: str,
    note: str,
    actor_id: str,
) -> Escalation:
    if escalation.resolved:
        raise HTTPException(400, "Escalation already resolved")

    if direction_id not in DIRECTION_LABELS:
        raise HTTPException(400, f"Invalid direction: {direction_id}")

    if len(note) < 10:
        raise HTTPException(400, "Justification must be at least 10 characters")

    direction = CRODirection(
        escalation_id=escalation.id,
        actor_id=actor_id,
        direction_id=direction_id,
        direction_label=DIRECTION_LABELS[direction_id],
        note=note,
        ts=datetime.datetime.now(datetime.UTC),
    )
    db.add(direction)

    escalation.resolved = True
    escalation.resolved_on = datetime.datetime.now(datetime.UTC)
    escalation.resolved_by_id = actor_id
    escalation.resolved_direction = direction_id

    await log_audit(
        db,
        case_id=escalation.case_id,
        actor_id=actor_id,
        action="CRO direction logged",
        note=f"{DIRECTION_LABELS[direction_id]}: {note[:80]}",
    )

    await db.flush()
    return escalation
