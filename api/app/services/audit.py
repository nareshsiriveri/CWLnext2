import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from ..models.audit import AuditEntry


async def log_audit(
    db: AsyncSession,
    *,
    case_id: str,
    actor_id: str,
    action: str,
    note: str = "",
) -> AuditEntry:
    entry = AuditEntry(
        case_id=case_id,
        actor_id=actor_id,
        action=action,
        note=note,
        ts=datetime.datetime.now(datetime.UTC),
    )
    db.add(entry)
    return entry
