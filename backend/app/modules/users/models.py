from datetime import datetime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import String, func, DateTime

from app.shared.base_model import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    cpf: Mapped[str | None] = mapped_column(String(11), unique=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    phone_number: Mapped[str | None] = mapped_column(String(14))
    fullname: Mapped[str] = mapped_column(String(150))
    hashed_password: Mapped[str] = mapped_column()
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())