from fastapi import APIRouter
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from ..deps import CurrentUser, DbSession
from ..models import Counterparty, Group
from ..schemas import GroupOut

router = APIRouter(tags=["reference"])

REASONS = [
    "Covenant Concern",
    "Liquidity Stress",
    "Rating Downgrade",
    "Default Imminent",
    "Audit Going-Concern",
    "Sector Watch",
    "Fraud Investigation",
    "Geopolitical Exposure",
]

STATUSES = {
    "draft": "Draft",
    "pending": "Pending Approval",
    "rework": "Rework Required",
    "update-req": "Update Required",
    "approved": "Approved",
    "declined": "Declined",
    "handover": "In Handover",
    "closure-pending": "Closure Pending",
    "closed": "Closed",
}


@router.get("/reference/reasons")
async def get_reasons():
    return REASONS


@router.get("/reference/statuses")
async def get_statuses():
    return STATUSES


@router.get("/reference/hierarchy", response_model=list[GroupOut])
async def get_hierarchy(db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(Group).options(
            selectinload(Group.counterparties).selectinload(
                Counterparty.facilities
            )
        )
    )
    return [GroupOut.model_validate(g) for g in result.scalars().all()]
