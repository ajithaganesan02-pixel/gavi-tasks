import uuid
from datetime import datetime

from app.db.session import Base
from sqlalchemy import Column, String, Text


class Task(Base):
    __tablename__ = "tasks"

    id = Column(
        String(64), primary_key=True, index=True, default=lambda: f"task-{uuid.uuid4().hex[:8]}"
    )
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    priority = Column(String(32), default="medium", index=True)  # low | medium | high | urgent
    status = Column(String(32), default="pending", index=True)  # pending | in_progress | completed
    category = Column(String(64), default="Work", index=True)
    due_date = Column(String(32), nullable=True, index=True)  # YYYY-MM-DD
    user_id = Column(String(64), default="default_user", index=True)
    created = Column(String(64), default=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"))
    updated_at = Column(
        String(64),
        default=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"),
        onupdate=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"),
    )
