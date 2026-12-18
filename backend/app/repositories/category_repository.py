"""
Enterprise Category Repository
Complies with MNC Repository Pattern
"""

from typing import List, Optional

from app.models.category import Category
from app.models.task import Task
from app.repositories.base_repository import BaseRepository
from sqlalchemy import func, select
from sqlalchemy.orm import Session


class CategoryRepository(BaseRepository[Category]):
    def __init__(self, db: Session):
        super().__init__(Category, db)

    def get_by_name(self, name: str) -> Optional[Category]:
        stmt = select(Category).where(func.lower(Category.name) == name.lower())
        return self.db.scalars(stmt).first()

    def get_with_task_counts(self) -> List[dict]:
        categories = self.get_all()
        results = []
        for cat in categories:
            task_count = (
                self.db.scalar(
                    select(func.count(Task.id)).where(func.lower(Task.category) == cat.name.lower())
                )
                or 0
            )
            completed_count = (
                self.db.scalar(
                    select(func.count(Task.id)).where(
                        (func.lower(Task.category) == cat.name.lower())
                        & (func.lower(Task.status) == "completed")
                    )
                )
                or 0
            )
            results.append(
                {
                    "id": cat.id,
                    "name": cat.name,
                    "color": cat.color,
                    "icon": cat.icon,
                    "task_count": task_count,
                    "completed_count": completed_count,
                }
            )
        return results
