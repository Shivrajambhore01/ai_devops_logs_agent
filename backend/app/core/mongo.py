"""
MongoDB Motor async client — replaces SQLAlchemy for user/auth data.
All other domain data (incidents, docker errors, etc.) can remain on Postgres.
"""
import os
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

_client: AsyncIOMotorClient | None = None


def get_mongo_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000,
        )
    return _client


def get_mongo_db():
    """Return the configured MongoDB database."""
    return get_mongo_client()[settings.MONGODB_DB_NAME]


def get_users_collection():
    """Return the 'users' collection."""
    return get_mongo_db()["users"]


def get_ai_chats_collection():
    """Return the 'ai_chats' collection — stores per-user AI chat messages."""
    return get_mongo_db()["ai_chats"]


async def ensure_indexes():
    """Create indexes for the users and ai_chats collections on startup."""
    users = get_users_collection()
    # Unique index on email
    await users.create_index("email", unique=True)
    # Index on _id (auto)
    # Index for fast per-user lookups on other collections
    await users.create_index("created_at")

    # AI Chat indexes — user_id + created_at for fast per-user history queries
    ai_chats = get_ai_chats_collection()
    await ai_chats.create_index([("user_id", 1), ("created_at", -1)])
    await ai_chats.create_index("user_id")
