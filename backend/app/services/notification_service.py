"""
GaviTasks Enterprise Notification Business Logic Engine
Manages In-App Notifications, Push Notifications, Preferences, and Deduplicated Automated Reminders.
"""

import uuid
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from app.db.database import get_db_connection
from app.services.push_service import push_service

DEFAULT_USER = "default_user"


class NotificationService:
    def get_preferences(self, user_id: str = DEFAULT_USER) -> Dict[str, Any]:
        conn = get_db_connection()
        row = conn.execute(
            "SELECT * FROM notification_preferences WHERE user_id = ?", (user_id,)
        ).fetchone()
        if not row:
            now = datetime.now().isoformat()
            conn.execute(
                """
            INSERT INTO notification_preferences
            (user_id, push_enabled, task_reminders, upcoming_tasks, overdue_alerts, task_completed, new_tasks, daily_summary, timing, sound, updated_at)
            VALUES (?, 1, 1, 1, 1, 1, 1, 1, '15min', 1, ?)
            """,
                (user_id, now),
            )
            conn.commit()
            row = conn.execute(
                "SELECT * FROM notification_preferences WHERE user_id = ?", (user_id,)
            ).fetchone()
        conn.close()

        return {
            "user_id": row["user_id"],
            "push_enabled": bool(row["push_enabled"]),
            "task_reminders": bool(row["task_reminders"]),
            "upcoming_tasks": bool(row["upcoming_tasks"]),
            "overdue_alerts": bool(row["overdue_alerts"]),
            "task_completed": bool(row["task_completed"]),
            "new_tasks": bool(row["new_tasks"]),
            "daily_summary": bool(row["daily_summary"]),
            "timing": row["timing"],
            "sound": bool(row["sound"]),
            "updated_at": row["updated_at"],
        }

    def update_preferences(
        self, update_data: Dict[str, Any], user_id: str = DEFAULT_USER
    ) -> Dict[str, Any]:
        current = self.get_preferences(user_id)
        current.update({k: v for k, v in update_data.items() if v is not None})
        now = datetime.now().isoformat()

        conn = get_db_connection()
        conn.execute(
            """
        UPDATE notification_preferences SET
            push_enabled = ?,
            task_reminders = ?,
            upcoming_tasks = ?,
            overdue_alerts = ?,
            task_completed = ?,
            new_tasks = ?,
            daily_summary = ?,
            timing = ?,
            sound = ?,
            updated_at = ?
        WHERE user_id = ?
        """,
            (
                int(current["push_enabled"]),
                int(current["task_reminders"]),
                int(current["upcoming_tasks"]),
                int(current["overdue_alerts"]),
                int(current["task_completed"]),
                int(current["new_tasks"]),
                int(current["daily_summary"]),
                current["timing"],
                int(current["sound"]),
                now,
                user_id,
            ),
        )
        conn.commit()
        conn.close()
        current["updated_at"] = now
        return current

    def create_notification(
        self,
        title: str,
        message: str,
        notif_type: str,
        task_id: Optional[str] = None,
        user_id: str = DEFAULT_USER,
        event_key: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        conn = get_db_connection()

        # Check deduplication if event_key is provided
        if event_key:
            existing = conn.execute(
                "SELECT id FROM notification_delivery_history WHERE user_id = ? AND event_key = ? AND channel = 'in_app'",
                (user_id, event_key),
            ).fetchone()
            if existing:
                conn.close()
                return None  # Duplicate suppressed

        notif_id = f"notif-{uuid.uuid4().hex[:10]}"
        now = datetime.now().strftime("%Y-%m-%d %H:%M")

        # 1. Insert in-app notification
        conn.execute(
            """
        INSERT INTO notifications (id, user_id, title, message, type, task_id, is_read, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?)
        """,
            (notif_id, user_id, title, message, notif_type, task_id, now),
        )

        # Record delivery history
        if event_key:
            conn.execute(
                """
            INSERT OR IGNORE INTO notification_delivery_history (id, user_id, notification_id, event_key, channel, status, sent_at)
            VALUES (?, ?, ?, ?, 'in_app', 'delivered', ?)
            """,
                (f"hist-{uuid.uuid4().hex[:10]}", user_id, notif_id, event_key, now),
            )

        conn.commit()

        # 2. Check push preferences & dispatch push
        prefs = self.get_preferences(user_id)
        type_allowed = True
        if notif_type == "task_reminder" and not prefs["task_reminders"]:
            type_allowed = False
        elif notif_type == "upcoming_task" and not prefs["upcoming_tasks"]:
            type_allowed = False
        elif notif_type == "overdue_task" and not prefs["overdue_alerts"]:
            type_allowed = False
        elif notif_type == "task_completed" and not prefs["task_completed"]:
            type_allowed = False
        elif notif_type == "new_task" and not prefs["new_tasks"]:
            type_allowed = False
        elif notif_type == "daily_summary" and not prefs["daily_summary"]:
            type_allowed = False

        if prefs["push_enabled"] and type_allowed:
            subscriptions = conn.execute(
                "SELECT * FROM push_subscriptions WHERE user_id = ?", (user_id,)
            ).fetchall()
            push_payload = {
                "title": title,
                "body": message,
                "type": notif_type,
                "taskId": task_id,
                "url": f"/todos.html?highlight={task_id}" if task_id else "/todos.html",
            }
            for sub in subscriptions:
                sub_info = {
                    "endpoint": sub["endpoint"],
                    "keys": {"p256dh": sub["p256dh"], "auth": sub["auth"]},
                }
                success = push_service.send_push(sub_info, push_payload)
                if event_key:
                    conn.execute(
                        """
                    INSERT OR IGNORE INTO notification_delivery_history (id, user_id, notification_id, event_key, channel, status, sent_at)
                    VALUES (?, ?, ?, ?, 'web_push', ?, ?)
                    """,
                        (
                            f"hist-push-{uuid.uuid4().hex[:10]}",
                            user_id,
                            notif_id,
                            event_key,
                            "delivered" if success else "failed",
                            now,
                        ),
                    )
                    conn.commit()

        conn.close()

        return {
            "id": notif_id,
            "user_id": user_id,
            "title": title,
            "message": message,
            "type": notif_type,
            "task_id": task_id,
            "is_read": False,
            "created_at": now,
        }

    def get_notifications(
        self, user_id: str = DEFAULT_USER, unread_only: bool = False
    ) -> List[Dict[str, Any]]:
        conn = get_db_connection()
        user_filter = (user_id,)
        user_clause = "user_id = ?"
        if user_id in (DEFAULT_USER, "Suganya", "gavi_engineer"):
            user_clause = "user_id IN (?, 'default_user', 'Suganya', 'gavi_engineer')"

        if unread_only:
            query = f"SELECT * FROM notifications WHERE {user_clause} AND is_read = 0 ORDER BY created_at DESC"
            rows = conn.execute(query, user_filter).fetchall()
        else:
            query = f"SELECT * FROM notifications WHERE {user_clause} ORDER BY created_at DESC"
            rows = conn.execute(query, user_filter).fetchall()
        conn.close()

        return [
            {
                "id": r["id"],
                "user_id": r["user_id"],
                "title": r["title"],
                "message": r["message"],
                "type": r["type"],
                "task_id": r["task_id"],
                "is_read": bool(r["is_read"]),
                "created_at": r["created_at"],
            }
            for r in rows
        ]

    def get_unread_count(self, user_id: str = DEFAULT_USER) -> int:
        conn = get_db_connection()
        user_filter = (user_id,)
        user_clause = "user_id = ?"
        if user_id in (DEFAULT_USER, "Suganya", "gavi_engineer"):
            user_clause = "user_id IN (?, 'default_user', 'Suganya', 'gavi_engineer')"

        query = f"SELECT COUNT(*) as cnt FROM notifications WHERE {user_clause} AND is_read = 0"
        count = conn.execute(query, user_filter).fetchone()["cnt"]
        conn.close()
        return count

    def mark_as_read(self, notif_id: str, user_id: str = DEFAULT_USER) -> bool:
        conn = get_db_connection()
        cur = conn.execute("UPDATE notifications SET is_read = 1 WHERE id = ?", (notif_id,))
        conn.commit()
        rows_affected = cur.rowcount
        conn.close()
        return rows_affected > 0

    def mark_all_as_read(self, user_id: str = DEFAULT_USER) -> int:
        conn = get_db_connection()
        user_filter = (user_id,)
        user_clause = "user_id = ?"
        if user_id in (DEFAULT_USER, "Suganya", "gavi_engineer"):
            user_clause = "user_id IN (?, 'default_user', 'Suganya', 'gavi_engineer')"

        query = f"UPDATE notifications SET is_read = 1 WHERE {user_clause}"
        cur = conn.execute(query, user_filter)
        conn.commit()
        rows_affected = cur.rowcount
        conn.close()
        return rows_affected

    def delete_notification(self, notif_id: str, user_id: str = DEFAULT_USER) -> bool:
        conn = get_db_connection()
        cur = conn.execute("DELETE FROM notifications WHERE id = ?", (notif_id,))
        conn.commit()
        rows_affected = cur.rowcount
        conn.close()
        return rows_affected > 0

    def clear_all_notifications(self, user_id: str = DEFAULT_USER) -> int:
        conn = get_db_connection()
        user_filter = (user_id,)
        user_clause = "user_id = ?"
        if user_id in (DEFAULT_USER, "Suganya", "gavi_engineer"):
            user_clause = "user_id IN (?, 'default_user', 'Suganya', 'gavi_engineer')"

        query = f"DELETE FROM notifications WHERE {user_clause}"
        cur = conn.execute(query, user_filter)
        conn.commit()
        rows_affected = cur.rowcount
        conn.close()
        return rows_affected

    def register_push_subscription(
        self, endpoint: str, p256dh: str, auth: str, user_id: str = DEFAULT_USER
    ) -> Dict[str, Any]:
        conn = get_db_connection()
        sub_id = f"sub-{uuid.uuid4().hex[:10]}"
        now = datetime.now().isoformat()
        conn.execute(
            """
        INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(endpoint) DO UPDATE SET
            user_id = excluded.user_id,
            p256dh = excluded.p256dh,
            auth = excluded.auth,
            updated_at = excluded.updated_at
        """,
            (sub_id, user_id, endpoint, p256dh, auth, now, now),
        )
        conn.commit()
        conn.close()
        return {"status": "subscribed", "endpoint": endpoint}

    def remove_push_subscription(self, endpoint: str, user_id: str = DEFAULT_USER) -> bool:
        conn = get_db_connection()
        cur = conn.execute(
            "DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id = ?", (endpoint, user_id)
        )
        conn.commit()
        rows_affected = cur.rowcount
        conn.close()
        return rows_affected > 0

    def check_and_trigger_automated_events(
        self, tasks: List[Dict[str, Any]], user_id: str = DEFAULT_USER
    ) -> List[Dict[str, Any]]:
        """
        Evaluates task deadlines, creates deduplicated automated reminders,
        and generates a daily summary.
        """
        created = []
        today = date.today()
        today_str = today.isoformat()

        total_tasks = len(tasks)
        completed_tasks = 0
        pending_tasks = 0
        overdue_tasks = 0

        for t in tasks:
            status = t.get("status", "pending").lower()
            due_str = t.get("dueDate")
            task_id = t.get("id")
            title = t.get("title", "Untitled Task")

            if status == "completed":
                completed_tasks += 1
                continue

            pending_tasks += 1

            if not due_str:
                continue

            try:
                due_date = datetime.strptime(due_str, "%Y-%m-%d").date()
            except ValueError:
                continue

            days_diff = (due_date - today).days

            # 1. Overdue Task Alert
            if days_diff < 0:
                overdue_tasks += 1
                event_key = f"overdue:{task_id}:{today_str}"
                notif = self.create_notification(
                    title="⚠️ Overdue Task Alert",
                    message=f"'{title}' is overdue by {abs(days_diff)} day(s)! Please review.",
                    notif_type="overdue_task",
                    task_id=task_id,
                    user_id=user_id,
                    event_key=event_key,
                )
                if notif:
                    created.append(notif)

            # 2. Due Today Task Reminder
            elif days_diff == 0:
                event_key = f"reminder_today:{task_id}:{today_str}"
                notif = self.create_notification(
                    title="⏰ Task Reminder: Due Today",
                    message=f"'{title}' is scheduled for completion today.",
                    notif_type="task_reminder",
                    task_id=task_id,
                    user_id=user_id,
                    event_key=event_key,
                )
                if notif:
                    created.append(notif)

            # 3. Upcoming Task Reminder (1-2 days before)
            elif 0 < days_diff <= 2:
                event_key = f"upcoming:{task_id}:{due_str}"
                notif = self.create_notification(
                    title="📅 Upcoming Task Alert",
                    message=f"'{title}' is due in {days_diff} day(s) on {due_str}.",
                    notif_type="upcoming_task",
                    task_id=task_id,
                    user_id=user_id,
                    event_key=event_key,
                )
                if notif:
                    created.append(notif)

        # 4. Daily Summary Notification
        daily_summary_key = f"daily_summary:{user_id}:{today_str}"
        summary_msg = f"You have {total_tasks} total tasks: {pending_tasks} pending, {completed_tasks} completed, and {overdue_tasks} overdue."
        summary_notif = self.create_notification(
            title="📊 Daily Task Summary",
            message=summary_msg,
            notif_type="daily_summary",
            user_id=user_id,
            event_key=daily_summary_key,
        )
        if summary_notif:
            created.append(summary_notif)

        return created


notification_service = NotificationService()
