"""
GaviTasks Enterprise Notification Pydantic Validation Schemas
"""

from typing import Literal, Optional

from pydantic import BaseModel, Field

NotificationType = Literal[
    "task_reminder",
    "upcoming_task",
    "overdue_task",
    "task_completed",
    "new_task",
    "daily_summary",
    "system",
]


class NotificationCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    message: str = Field(..., min_length=1, max_length=500)
    type: NotificationType = "system"
    task_id: Optional[str] = None
    user_id: Optional[str] = "default_user"


class NotificationResponse(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    type: str
    task_id: Optional[str] = None
    is_read: bool
    created_at: str


class PushKeys(BaseModel):
    p256dh: str
    auth: str


class PushSubscriptionCreate(BaseModel):
    endpoint: str
    keys: PushKeys
    user_id: Optional[str] = "default_user"


class NotificationPreferencesResponse(BaseModel):
    user_id: str
    push_enabled: bool
    task_reminders: bool
    upcoming_tasks: bool
    overdue_alerts: bool
    task_completed: bool
    new_tasks: bool
    daily_summary: bool
    timing: str
    sound: bool
    updated_at: str


class NotificationPreferencesUpdate(BaseModel):
    push_enabled: Optional[bool] = None
    task_reminders: Optional[bool] = None
    upcoming_tasks: Optional[bool] = None
    overdue_alerts: Optional[bool] = None
    task_completed: Optional[bool] = None
    new_tasks: Optional[bool] = None
    daily_summary: Optional[bool] = None
    timing: Optional[str] = None
    sound: Optional[bool] = None


class UnreadCountResponse(BaseModel):
    unread_count: int
