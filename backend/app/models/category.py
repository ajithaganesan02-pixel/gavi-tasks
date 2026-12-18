import uuid
from datetime import datetime

from app.db.session import Base
from sqlalchemy import Column, String, Text


class Category(Base):
    __tablename__ = "categories"

    id = Column(
        String(64), primary_key=True, index=True, default=lambda: f"cat-{uuid.uuid4().hex[:8]}"
    )
    name = Column(String(64), unique=True, nullable=False, index=True)
    icon = Column(String(32), default="💼")
    color = Column(String(32), default="#3b82f6")
    description = Column(Text, nullable=True)
    created_at = Column(String(64), default=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"))
