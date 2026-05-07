from typing import Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class PaginatedParams(BaseModel):
    page: int = 1
    page_size: int = 25


class PaginatedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: dict | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail
