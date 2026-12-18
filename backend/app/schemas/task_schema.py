from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

PriorityType = Literal["urgent", "high", "medium", "low"]
StatusType = Literal["pending", "in_progress", "completed"]


class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(default="")
    priority: PriorityType = Field(default="medium")
    status: StatusType = Field(default="pending")
    category: str = Field(default="Work")
    dueDate: Optional[str] = Field(default="", alias="due_date")
    assignedTo: Optional[str] = Field(default="default_user", alias="user_id")
    enableReminder: Optional[bool] = Field(default=True)
    reminderTime: Optional[str] = Field(default="09:00")
    reminderType: Optional[str] = Field(default="on_due_date")

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[PriorityType] = None
    status: Optional[StatusType] = None
    category: Optional[str] = None
    dueDate: Optional[str] = Field(default=None, alias="due_date")
    assignedTo: Optional[str] = Field(default=None, alias="user_id")
    enableReminder: Optional[bool] = None
    reminderTime: Optional[str] = None
    reminderType: Optional[str] = None

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class TaskResponse(TaskBase):
    id: str
    created: str

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class CategorySchema(BaseModel):
    name: str
    icon: str = "💼"
    color: str = "#3b82f6"
    description: Optional[str] = ""

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)


class SupportTicketCreate(BaseModel):
    title: str
    type: str
    description: str
    steps: Optional[str] = ""


class SupportTicketResponse(SupportTicketCreate):
    id: str
    status: str
    created: str

    model_config = ConfigDict(populate_by_name=True, from_attributes=True)
