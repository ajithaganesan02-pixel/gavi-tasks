"""
Enterprise Category Service (Business Logic Layer)
Orchestrates CategoryRepository and task relations
"""

import uuid
from typing import Any, Dict, List

from app.core.exceptions import EntityAlreadyExistsError, EntityNotFoundError
from app.core.logging import logger
from app.models.category import Category
from app.repositories.category_repository import CategoryRepository
from sqlalchemy.orm import Session


class CategoryService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = CategoryRepository(db)

    def list_categories(self) -> List[Dict[str, Any]]:
        return self.repo.get_with_task_counts()

    def get_category(self, cat_id: str) -> Category:
        cat = self.repo.get_by_id(cat_id)
        if not cat:
            raise EntityNotFoundError("Category", cat_id)
        return cat

    def create_category(self, name: str, color: str = "#6366f1", icon: str = "folder") -> Category:
        existing = self.repo.get_by_name(name)
        if existing:
            raise EntityAlreadyExistsError("Category", "name", name)
        cat_id = str(uuid.uuid4())
        cat = Category(id=cat_id, name=name, color=color, icon=icon)
        created = self.repo.create(cat)
        logger.info(f"Category created successfully: {cat_id} ('{name}')")
        return created

    def delete_category(self, cat_id: str) -> None:
        cat = self.get_category(cat_id)
        self.repo.delete(cat)
        logger.info(f"Category deleted successfully: {cat_id}")
