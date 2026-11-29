from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None
    email: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    role: str = "ENGINEER"


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    reset_token: str
    new_password: str


class GitHubTokenUpdate(BaseModel):
    github_token: str


class UserResponse(BaseModel):
    """
    Public-facing user representation.
    id is a string (MongoDB ObjectId hex string).
    """
    id: str
    email: EmailStr
    full_name: Optional[str]
    role: str
    is_active: bool
    has_github_token: bool = False
    deployment_platform: Optional[str] = None
    has_deployment_token: bool = False
    created_at: datetime

    class Config:
        from_attributes = True
