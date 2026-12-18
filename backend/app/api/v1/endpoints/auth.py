import uuid

from app.core.deps import get_current_user
from app.core.logging import logger
from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models.user import User
from app.schemas.user_schema import TokenResponse, UserLogin, UserRegister, UserResponse
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

router = APIRouter()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    """Registers a new user and returns a scoped JWT authentication token."""
    # Check if username or email already exists
    existing_user = (
        db.query(User)
        .filter(
            (func.lower(User.email) == user_in.email.lower())
            | (func.lower(User.username) == user_in.username.lower())
        )
        .first()
    )

    if existing_user:
        if existing_user.email.lower() == user_in.email.lower():
            raise HTTPException(
                status_code=400, detail="An account with this email already exists."
            )
        raise HTTPException(status_code=400, detail="This username is already taken.")

    user_id = f"user-{uuid.uuid4().hex[:8]}"
    new_user = User(
        id=user_id,
        email=user_in.email.lower(),
        username=user_in.username.strip(),
        hashed_password=hash_password(user_in.password),
        full_name=user_in.full_name or user_in.username.capitalize(),
        role="user",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(
        {"sub": new_user.id, "username": new_user.username, "role": new_user.role}
    )
    logger.info(f"New user registered: {new_user.username} ({new_user.id})")

    return {"access_token": token, "token_type": "bearer", "user": new_user}


@router.post("/login", response_model=TokenResponse)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    """Authenticates credentials and returns a scoped JWT access token."""
    identifier = user_in.username.strip().lower()
    user = (
        db.query(User)
        .filter((func.lower(User.username) == identifier) | (func.lower(User.email) == identifier))
        .first()
    )

    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is deactivated.")

    token = create_access_token({"sub": user.id, "username": user.username, "role": user.role})
    logger.info(f"User authenticated: {user.username} ({user.id})")

    return {"access_token": token, "token_type": "bearer", "user": user}


@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Returns the authenticated user's profile."""
    return current_user
