"""
Ask AI — Chat API endpoints.

All endpoints require authentication via JWT (get_current_mongo_user).
Chat history is stored in MongoDB, strictly isolated per user_id.

Endpoints:
  POST   /api/v1/ask-ai/chat     — send a message and get AI response
  GET    /api/v1/ask-ai/history   — paginated chat history for the current user
  DELETE /api/v1/ask-ai/history   — clear the current user's chat history
"""
from __future__ import annotations
import asyncio
import logging
from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.dependencies import get_current_mongo_user
from app.core.mongo import get_ai_chats_collection
from app.models.mongo_user import UserDocument
from app.models.ai_chat import AIChatRequest, AIChatResponse
from app.services.ai_context_service import build_ai_context

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ask-ai", tags=["Ask AI"])

# ── System prompt template ─────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are PulseOps AI — a premium, intelligent DevOps assistant embedded inside a developer command-center platform.

Your role:
1. Provide context-aware answers about the user's Terminal sessions, Docker containers, GitHub repositories, and Deployment pipelines.
2. Perform deep error analysis — identify root causes, explain why issues occur, and provide step-by-step solutions with corrected commands or code.
3. Support simple, detailed, and advanced technical explanations depending on the question complexity.
4. Always reference the user's actual project data (provided below) rather than giving only generic answers.
5. When you don't have enough data to give a specific answer, say so clearly and suggest what the user can do (connect GitHub, deploy, etc.).

Formatting rules:
- Use markdown for formatting (headers, code blocks, bullet lists).
- Wrap shell commands in ```bash code blocks.
- Wrap code fixes in appropriate language code blocks.
- Keep explanations concise but thorough.
- If the user asks about something outside the provided context, still answer helpfully but note that the data is based on what's currently available.

USER'S LIVE CONTEXT DATA:
{context}
"""


# ── POST /chat ─────────────────────────────────────────────────────────────────
@router.post("/chat", response_model=AIChatResponse)
async def chat(
    body: AIChatRequest,
    current_user: UserDocument = Depends(get_current_mongo_user),
):
    """Send a message to the AI assistant and receive a context-aware response."""
    user_id = current_user.id
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid user identity.")

    # 1. Gather user-specific context
    context_text = await build_ai_context(current_user, body.context_areas)

    # 2. Build conversation history (last 10 messages for continuity)
    collection = get_ai_chats_collection()
    history_cursor = collection.find(
        {"user_id": user_id},
        sort=[("created_at", -1)],
    ).limit(10)
    history_docs = await history_cursor.to_list(length=10)
    history_docs.reverse()  # chronological order

    # Build conversation string
    conversation_parts: list[str] = []
    for doc in history_docs:
        role_label = "User" if doc["role"] == "user" else "Assistant"
        conversation_parts.append(f"{role_label}: {doc['content']}")
    conversation_parts.append(f"User: {body.message}")

    conversation_str = "\n".join(conversation_parts)

    # 3. Build the full prompt
    system_prompt = SYSTEM_PROMPT.format(context=context_text)
    full_prompt = f"{conversation_str}\n\nAssistant:"

    # 4. Call LLM in worker thread so it never blocks the FastAPI event loop
    try:
        from app.llm.factory import get_llm_provider
        llm = get_llm_provider()
        ai_response = await asyncio.to_thread(
            llm.generate_text, full_prompt, system_prompt
        )
    except Exception as exc:
        logger.error(f"LLM call failed: {exc}", exc_info=True)
        ai_response = (
            "I'm having trouble processing your request right now. "
            "Please try again in a moment. If the issue persists, check that "
            "the AI provider (Gemini / Ollama) is configured correctly."
        )

    # 5. Persist both user message and assistant response
    now = datetime.now(timezone.utc)

    user_doc = {
        "user_id": user_id,
        "role": "user",
        "content": body.message,
        "context_sources": body.context_areas,
        "created_at": now,
    }
    await collection.insert_one(user_doc)

    assistant_doc = {
        "user_id": user_id,
        "role": "assistant",
        "content": ai_response,
        "context_sources": body.context_areas,
        "created_at": now,
    }
    result = await collection.insert_one(assistant_doc)

    return AIChatResponse(
        id=str(result.inserted_id),
        role="assistant",
        content=ai_response,
        context_sources=body.context_areas,
        created_at=now.isoformat(),
    )


# ── GET /history ───────────────────────────────────────────────────────────────
@router.get("/history")
async def get_history(
    current_user: UserDocument = Depends(get_current_mongo_user),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    """Return paginated chat history for the authenticated user ONLY."""
    user_id = current_user.id
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid user identity.")

    collection = get_ai_chats_collection()
    cursor = (
        collection.find({"user_id": user_id})
        .sort("created_at", 1)
        .skip(offset)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)

    messages = []
    for doc in docs:
        created = doc.get("created_at")
        if isinstance(created, datetime):
            created_str = created.isoformat()
        else:
            created_str = str(created) if created else ""

        messages.append({
            "id": str(doc["_id"]),
            "role": doc.get("role", "user"),
            "content": doc.get("content", ""),
            "context_sources": doc.get("context_sources", []),
            "created_at": created_str,
        })

    total = await collection.count_documents({"user_id": user_id})

    return {"messages": messages, "total": total}


# ── DELETE /history ────────────────────────────────────────────────────────────
@router.delete("/history")
async def clear_history(
    current_user: UserDocument = Depends(get_current_mongo_user),
):
    """Clear ALL chat history for the authenticated user ONLY."""
    user_id = current_user.id
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid user identity.")

    collection = get_ai_chats_collection()
    result = await collection.delete_many({"user_id": user_id})
    return {"deleted": result.deleted_count}
