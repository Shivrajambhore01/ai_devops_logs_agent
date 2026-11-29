"""
FastAPI dependency injection helpers — updated for MongoDB Atlas user model.

get_current_mongo_user:  strict (401 on failure)  — use for protected routes
get_current_user_optional: permissive (returns None) — use for optional auth

The JWT sub field contains the MongoDB ObjectId string of the user.
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import decode_token
from app.models.mongo_user import UserDocument
from app.services.auth_service import get_user_by_id, get_user_by_email

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")
oauth2_scheme_optional = OAuth2PasswordBearer(
    tokenUrl="/api/v1/auth/login", auto_error=False
)


async def get_current_mongo_user(
    token: str = Depends(oauth2_scheme),
) -> UserDocument:
    """
    Decode the JWT bearer token and return the authenticated UserDocument.
    Raises HTTP 401 if the token is invalid, expired, or the user doesn't exist.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate authentication credentials.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    payload = decode_token(token)
    if payload is None:
        raise credentials_exception

    user_id: str = payload.get("sub")
    if not user_id:
        raise credentials_exception

    user = await get_user_by_id(user_id)
    if user is None or not user.is_active:
        raise credentials_exception

    return user


# ── Backward-compatibility alias used by existing route files ──────────────────
# Many routes import `get_current_user`; alias it to the mongo version so we
# don't need to rename every import immediately.
get_current_user = get_current_mongo_user


async def get_current_user_optional(
    token: str | None = Depends(oauth2_scheme_optional),
) -> UserDocument | None:
    """
    Returns the authenticated user if a valid token is provided, else None.
    Never raises — safe to use on public endpoints that optionally show user data.
    """
    if not token:
        return None

    payload = decode_token(token)
    if not payload:
        return None

    user_id: str = payload.get("sub")
    if not user_id:
        return None

    user = await get_user_by_id(user_id)
    if user and user.is_active:
        return user

    return None


def require_roles(allowed_roles: list[str]):
    """
    Role-based access control decorator.
    Usage:  current_user: UserDocument = Depends(require_roles(["ADMIN"]))
    """
    async def role_checker(
        current_user: UserDocument = Depends(get_current_mongo_user),
    ) -> UserDocument:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{current_user.role}' is not authorized for this operation.",
            )
        return current_user

    return role_checker
