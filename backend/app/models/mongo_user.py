"""
Pydantic models for MongoDB User documents.
_id is stored as a string (str(ObjectId)) for JSON serialisation simplicity.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserDocument(BaseModel):
    """Represents a user document stored in MongoDB."""
    id: Optional[str] = None          # maps to MongoDB _id (as hex string)
    email: EmailStr
    hashed_password: str
    full_name: Optional[str] = None
    role: str = "ENGINEER"            # ADMIN | ENGINEER | VIEWER
    is_active: bool = True
    github_token: Optional[str] = None
    deployment_platform: Optional[str] = None
    deployment_token: Optional[str] = None
    reset_token: Optional[str] = None
    reset_token_expires: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
