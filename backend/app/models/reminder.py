from datetime import datetime

from app.db.session import Base
from sqlalchemy import Column, Index, String, UniqueConstraint


class TaskReminder(Base):
    __tablename__ = "task_reminders"

    id = Column(String(64), primary_key=True, index=True)
    task_id = Column(String(64), nullable=False, index=True)
    user_id = Column(String(64), nullable=False, index=True)
    scheduled_at = Column(String(64), nullable=False, index=True)
    timezone = Column(String(64), default="Asia/Kolkata")
    reminder_type = Column(String(64), default="on_due_date")
    status = Column(String(32), default="pending", index=True)
    sent_at = Column(String(64), nullable=True)
    created_at = Column(String(64), default=lambda: datetime.now().isoformat())
    updated_at = Column(String(64), default=lambda: datetime.now().isoformat())

    __table_args__ = (
        UniqueConstraint("task_id", "reminder_type", "scheduled_at", name="uq_task_reminder_sched"),
        Index("idx_reminders_status_sched", "status", "scheduled_at"),
    )
