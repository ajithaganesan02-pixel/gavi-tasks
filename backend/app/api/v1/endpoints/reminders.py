from typing import List

from app.schemas.reminder_schema import ReminderCreate, ReminderResponse
from app.services.reminder_service import reminder_service
from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.get("/pending", response_model=List[ReminderResponse])
def get_pending_reminders():
    return reminder_service.get_pending_reminders()


@router.post("/check-now")
def check_due_reminders_now():
    dispatched = reminder_service.check_and_dispatch_due_reminders()
    return {
        "status": "success",
        "checked_at": reminder_service.calculate_scheduled_datetime("2026-11-09", "00:00"),
        "dispatched_count": len(dispatched),
        "dispatched": dispatched,
    }


@router.get("/task/{task_id}", response_model=List[ReminderResponse])
def get_task_reminders(task_id: str):
    return reminder_service.get_reminders_for_task(task_id)


@router.post("/schedule", response_model=ReminderResponse)
def schedule_reminder(req: ReminderCreate):
    result = reminder_service.schedule_task_reminder(
        task_id=req.task_id,
        due_date=req.due_date,
        reminder_time=req.reminder_time or "09:00",
        reminder_type=req.reminder_type or "on_due_date",
        user_id=req.user_id or "default_user",
        timezone=req.timezone or "Asia/Kolkata",
        custom_dt=req.custom_scheduled_at,
    )
    if not result:
        raise HTTPException(status_code=400, detail="Could not schedule reminder")
    return result


@router.post("/cancel/{task_id}")
def cancel_task_reminders(task_id: str):
    count = reminder_service.cancel_task_reminders(task_id)
    return {"status": "success", "task_id": task_id, "cancelled_count": count}
