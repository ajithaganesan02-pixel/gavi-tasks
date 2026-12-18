import uuid
from datetime import datetime

from app.db.session import Base
from sqlalchemy import Boolean, Column, String


class User(Base):
    __tablename__ = "users"

    id = Column(
        String(64), primary_key=True, index=True, default=lambda: f"user-{uuid.uuid4().hex[:8]}"
    )
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(128), nullable=True)
    is_active = Column(Boolean, default=True)
    role = Column(String(32), default="user")  # user | admin
    created_at = Column(String(64), default=lambda: datetime.now().strftime("%Y-%m-%d %H:%M"))
