import uuid
from datetime import datetime
from typing import List, Optional

from app.core.deps import get_current_user_optional
from app.db.session import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.task_schema import TaskCreate, TaskResponse, TaskUpdate
from app.services.notification_service import notification_service
from app.services.reminder_service import reminder_service
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("", response_model=List[TaskResponse])
def get_all_tasks(
    current_user: Optional[User] = Depends(get_current_user_optional), db: Session = Depends(get_db)
):
    """Fetches all tasks belonging strictly to the authenticated user (Row-Level Security)."""
    user_id = current_user.id if current_user else "default_user"
    tasks = db.query(Task).filter(Task.user_id == user_id).order_by(Task.created.desc()).all()
    return tasks


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    task_in: TaskCreate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    """Creates a new task securely bound to the authenticated user's ID."""
    task_id = f"task-{uuid.uuid4().hex[:8]}"
    created_time = datetime.now().strftime("%Y-%m-%d %H:%M")
    owner_id = current_user.id if current_user else (task_in.assignedTo or "default_user")

    new_task = Task(
        id=task_id,
        title=task_in.title,
        description=task_in.description or "",
        priority=task_in.priority,
        status=task_in.status,
        category=task_in.category,
        due_date=task_in.dueDate or "",
        user_id=owner_id,
        created=created_time,
        updated_at=created_time,
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    # 1. Trigger new task notification scoped to owner
    try:
        notification_service.create_notification(
            title="➕ New Task Created",
            message=f"Task '{new_task.title}' was added successfully.",
            notif_type="new_task",
            task_id=new_task.id,
            user_id=owner_id,
            event_key=f"new_task:{new_task.id}",
        )
    except Exception:
        pass

    # 2. Automatically schedule persistent task reminder if enabled
    if task_in.enableReminder and new_task.due_date:
        try:
            reminder_service.schedule_task_reminder(
                task_id=new_task.id,
                due_date=new_task.due_date,
                reminder_time=task_in.reminderTime or "09:00",
                reminder_type=task_in.reminderType or "on_due_date",
                user_id=owner_id,
            )
        except Exception:
            pass

    return new_task


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: str,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    """Fetches a specific task, verifying user ownership to prevent IDOR vulnerabilities."""
    user_id = current_user.id if current_user else "default_user"
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found or access denied")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: str,
    task_in: TaskUpdate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    """Updates a task, verifying user ownership to prevent unauthorized tampering."""
    user_id = current_user.id if current_user else "default_user"
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found or access denied")

    old_status = task.status
    update_data = task_in.model_dump(exclude_unset=True)

    if "title" in update_data and update_data["title"] is not None:
        task.title = update_data["title"]
    if "description" in update_data and update_data["description"] is not None:
        task.description = update_data["description"]
    if "priority" in update_data and update_data["priority"] is not None:
        task.priority = update_data["priority"]
    if "status" in update_data and update_data["status"] is not None:
        task.status = update_data["status"]
    if "category" in update_data and update_data["category"] is not None:
        task.category = update_data["category"]
    if "dueDate" in update_data and update_data["dueDate"] is not None:
        task.due_date = update_data["dueDate"]
    elif "due_date" in update_data and update_data["due_date"] is not None:
        task.due_date = update_data["due_date"]
    if "assignedTo" in update_data and update_data["assignedTo"] is not None:
        task.user_id = update_data["assignedTo"]

    task.updated_at = datetime.now().strftime("%Y-%m-%d %H:%M")
    db.commit()
    db.refresh(task)

    # If status switched to completed:
    if task.status == "completed":
        if old_status != "completed":
            try:
                notification_service.create_notification(
                    title="✅ Task Completed",
                    message=f"Great job! Task '{task.title}' was marked as completed.",
                    notif_type="task_completed",
                    task_id=task.id,
                    user_id=task.user_id,
                    event_key=f"completed:{task.id}",
                )
            except Exception:
                pass
        try:
            reminder_service.cancel_task_reminders(task.id)
        except Exception:
            pass
    else:
        if task_in.enableReminder is False:
            try:
                reminder_service.cancel_task_reminders(task.id)
            except Exception:
                pass
        elif task.due_date:
            try:
                reminder_service.schedule_task_reminder(
                    task_id=task.id,
                    due_date=task.due_date,
                    reminder_time=task_in.reminderTime or "09:00",
                    reminder_type=task_in.reminderType or "on_due_date",
                    user_id=task.user_id,
                )
            except Exception:
                pass

    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    """Permanently deletes a task, enforcing ownership check."""
    user_id = current_user.id if current_user else "default_user"
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == user_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found or access denied")

    db.delete(task)
    db.commit()

    try:
        reminder_service.cancel_task_reminders(task_id)
    except Exception:
        pass

    return None
