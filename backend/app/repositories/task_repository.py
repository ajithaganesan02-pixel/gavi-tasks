"""
Enterprise Task Repository with Filtering & Aggregations
Complies with MNC Repository Pattern
"""

from typing import List, Optional

from app.models.task import Task
from app.repositories.base_repository import BaseRepository
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session


class TaskRepository(BaseRepository[Task]):
    def __init__(self, db: Session):
        super().__init__(Task, db)

    def get_filtered(
        self,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Task]:
        stmt = select(Task)
        if status:
            stmt = stmt.where(func.lower(Task.status) == status.lower())
        if priority:
            stmt = stmt.where(func.lower(Task.priority) == priority.lower())
        if category:
            stmt = stmt.where(func.lower(Task.category) == category.lower())
        if search:
            search_pattern = f"%{search.lower()}%"
            stmt = stmt.where(
                func.lower(Task.title).like(search_pattern)
                | func.lower(Task.description).like(search_pattern)
            )
        stmt = stmt.order_by(desc(Task.created_at)).offset(skip).limit(limit)
        return list(self.db.scalars(stmt).all())

    def get_stats(self) -> dict:
        total = self.db.scalar(select(func.count(Task.id))) or 0
        completed = (
            self.db.scalar(
                select(func.count(Task.id)).where(func.lower(Task.status) == "completed")
            )
            or 0
        )
        in_progress = (
            self.db.scalar(
                select(func.count(Task.id)).where(func.lower(Task.status) == "in progress")
            )
            or 0
        )
        pending = (
            self.db.scalar(select(func.count(Task.id)).where(func.lower(Task.status) == "pending"))
            or 0
        )
        urgent = (
            self.db.scalar(select(func.count(Task.id)).where(func.lower(Task.priority) == "urgent"))
            or 0
        )
        return {
            "total": total,
            "completed": completed,
            "in_progress": in_progress,
            "pending": pending,
            "urgent": urgent,
        }
