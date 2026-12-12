from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from db import Base


class Assignment(Base):
    """One coach recommendation given at a gate. Used to add the passengers we sent to a coach."""

    __tablename__ = "assignments"
    id: Mapped[int] = mapped_column(primary_key=True)
    train_id: Mapped[str] = mapped_column(String(80), index=True)
    coach: Mapped[int] = mapped_column(Integer)
    passengers: Mapped[int] = mapped_column(Integer, default=1)
    origin: Mapped[str] = mapped_column(String(40))
    destination: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
