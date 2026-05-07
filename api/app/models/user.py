from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base
from .enums import UserRole


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    initials: Mapped[str] = mapped_column(String(5))
    role: Mapped[UserRole]
    division: Mapped[str] = mapped_column(String(100))
    region: Mapped[str] = mapped_column(String(50))
    email: Mapped[str] = mapped_column(String(200), unique=True)
    status: Mapped[str] = mapped_column(String(20), default="Active")
