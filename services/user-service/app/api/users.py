from fastapi import APIRouter, Depends
from app.schemas.user import UserResponse
from app.api import deps
from app import models

router = APIRouter()

@router.get("/me", response_model=UserResponse)
def read_users_me(current_user: models.User = Depends(deps.get_current_active_user)):
    return current_user
