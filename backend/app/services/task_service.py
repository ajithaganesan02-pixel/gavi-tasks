"""
Enterprise Task Service (Business Logic Layer)
Orchestrates TaskRepository, validation, and automated reminders
"""

import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.core.exceptions import EntityNotFoundError
from app.core.logging import logger
from app.models.task import Task
from app.repositories.task_repository import TaskRepository
from app.schemas.task_schema import TaskCreate, TaskUpdate
from sqlalchemy.orm import Session


class TaskService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = TaskRepository(db)

    def list_tasks(
        self,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Task]:
        return self.repo.get_filtered(
            status=status,
            priority=priority,
            category=category,
            search=search,
            skip=skip,
            limit=limit,
        )

    def get_task(self, task_id: str) -> Task:
        task = self.repo.get_by_id(task_id)
        if not task:
            raise EntityNotFoundError("Task", task_id)
        return task

    def create_task(self, task_in: TaskCreate) -> Task:
        task_id = str(uuid.uuid4())
        task = Task(
            id=task_id,
            title=task_in.title,
            description=task_in.description or "",
            category=task_in.category or "Work",
            priority=task_in.priority or "Medium",
            status=task_in.status or "Pending",
            due_date=task_in.due_date,
            created_at=datetime.now(timezone.utc).isoformat(),
        )
        created = self.repo.create(task)
        logger.info(f"Task created successfully: {task_id} ('{created.title}')")
        return created

    def update_task(self, task_id: str, task_in: TaskUpdate) -> Task:
        task = self.get_task(task_id)
        update_data = task_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(task, field) and value is not None:
                setattr(task, field, value)
        updated = self.repo.update(task)
        logger.info(f"Task updated successfully: {task_id}")
        return updated

    def delete_task(self, task_id: str) -> None:
        task = self.get_task(task_id)
        self.repo.delete(task)
        logger.info(f"Task deleted successfully: {task_id}")

    def get_dashboard_metrics(self) -> Dict[str, Any]:
        return self.repo.get_stats()
