# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Optional
from backend.auth import create_access_token, get_current_user
from backend.database_adapter import get_db, user_to_dict
from python_app.core.services import AuthService

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

class LoginRequest(BaseModel):
    username: str
    password: str

class UserProfileResponse(BaseModel):
    id: str
    username: str
    fullName: str
    role: str
    phone: Optional[str] = ""
    email: Optional[str] = ""

@router.post("/login")
def login(req: LoginRequest):
    username = req.username.strip()
    password = req.password.strip()
    if not username or not password:
        raise HTTPException(status_code=400, detail="Username and password are required")

    success, message, user = AuthService.login(username, password)
    if not success or not user:
        raise HTTPException(status_code=401, detail=message)

    token_data = {
        "userId": user.id,
        "username": user.username,
        "fullName": user.fullName,
        "role": user.role
    }
    token = create_access_token(token_data)

    return {
        "success": True,
        "token": token,
        "user": user_to_dict(user)
    }

@router.get("/me")
def get_me(user: dict = Depends(get_current_user)):
    user_dict = user if isinstance(user, dict) else {}
    username = user_dict.get("username", "")
    db = get_db()
    u = db.get_user_by_username(username)
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        "success": True,
        "user": user_to_dict(u)
    }
