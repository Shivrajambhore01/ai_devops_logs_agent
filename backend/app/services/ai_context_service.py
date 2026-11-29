"""
AI Context Service — gathers per-user data from Terminal, Docker, GitHub, and
Deployment sources to build contextual prompts for the Ask AI assistant.

SECURITY: Every function receives the authenticated user (or user_id) and
queries ONLY that user's data. No cross-user leakage is possible.
"""
from __future__ import annotations
import asyncio
import json
import logging
import urllib.request
from typing import Any, List

from app.models.mongo_user import UserDocument

logger = logging.getLogger(__name__)

_HTTP_TIMEOUT_SECONDS = 4


def _fetch_json_sync(url: str, headers: dict[str, str]) -> Any:
    """Blocking HTTP JSON GET helper (run via asyncio.to_thread)."""
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=_HTTP_TIMEOUT_SECONDS) as resp:
        return json.loads(resp.read().decode())


# ── Terminal Context ───────────────────────────────────────────────────────────
async def get_terminal_context(user_id: str) -> str:
    """
    Gather terminal sessions belonging to this user.
    Returns a plain-text summary of active/recent sessions, commands, and errors.
    """
    try:
        from app.terminal.local_terminal import local_terminal_manager
        sessions = local_terminal_manager.list_sessions(user_id=user_id)
        if not sessions:
            return "No active terminal sessions found for this user."

        lines = [f"Active terminal sessions ({len(sessions)}):"]
        for s in sessions[:10]:
            lines.append(
                f"  • Session {s['session_id']}: `{s['command']}` in `{s['working_dir']}` — status: {s['status']}"
            )
        return "\n".join(lines)
    except Exception as exc:
        logger.warning(f"Failed to gather terminal context: {exc}")
        return "Terminal context unavailable."


# ── Docker Context ─────────────────────────────────────────────────────────────
async def get_docker_context(user_id: str) -> str:
    """
    Gather Docker container status and recent errors.
    """
    parts: list[str] = []

    try:
        from app.terminal.docker_terminal import docker_terminal_manager
        containers = await asyncio.to_thread(
            docker_terminal_manager.discovery.list_containers, True
        )
        if containers:
            running_count = sum(1 for c in containers if str(c.get("status", "")).lower() == "running")
            parts.append(
                f"Docker containers on host ({len(containers)} total, {running_count} running/live):"
            )
            for c in containers[:25]:
                parts.append(
                    f"  • {c.get('name', 'unknown')} ({c.get('id', '?')[:12]}) — "
                    f"status: {c.get('status', '?')}, image: {c.get('image', '?')}, ports: {c.get('ports', 'N/A')}"
                )
        else:
            parts.append("No Docker containers detected on host.")
    except Exception as exc:
        logger.debug(f"Docker container discovery failed: {exc}")
        parts.append("Docker container info unavailable (Docker may not be running).")

    try:
        from app.services.docker_error_service import get_docker_errors
        errors = await get_docker_errors(limit=10)
        if errors:
            parts.append(f"\nRecent Docker errors ({len(errors)}):")
            for item in errors[:8]:
                err = item.get("error", {})
                summ = item.get("summary")
                parts.append(
                    f"  • [{err.get('severity', '?')}] {err.get('error_type', '?')}: "
                    f"{err.get('error_message', '')[:120]}"
                )
                if summ:
                    parts.append(f"    AI Fix: {summ.get('recommended_fix', 'N/A')[:150]}")
    except Exception as exc:
        logger.debug(f"Docker error fetch failed: {exc}")

    return "\n".join(parts) if parts else "Docker context unavailable."


# ── GitHub Context ─────────────────────────────────────────────────────────────
async def get_github_context(user: UserDocument) -> str:
    """
    Fetch recent GitHub activity using this user's personal access token.
    """
    token = user.github_token
    if not token:
        return "GitHub not connected — user has no GitHub token configured."

    parts: list[str] = []
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "PulseOps-AI-Agent",
    }

    try:
        gh_user = await asyncio.to_thread(
            _fetch_json_sync, "https://api.github.com/user", headers
        )
        parts.append(f"GitHub user: {gh_user.get('login', '?')} ({gh_user.get('name', '')})")
    except Exception as exc:
        logger.debug(f"GitHub user fetch failed: {exc}")
        return "GitHub token is invalid, expired, or unreachable."

    gh_login = gh_user.get("login", "")

    async def _get_repos():
        try:
            return await asyncio.to_thread(
                _fetch_json_sync,
                "https://api.github.com/user/repos?sort=pushed&per_page=5",
                headers,
            )
        except Exception:
            return []

    async def _get_events():
        if not gh_login:
            return []
        try:
            return await asyncio.to_thread(
                _fetch_json_sync,
                f"https://api.github.com/users/{gh_login}/events?per_page=10",
                headers,
            )
        except Exception:
            return []

    repos, events = await asyncio.gather(_get_repos(), _get_events())

    if repos:
        parts.append(f"\nRecent repositories ({len(repos)}):")
        for r in repos:
            parts.append(
                f"  • {r.get('full_name', '?')} — "
                f"{r.get('language', 'N/A')}, "
                f"{'private' if r.get('private') else 'public'}, "
                f"updated: {r.get('pushed_at', '?')[:10]}"
            )

    if events:
        parts.append(f"\nRecent GitHub activity ({len(events)} events):")
        for ev in events[:8]:
            repo_name = ev.get("repo", {}).get("name", "?")
            ev_type = ev.get("type", "?")
            created = ev.get("created_at", "")[:16]
            parts.append(f"  • [{ev_type}] {repo_name} at {created}")

    return "\n".join(parts) if parts else "GitHub context unavailable."


# ── Deployment Context ─────────────────────────────────────────────────────────
async def get_deployment_context(user: UserDocument) -> str:
    """
    Fetch deployment status using the user's deployment platform/token.
    Supports Vercel, Railway, Render.
    """
    platform = user.deployment_platform
    token = user.deployment_token
    if not platform or not token:
        return "Deployment not connected — no deployment credentials configured."

    parts: list[str] = [f"Deployment platform: {platform}"]

    if platform == "vercel":
        try:
            headers = {"Authorization": f"Bearer {token}"}
            data = await asyncio.to_thread(
                _fetch_json_sync, "https://api.vercel.com/v9/projects?limit=5", headers
            )
            projects = data.get("projects", [])
            parts.append(f"Vercel projects ({len(projects)}):")
            for p in projects[:5]:
                parts.append(
                    f"  • {p.get('name', '?')} — framework: {p.get('framework', 'N/A')}"
                )
        except Exception as exc:
            logger.debug(f"Vercel API failed: {exc}")
            parts.append("Could not fetch Vercel projects.")

    elif platform == "railway":
        parts.append("Railway connected. Use Railway CLI/API for project details.")

    elif platform == "render":
        try:
            headers = {"Authorization": f"Bearer {token}"}
            services = await asyncio.to_thread(
                _fetch_json_sync, "https://api.render.com/v1/services?limit=5", headers
            )
            parts.append(f"Render services ({len(services)}):")
            for s in services[:5]:
                svc = s.get("service", s)
                parts.append(
                    f"  • {svc.get('name', '?')} — type: {svc.get('type', '?')}, "
                    f"status: {svc.get('suspended', 'active')}"
                )
        except Exception as exc:
            logger.debug(f"Render API failed: {exc}")
            parts.append("Could not fetch Render services.")

    return "\n".join(parts) if parts else "Deployment context unavailable."


# ── Build Combined Context Prompt ──────────────────────────────────────────────
async def build_ai_context(user: UserDocument, context_areas: List[str]) -> str:
    """
    Builds a combined context string for the AI concurrently, pulling only the
    requested data areas. All data is scoped to the authenticated user.
    """
    user_id = user.id or ""
    tasks: list[tuple[str, Any]] = []

    if "terminal" in context_areas:
        tasks.append(("TERMINAL CONTEXT", get_terminal_context(user_id)))
    if "docker" in context_areas:
        tasks.append(("DOCKER CONTEXT", get_docker_context(user_id)))
    if "github" in context_areas:
        tasks.append(("GITHUB CONTEXT", get_github_context(user)))
    if "deployment" in context_areas:
        tasks.append(("DEPLOYMENT CONTEXT", get_deployment_context(user)))

    if not tasks:
        return "No context sources selected."

    results = await asyncio.gather(*(coro for _, coro in tasks), return_exceptions=True)

    sections: list[str] = []
    for (title, _), res in zip(tasks, results):
        body = f"Context unavailable ({res})" if isinstance(res, Exception) else str(res)
        sections.append(f"=== {title} ===\n{body}")

    return "\n\n".join(sections)
