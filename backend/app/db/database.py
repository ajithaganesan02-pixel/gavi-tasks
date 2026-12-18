"""
GaviTasks Enterprise Persistence & Database Initialization Layer
Uses SQLAlchemy 2.0 ORM + SQLite / PostgreSQL for ACID-compliant server-side persistence.
"""

import sqlite3
from pathlib import Path

from app.db.session import Base, SessionLocal, engine
from app.models import (
    Category,
    Task,
    User,
)

DB_PATH = Path(__file__).resolve().parent.parent / "gavi_tasks.db"


def get_db_connection():
    """Legacy helper for SQLite direct cursor access if needed by legacy workers."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def seed_defaults():
    """Seed initial enterprise categories and tasks if database tables are empty."""
    db = SessionLocal()
    try:
        # 1. Seed Categories
        if db.query(Category).count() == 0:
            default_categories = [
                Category(
                    name="Work",
                    icon="💼",
                    color="#3b82f6",
                    description="Professional sprints, meetings, and team deliverables",
                ),
                Category(
                    name="Engineering",
                    icon="💻",
                    color="#10b981",
                    description="Architecture, bug fixes, APK builds, and deployments",
                ),
                Category(
                    name="Personal",
                    icon="👤",
                    color="#8b5cf6",
                    description="Daily habits, personal goals, and routines",
                ),
                Category(
                    name="Study",
                    icon="📚",
                    color="#f59e0b",
                    description="Certifications, algorithmic reading, and research",
                ),
                Category(
                    name="Shopping",
                    icon="🛒",
                    color="#ec4899",
                    description="Supplies, subscriptions, and hardware requisitions",
                ),
                Category(
                    name="Projects",
                    icon="🚀",
                    color="#06b6d4",
                    description="Independent ventures and prototype development",
                ),
            ]
            db.add_all(default_categories)
            db.commit()

        # 2. Seed Default Tasks
        if db.query(Task).count() == 0:
            default_tasks = [
                Task(
                    id="task-1",
                    title="Complete Watchman Gatepass security audit",
                    description="Verify QR verification flow and shift handover audit logs across campus gates.",
                    priority="high",
                    status="pending",
                    category="Work",
                    due_date="2026-11-10",
                    user_id="user-demo0001",
                    created="2026-11-06 14:30",
                ),
                Task(
                    id="task-2",
                    title="Deploy Android SMS Gateway APK build",
                    description="Configure automated SMS broadcast endpoint and test with local telephony provider.",
                    priority="urgent",
                    status="pending",
                    category="Engineering",
                    due_date="2026-11-08",
                    user_id="user-demo0001",
                    created="2026-11-05 10:15",
                ),
                Task(
                    id="task-3",
                    title="Review CP-SAT college timetabling constraints",
                    description="Calibrate lecture room capacities, faculty availability grids, and exam slots.",
                    priority="medium",
                    status="pending",
                    category="Work",
                    due_date="2026-11-12",
                    user_id="user-demo0001",
                    created="2026-11-07 09:00",
                ),
            ]
            db.add_all(default_tasks)
            db.commit()

        # 3. Seed Demo User
        if db.query(User).filter(User.username == "demo_user").count() == 0:
            from app.core.security import hash_password

            demo = User(
                id="user-demo0001",
                email="demo@gavitechnologies.com",
                username="demo_user",
                hashed_password=hash_password("password123"),
                full_name="Gavi Demo User",
                role="user",
            )
            db.add(demo)
            db.commit()
    except Exception as e:
        db.rollback()
        print(f"Warning: Default seeding encountered: {e}")
    finally:
        db.close()


def init_db():
    # 1. Create all SQLAlchemy declarative tables
    Base.metadata.create_all(bind=engine)

    # 2. Seed default data if empty
    seed_defaults()


# Initialize tables on import
init_db()
