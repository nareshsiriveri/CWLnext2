from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import func, select

from ..deps import CurrentUser, DbSession
from ..models import User, UserRole
from ..schemas import PaginatedResponse, UserOut

router = APIRouter(tags=["users"])


@router.get("/me", response_model=UserOut)
async def get_me(user: CurrentUser):
    return UserOut.model_validate(user)


@router.get("/users", response_model=PaginatedResponse[UserOut])
async def list_users(
    db: DbSession,
    user: CurrentUser,
    role: UserRole | None = None,
    division: str | None = None,
    region: str | None = None,
    search: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
):
    q = select(User)
    count_q = select(func.count()).select_from(User)

    if role:
        q = q.where(User.role == role)
        count_q = count_q.where(User.role == role)
    if division:
        q = q.where(User.division == division)
        count_q = count_q.where(User.division == division)
    if region:
        q = q.where(User.region == region)
        count_q = count_q.where(User.region == region)
    if search:
        like = f"%{search}%"
        q = q.where(User.name.ilike(like) | User.email.ilike(like))
        count_q = count_q.where(User.name.ilike(like) | User.email.ilike(like))

    total = (await db.execute(count_q)).scalar_one()
    q = q.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    items = [UserOut.model_validate(u) for u in result.scalars().all()]

    return PaginatedResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/users/{user_id}", response_model=UserOut)
async def get_user(db: DbSession, user_id: str, user: CurrentUser):
    result = await db.execute(select(User).where(User.id == user_id))
    target = result.scalar_one_or_none()
    if not target:
        raise HTTPException(404, "User not found")
    return UserOut.model_validate(target)
