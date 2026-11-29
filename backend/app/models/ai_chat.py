"""
Pydantic models for AI Chat documents stored in MongoDB.
Each chat message is scoped to a single user (user_id) for strict isolation.
"""
from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel, Field


class AIChatMessage(BaseModel):
    """A single AI chat message stored in MongoDB."""
    id: Optional[str] = None           # MongoDB _id as hex string
    user_id: str                       # links to the authenticated user
    role: str                          # "user" | "assistant"
    content: str
    context_sources: List[str] = Field(default_factory=list)   # e.g. ["terminal", "docker"]
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True


class AIChatRequest(BaseModel):
    """Incoming chat request from the frontend."""
    message: str
    context_areas: List[str] = Field(
        default_factory=lambda: ["terminal", "docker", "github", "deployment"],
        description="Which data sources to include: terminal, docker, github, deployment"
    )


class AIChatResponse(BaseModel):
    """Response sent back to the frontend."""
    id: str
    role: str = "assistant"
    content: str
    context_sources: List[str] = Field(default_factory=list)
    created_at: str
