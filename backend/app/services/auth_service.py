"""
Auth service — all user CRUD against MongoDB Atlas.
Provides clean async functions used by the auth router and dependencies.
"""
from datetime import datetime, timedelta
from typing import Optional
from bson import ObjectId
from pymongo.errors import DuplicateKeyError

from app.core.mongo import get_users_collection
from app.core.security import get_password_hash, verify_password
from app.models.mongo_user import UserDocument


def _doc_to_user(doc: dict) -> UserDocument:
    """Convert a MongoDB document dict to a UserDocument, mapping _id → id."""
    if doc is None:
        return None
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return UserDocument(**doc)


async def get_user_by_email(email: str) -> Optional[UserDocument]:
    """Fetch a user document by email (case-insensitive search)."""
    users = get_users_collection()
    doc = await users.find_one({"email": {"$regex": f"^{email}$", "$options": "i"}})
    return _doc_to_user(doc) if doc else None


async def get_user_by_id(user_id: str) -> Optional[UserDocument]:
    """Fetch a user document by MongoDB ObjectId string."""
    users = get_users_collection()
    try:
        doc = await users.find_one({"_id": ObjectId(user_id)})
        return _doc_to_user(doc) if doc else None
    except Exception:
        return None


async def create_user(
    email: str,
    password: str,
    full_name: Optional[str] = None,
    role: str = "ENGINEER",
) -> UserDocument:
    """
    Register a new user.
    Raises ValueError if the email is already in use.
    """
    users = get_users_collection()

    # Normalize email to lowercase
    email = email.strip().lower()

    user_doc = {
        "email": email,
        "hashed_password": get_password_hash(password),
        "full_name": full_name or email.split("@")[0].title(),
        "role": role,
        "is_active": True,
        "github_token": None,
        "deployment_platform": None,
        "deployment_token": None,
        "reset_token": None,
        "reset_token_expires": None,
        "created_at": datetime.utcnow(),
    }

    try:
        result = await users.insert_one(user_doc)
    except DuplicateKeyError:
        raise ValueError(f"A user with email '{email}' already exists.")

    user_doc["_id"] = result.inserted_id
    return _doc_to_user(user_doc)


async def authenticate_user(email: str, password: str) -> Optional[UserDocument]:
    """
    Verify email + password.
    Returns the UserDocument on success, None on failure.
    """
    user = await get_user_by_email(email.strip().lower())
    if not user:
        return None
    if not user.is_active:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


async def set_reset_token(email: str, token: str, expires_at: datetime) -> bool:
    """Store a password-reset token on the user document."""
    users = get_users_collection()
    result = await users.update_one(
        {"email": email.strip().lower()},
        {"$set": {"reset_token": token, "reset_token_expires": expires_at}},
    )
    return result.modified_count > 0


async def reset_user_password(email: str, new_password: str) -> bool:
    """Clear reset token and set a new hashed password."""
    users = get_users_collection()
    result = await users.update_one(
        {"email": email.strip().lower()},
        {
            "$set": {"hashed_password": get_password_hash(new_password)},
            "$unset": {"reset_token": "", "reset_token_expires": ""},
        },
    )
    return result.modified_count > 0


async def update_github_token(user_id: str, token: Optional[str]) -> Optional[UserDocument]:
    """Set or clear the GitHub token for a user."""
    users = get_users_collection()
    try:
        await users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"github_token": token}},
        )
        return await get_user_by_id(user_id)
    except Exception:
        return None


async def update_deployment_creds(
    user_id: str, platform: Optional[str], token: Optional[str]
) -> Optional[UserDocument]:
    """Set or clear deployment platform and API token for a user."""
    users = get_users_collection()
    try:
        await users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"deployment_platform": platform, "deployment_token": token}},
        )
        return await get_user_by_id(user_id)
    except Exception:
        return None
