"""
GaviTasks Enterprise Automated Due Date Reminder Scheduling Engine
Manages persistent task reminders, background evaluation, user timezone dispatch,
In-App notification generation, and Web Push notifications.
"""

import asyncio
import logging
import uuid
from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

from app.db.database import get_db_connection

logger = logging.getLogger("gavitasks.reminders")
DEFAULT_USER = "default_user"


class ReminderService:
    @staticmethod
    def calculate_scheduled_datetime(
        due_date_str: str,
        reminder_time_str: str = "09:00",
        reminder_type: str = "on_due_date",
        custom_dt: Optional[str] = None,
    ) -> str:
        """
        Calculates exact scheduled datetime string (YYYY-MM-DD HH:MM).
        """
        if custom_dt:
            # Custom ISO format or space separated
            cleaned = custom_dt.replace("T", " ")[:16]
            return cleaned

        if not reminder_time_str or ":" not in reminder_time_str:
            reminder_time_str = "09:00"

        # Validate time format
        try:
            parts = reminder_time_str.split(":")
            h = int(parts[0])
            m = int(parts[1])
            time_part = f"{h:02d}:{m:02d}"
        except Exception:
            time_part = "09:00"

        # Parse due date
        try:
            due_d = datetime.strptime(due_date_str, "%Y-%m-%d").date()
        except Exception:
            due_d = date.today()

        if reminder_type == "1_day_before":
            sched_d = due_d - timedelta(days=1)
            return f"{sched_d.strftime('%Y-%m-%d')} {time_part}"
        elif reminder_type == "1_hour_before":
            try:
                base_dt = datetime.strptime(f"{due_date_str} {time_part}", "%Y-%m-%d %H:%M")
                sched_dt = base_dt - timedelta(hours=1)
                return sched_dt.strftime("%Y-%m-%d %H:%M")
            except Exception:
                return f"{due_date_str} {time_part}"
        else:  # "on_due_date" or default
            return f"{due_date_str} {time_part}"

    def schedule_task_reminder(
        self,
        task_id: str,
        due_date: str,
        reminder_time: str = "09:00",
        reminder_type: str = "on_due_date",
        user_id: str = DEFAULT_USER,
        timezone: str = "Asia/Kolkata",
        custom_dt: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        """
        Creates or reschedules a persistent task reminder in SQLite.
        Cancels any existing pending reminders for the same task to guarantee idempotency.
        """
        if not due_date and not custom_dt:
            return None

        scheduled_at = self.calculate_scheduled_datetime(
            due_date, reminder_time, reminder_type, custom_dt
        )
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        reminder_id = f"rem-{uuid.uuid4().hex[:10]}"

        conn = get_db_connection()
        try:
            # 1. Cancel previous pending reminders for this task
            conn.execute(
                "UPDATE task_reminders SET status = 'cancelled', updated_at = ? WHERE task_id = ? AND status = 'pending'",
                (now, task_id),
            )

            # 2. Insert new pending reminder
            conn.execute(
                """
            INSERT OR REPLACE INTO task_reminders
            (id, task_id, user_id, scheduled_at, timezone, reminder_type, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)
            """,
                (reminder_id, task_id, user_id, scheduled_at, timezone, reminder_type, now, now),
            )

            conn.commit()
        finally:
            conn.close()

        logger.info(
            f"Scheduled reminder {reminder_id} for task {task_id} at {scheduled_at} ({reminder_type})"
        )
        return {
            "id": reminder_id,
            "task_id": task_id,
            "user_id": user_id,
            "scheduled_at": scheduled_at,
            "timezone": timezone,
            "reminder_type": reminder_type,
            "status": "pending",
            "created_at": now,
            "updated_at": now,
        }

    def cancel_task_reminders(self, task_id: str) -> int:
        """
        Cancels pending reminders for a task (e.g. when completed or deleted).
        """
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        conn = get_db_connection()
        try:
            cursor = conn.execute(
                "UPDATE task_reminders SET status = 'cancelled', updated_at = ? WHERE task_id = ? AND status = 'pending'",
                (now, task_id),
            )
            count = cursor.rowcount
            conn.commit()
            return count
        finally:
            conn.close()

    def update_task_reminders_user(self, task_id: str, new_user_id: str) -> int:
        """
        Updates the assigned user on pending reminders if task is reassigned.
        """
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        conn = get_db_connection()
        try:
            cursor = conn.execute(
                "UPDATE task_reminders SET user_id = ?, updated_at = ? WHERE task_id = ? AND status = 'pending'",
                (new_user_id, now, task_id),
            )
            count = cursor.rowcount
            conn.commit()
            return count
        finally:
            conn.close()

    def get_reminders_for_task(self, task_id: str) -> List[Dict[str, Any]]:
        conn = get_db_connection()
        try:
            rows = conn.execute(
                "SELECT * FROM task_reminders WHERE task_id = ? ORDER BY created_at DESC",
                (task_id,),
            ).fetchall()
            return [dict(r) for r in rows]
        finally:
            conn.close()

    def get_pending_reminders(self) -> List[Dict[str, Any]]:
        conn = get_db_connection()
        try:
            rows = conn.execute(
                "SELECT * FROM task_reminders WHERE status = 'pending' ORDER BY scheduled_at ASC"
            ).fetchall()
            return [dict(r) for r in rows]
        finally:
            conn.close()

    def check_and_dispatch_due_reminders(
        self, tasks_source: Optional[List[dict]] = None
    ) -> List[Dict[str, Any]]:
        """
        Identifies reminders whose scheduled_at <= now, validates task active state,
        dispatches in-app notification + browser push, and marks reminder sent.
        """
        from app.db.session import SessionLocal
        from app.models.task import Task
        from app.services.notification_service import notification_service

        now_cmp = datetime.now().strftime("%Y-%m-%d %H:%M")
        now_ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        if tasks_source is not None:
            tasks_map = {t["id"]: t for t in tasks_source}
        else:
            with SessionLocal() as db_session:
                all_tasks = db_session.query(Task).all()
                tasks_map = {
                    t.id: {
                        "id": t.id,
                        "title": t.title,
                        "dueDate": t.due_date,
                        "status": t.status,
                        "priority": t.priority,
                        "assignedTo": t.user_id,
                    }
                    for t in all_tasks
                }

        conn = get_db_connection()
        dispatched = []

        try:
            # Query all due pending reminders
            due_rows = conn.execute(
                "SELECT * FROM task_reminders WHERE status = 'pending' AND scheduled_at <= ? ORDER BY scheduled_at ASC",
                (now_cmp,),
            ).fetchall()

            for row in due_rows:
                rem_id = row["id"]
                task_id = row["task_id"]
                user_id = row["user_id"]
                rem_type = row["reminder_type"]
                sched_at = row["scheduled_at"]

                task = tasks_map.get(task_id)

                # If task doesn't exist or is already completed, cancel the reminder
                if not task:
                    conn.execute(
                        "UPDATE task_reminders SET status = 'cancelled', updated_at = ? WHERE id = ?",
                        (now_ts, rem_id),
                    )
                    conn.commit()
                    continue

                if task.get("status") == "completed":
                    conn.execute(
                        "UPDATE task_reminders SET status = 'cancelled', updated_at = ? WHERE id = ?",
                        (now_ts, rem_id),
                    )
                    conn.commit()
                    continue

                task_title = task.get("title", "Untitled Task")
                due_date = task.get("dueDate", "")

                # Format notification copy
                if rem_type == "on_due_date":
                    title = "🔔 Task Reminder – Due Today!"
                    message = f"'{task_title}' is due today. Please complete your task on time."
                elif rem_type == "1_day_before":
                    title = "⏳ Task Reminder – Due Tomorrow"
                    message = f"'{task_title}' is due tomorrow ({due_date}). Prepare to finish it on time."
                elif rem_type == "1_hour_before":
                    title = "⏰ Task Reminder – Due in 1 Hour"
                    message = f"'{task_title}' is due soon ({due_date}). Wrap up remaining items."
                else:
                    title = "⏰ Task Reminder"
                    message = f"Reminder for '{task_title}' due on {due_date}."

                event_key = f"reminder:{rem_id}:{sched_at}"

                # 1. Create In-App Notification (also handles push dispatch via preferences)
                notif = notification_service.create_notification(
                    title=title,
                    message=message,
                    notif_type="task_reminder",
                    task_id=task_id,
                    user_id=user_id,
                    event_key=event_key,
                )

                # 2. Update reminder status to 'sent'
                conn.execute(
                    "UPDATE task_reminders SET status = 'sent', sent_at = ?, updated_at = ? WHERE id = ?",
                    (now_ts, now_ts, rem_id),
                )
                conn.commit()

                dispatched.append(
                    {
                        "reminder_id": rem_id,
                        "task_id": task_id,
                        "user_id": user_id,
                        "title": title,
                        "message": message,
                        "scheduled_at": sched_at,
                        "sent_at": now_ts,
                        "notification": notif,
                    }
                )
                logger.info(
                    f"Dispatched automated task reminder {rem_id} for '{task_title}' to user {user_id}"
                )

        finally:
            conn.close()

        return dispatched


reminder_service = ReminderService()


async def reminder_background_worker(interval_seconds: int = 30):
    """
    Continuous background worker loop checking and executing pending reminders.
    """
    logger.info("Started GaviTasks Automated Task Reminder Background Worker")
    while True:
        try:
            reminder_service.check_and_dispatch_due_reminders()
        except Exception as e:
            logger.error(f"Error in reminder background worker loop: {e}", exc_info=True)
        await asyncio.sleep(interval_seconds)
