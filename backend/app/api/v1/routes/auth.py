"""
Auth routes — email/password registration & login backed by MongoDB Atlas.
Per-user data isolation is achieved by embedding user_id on all documents.
"""
import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, status, Depends

from app.core.security import create_access_token
from app.core.dependencies import get_current_mongo_user
from app.models.mongo_user import UserDocument
from app.services.auth_service import (
    create_user,
    authenticate_user,
    get_user_by_email,
    set_reset_token,
    reset_user_password,
    update_github_token,
)
from app.schemas.auth import (
    Token,
    LoginRequest,
    UserCreate,
    UserResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    GitHubTokenUpdate,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _to_response(user: UserDocument) -> UserResponse:
    """Map a UserDocument to the public UserResponse schema."""
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        has_github_token=bool(user.github_token and user.github_token.strip()),
        deployment_platform=user.deployment_platform,
        has_deployment_token=bool(user.deployment_token and user.deployment_token.strip()),
        created_at=user.created_at,
    )


# ─── Register ─────────────────────────────────────────────────────────────────

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
async def register_user(payload: UserCreate):
    """
    Create a new user with email + password.
    Passwords are bcrypt-hashed before storage.
    Returns the created user (without sensitive fields).
    """
    try:
        user = await create_user(
            email=payload.email,
            password=payload.password,
            full_name=payload.full_name,
            role=payload.role,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    return _to_response(user)


# ─── Login ────────────────────────────────────────────────────────────────────

@router.post(
    "/login",
    response_model=Token,
    summary="Login with email and password",
)
async def login(payload: LoginRequest):
    """
    Authenticate with email + password.
    Returns a signed JWT bearer token (24-hour expiry).
    """
    user = await authenticate_user(payload.email, payload.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password. Please check your credentials and try again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Encode both user_id and email in the token subject
    access_token = create_access_token(subject=user.id)
    return Token(access_token=access_token, token_type="bearer")


# ─── Get Current User ─────────────────────────────────────────────────────────

@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get the currently authenticated user",
)
async def get_me(current_user: UserDocument = Depends(get_current_mongo_user)):
    """Return the authenticated user's profile."""
    return _to_response(current_user)


# ─── Forgot Password ──────────────────────────────────────────────────────────

@router.post(
    "/forgot-password",
    summary="Request a password reset token",
)
async def forgot_password(payload: ForgotPasswordRequest):
    """
    Generate a reset token for the given email.
    In production, send via email; here we return the token directly for dev use.
    """
    user = await get_user_by_email(payload.email)

    if not user:
        # Don't leak whether the email exists
        return {
            "message": "If that email is registered, a reset token has been generated.",
            "reset_token": None,
        }

    reset_token = str(uuid.uuid4())[:8].upper()
    expires_at = datetime.utcnow() + timedelta(minutes=30)
    await set_reset_token(payload.email, reset_token, expires_at)

    return {
        "message": f"Reset token generated for {payload.email}",
        "reset_token": reset_token,   # TODO: email this in production
    }


# ─── Reset Password ───────────────────────────────────────────────────────────

@router.post(
    "/reset-password",
    summary="Reset password using a token",
)
async def reset_password(payload: ResetPasswordRequest):
    """Verify the reset token and update the user's password."""
    user = await get_user_by_email(payload.email)

    if not user or not user.reset_token:
        raise HTTPException(status_code=400, detail="Invalid password reset request.")

    if user.reset_token.upper() != payload.reset_token.upper():
        raise HTTPException(status_code=400, detail="Invalid or incorrect reset token.")

    if user.reset_token_expires and user.reset_token_expires < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Reset token has expired. Please request a new one.")

    success = await reset_user_password(payload.email, payload.new_password)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to update password. Please try again.")

    return {"message": "Password updated successfully. You may now log in with your new password."}


# ─── GitHub Token ─────────────────────────────────────────────────────────────

@router.put(
    "/github-token",
    response_model=UserResponse,
    summary="Save or update the user's GitHub Personal Access Token",
)
async def update_github_token_route(
    payload: GitHubTokenUpdate,
    current_user: UserDocument = Depends(get_current_mongo_user),
):
    """Store the GitHub PAT for the authenticated user (encrypted at rest via Atlas)."""
    updated = await update_github_token(current_user.id, payload.github_token.strip())
    if not updated:
        raise HTTPException(status_code=500, detail="Failed to update GitHub token.")
    return _to_response(updated)


@router.delete(
    "/github-token",
    response_model=UserResponse,
    summary="Disconnect the user's GitHub token",
)
async def disconnect_github_token(
    current_user: UserDocument = Depends(get_current_mongo_user),
):
    """Remove the stored GitHub PAT for the authenticated user."""
    updated = await update_github_token(current_user.id, None)
    if not updated:
        raise HTTPException(status_code=500, detail="Failed to remove GitHub token.")
    return _to_response(updated)
