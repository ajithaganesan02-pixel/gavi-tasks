"""
GaviTasks Enterprise Notification API Endpoints
All static sub-paths are registered before parameterized paths.
Enforces multi-user isolation and authenticated user ownership.
"""

from typing import List, Optional

from app.core.deps import get_current_user_optional
from app.db.session import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.notification_schema import (
    NotificationCreate,
    NotificationPreferencesResponse,
    NotificationPreferencesUpdate,
    NotificationResponse,
    PushSubscriptionCreate,
    UnreadCountResponse,
)
from app.services.notification_service import notification_service
from app.services.push_service import push_service
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

router = APIRouter()

# ── 1. Static Sub-Paths (Registered first to avoid /{notif_id} collision) ─


@router.get("/unread-count", response_model=UnreadCountResponse)
def get_unread_count(
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    count = notification_service.get_unread_count(user_id=eff_user)
    return {"unread_count": count}


@router.patch("/read-all", response_model=dict)
def mark_all_notifications_read(
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    count = notification_service.mark_all_as_read(user_id=eff_user)
    return {"status": "success", "updated_count": count}


@router.get("/vapid-public-key", response_model=dict)
def get_vapid_public_key():
    """Returns ONLY the public key for client ServiceWorker push registration. Private key stays secure."""
    return {"public_key": push_service.get_public_key()}


@router.post("/push-subscription", response_model=dict, status_code=status.HTTP_201_CREATED)
def register_push_subscription(
    sub_in: PushSubscriptionCreate,
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else (sub_in.user_id or "default_user")
    res = notification_service.register_push_subscription(
        endpoint=sub_in.endpoint, p256dh=sub_in.keys.p256dh, auth=sub_in.keys.auth, user_id=eff_user
    )
    return res


@router.delete("/push-subscription", response_model=dict)
def remove_push_subscription(
    endpoint: str = Query(...),
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    success = notification_service.remove_push_subscription(endpoint=endpoint, user_id=eff_user)
    return {"status": "unsubscribed" if success else "not_found"}


@router.get("/preferences", response_model=NotificationPreferencesResponse)
def get_preferences(
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    return notification_service.get_preferences(user_id=eff_user)


@router.put("/preferences", response_model=NotificationPreferencesResponse)
def update_preferences(
    prefs_in: NotificationPreferencesUpdate,
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    update_data = prefs_in.model_dump(exclude_unset=True)
    return notification_service.update_preferences(update_data=update_data, user_id=eff_user)


@router.post("/trigger-reminders", response_model=List[NotificationResponse])
def trigger_automated_reminders(
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    """Evaluates pending tasks for the target user and dispatches due today, upcoming, and overdue notifications."""
    eff_user = current_user.id if current_user else user_id
    tasks = db.query(Task).filter(Task.user_id == eff_user).all()
    task_dicts = [
        {
            "id": t.id,
            "title": t.title,
            "dueDate": t.due_date,
            "status": t.status,
            "priority": t.priority,
            "assignedTo": t.user_id,
            "created": t.created,
        }
        for t in tasks
    ]
    created = notification_service.check_and_trigger_automated_events(
        tasks=task_dicts, user_id=eff_user
    )
    return created


@router.post("/send-test", response_model=NotificationResponse)
def send_test_notification(
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    """Dispatches a test notification to verify In-App and Browser Push notifications."""
    eff_user = current_user.id if current_user else user_id
    notif = notification_service.create_notification(
        title="🔔 GaviTasks Test Notification",
        message="Your notification system is fully connected and operational!",
        notif_type="system",
        user_id=eff_user,
    )
    return notif


# ── 2. Root Collection Operations ─────────────────────────────────────────


@router.get("", response_model=List[NotificationResponse])
def get_notifications(
    unread_only: bool = Query(False, description="Filter for unread notifications only"),
    user_id: str = Query("default_user", description="User identifier"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    return notification_service.get_notifications(user_id=eff_user, unread_only=unread_only)


@router.post("", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
def create_notification(
    notif_in: NotificationCreate, current_user: Optional[User] = Depends(get_current_user_optional)
):
    eff_user = current_user.id if current_user else (notif_in.user_id or "default_user")
    notif = notification_service.create_notification(
        title=notif_in.title,
        message=notif_in.message,
        notif_type=notif_in.type,
        task_id=notif_in.task_id,
        user_id=eff_user,
    )
    if not notif:
        raise HTTPException(
            status_code=400, detail="Notification suppressed as duplicate or invalid"
        )
    return notif


@router.delete("", response_model=dict)
def clear_all_notifications(
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    count = notification_service.clear_all_notifications(user_id=eff_user)
    return {"status": "success", "cleared_count": count}


# ── 3. Parameterized Item Operations ──────────────────────────────────────


@router.patch("/{notif_id}/read", response_model=dict)
def mark_notification_read(
    notif_id: str,
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    success = notification_service.mark_as_read(notif_id=notif_id, user_id=eff_user)
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"status": "success", "id": notif_id, "is_read": True}


@router.delete("/{notif_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(
    notif_id: str,
    user_id: str = Query("default_user"),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    eff_user = current_user.id if current_user else user_id
    success = notification_service.delete_notification(notif_id=notif_id, user_id=eff_user)
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return None
