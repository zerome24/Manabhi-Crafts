from collections import defaultdict, deque
from threading import Lock
import time

from fastapi import HTTPException, Request, status

from app.core.config import get_settings


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter for auth endpoints."""

    def __init__(self) -> None:
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def check(self, key: str, max_attempts: int, window_seconds: int) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            q = self._buckets[key]
            while q and q[0] <= cutoff:
                q.popleft()
            if len(q) >= max_attempts:
                retry_after = max(1, int(window_seconds - (now - q[0])) + 1)
                return False, retry_after
            q.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()


_auth_rate_limiter = SlidingWindowRateLimiter()


def reset_rate_limiter() -> None:
    """Clear rate-limiter buckets (used by automated tests)."""
    _auth_rate_limiter.reset()


def _extract_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        first_ip = forwarded.split(",")[0].strip()
        if first_ip:
            return first_ip
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def rate_limit_auth(request: Request) -> None:
    """FastAPI dependency enforcing rate limits on login & registration routes."""
    settings = get_settings()
    if not settings.RATE_LIMIT_ENABLED:
        return

    client_ip = _extract_client_ip(request)
    route_key = f"{request.method}:{request.url.path}:{client_ip}"
    allowed, retry_after = _auth_rate_limiter.check(
        route_key,
        max_attempts=settings.RATE_LIMIT_AUTH_MAX_ATTEMPTS,
        window_seconds=settings.RATE_LIMIT_AUTH_WINDOW_SECONDS,
    )
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many authentication attempts. Please wait a moment and try again.",
            headers={"Retry-After": str(retry_after)},
        )
