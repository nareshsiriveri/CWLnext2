import datetime
import uuid

from pydantic import BaseModel


class AuditEntryOut(BaseModel):
    id: uuid.UUID
    case_id: str
    ts: datetime.datetime
    actor_id: str
    action: str
    note: str

    model_config = {"from_attributes": True}
