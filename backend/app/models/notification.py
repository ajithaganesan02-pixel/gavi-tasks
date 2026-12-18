from datetime import datetime

from app.db.session import Base
from sqlalchemy import Column, Integer, String, Text, UniqueConstraint


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(32), nullable=False)
    task_id = Column(String(64), nullable=True)
    is_read = Column(Integer, default=0)
    created_at = Column(String(64), default=lambda: datetime.now().isoformat())


class PushSubscription(Base):
    __tablename__ = "push_subscriptions"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), nullable=False, index=True)
    endpoint = Column(Text, unique=True, nullable=False)
    p256dh = Column(Text, nullable=False)
    auth = Column(Text, nullable=False)
    created_at = Column(String(64), default=lambda: datetime.now().isoformat())
    updated_at = Column(String(64), default=lambda: datetime.now().isoformat())


class NotificationPreference(Base):
    __tablename__ = "notification_preferences"

    user_id = Column(String(64), primary_key=True, index=True)
    push_enabled = Column(Integer, default=1)
    task_reminders = Column(Integer, default=1)
    upcoming_tasks = Column(Integer, default=1)
    overdue_alerts = Column(Integer, default=1)
    task_completed = Column(Integer, default=1)
    new_tasks = Column(Integer, default=1)
    daily_summary = Column(Integer, default=1)
    timing = Column(String(32), default="15min")
    sound = Column(Integer, default=1)
    updated_at = Column(String(64), default=lambda: datetime.now().isoformat())


class NotificationDeliveryHistory(Base):
    __tablename__ = "notification_delivery_history"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), nullable=False, index=True)
    notification_id = Column(String(64), nullable=True)
    event_key = Column(String(128), nullable=False)
    channel = Column(String(32), nullable=False)
    status = Column(String(32), nullable=False)
    sent_at = Column(String(64), default=lambda: datetime.now().isoformat())

    __table_args__ = (
        UniqueConstraint("user_id", "event_key", "channel", name="uq_user_event_channel"),
    )
