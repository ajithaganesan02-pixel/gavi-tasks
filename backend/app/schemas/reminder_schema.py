from typing import Literal, Optional

from pydantic import BaseModel, Field

ReminderType = Literal["on_due_date", "1_day_before", "1_hour_before", "custom"]
ReminderStatus = Literal["pending", "sent", "failed", "cancelled"]


class ReminderCreate(BaseModel):
    task_id: str = Field(..., description="ID of associated task")
    user_id: Optional[str] = Field(default="default_user", description="Assigned user")
    due_date: str = Field(..., description="Due date (YYYY-MM-DD)")
    reminder_time: Optional[str] = Field(default="09:00", description="Time of day (HH:MM)")
    reminder_type: Optional[ReminderType] = Field(default="on_due_date")
    custom_scheduled_at: Optional[str] = Field(
        default=None, description="Explicit scheduled datetime ISO"
    )
    timezone: Optional[str] = Field(default="Asia/Kolkata")


class ReminderUpdate(BaseModel):
    reminder_time: Optional[str] = None
    reminder_type: Optional[ReminderType] = None
    scheduled_at: Optional[str] = None
    status: Optional[ReminderStatus] = None
    user_id: Optional[str] = None


class ReminderResponse(BaseModel):
    id: str
    task_id: str
    user_id: str
    scheduled_at: str
    timezone: str
    reminder_type: str
    status: str
    sent_at: Optional[str] = None
    created_at: str
    updated_at: str
