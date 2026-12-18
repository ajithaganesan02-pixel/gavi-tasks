from typing import List

from app.db.session import get_db
from app.models.category import Category
from app.schemas.task_schema import CategorySchema
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("", response_model=List[CategorySchema])
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).all()
    return categories


@router.post("", response_model=CategorySchema, status_code=status.HTTP_201_CREATED)
def create_category(cat_in: CategorySchema, db: Session = Depends(get_db)):
    existing = db.query(Category).filter(Category.name.ilike(cat_in.name)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists")

    new_cat = Category(
        name=cat_in.name,
        icon=cat_in.icon or "💼",
        color=cat_in.color or "#3b82f6",
        description=cat_in.description or "",
    )
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat


@router.delete("/{category_name}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_name: str, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.name.ilike(category_name)).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(cat)
    db.commit()
    return None
