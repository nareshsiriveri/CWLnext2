from pydantic import BaseModel

from ..models.enums import UserRole


class UserOut(BaseModel):
    id: str
    name: str
    initials: str
    role: UserRole
    division: str
    region: str
    email: str
    status: str

    model_config = {"from_attributes": True}


class UserListFilters(BaseModel):
    role: UserRole | None = None
    division: str | None = None
    region: str | None = None
    search: str | None = None
    page: int = 1
    page_size: int = 25
