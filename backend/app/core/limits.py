import time
from collections import defaultdict, deque


class Limiter:
    """Per-user sliding window, in memory. Enough for one instance; use Redis if you ever run several."""

    def __init__(self, per_minute: int, per_day: int):
        self.rules = ((60, per_minute), (86_400, per_day))
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, user: str, now: float | None = None) -> bool:
        now = time.time() if now is None else now
        q = self.hits[user]
        while q and q[0] <= now - 86_400:
            q.popleft()
        if any(sum(t > now - window for t in q) >= limit for window, limit in self.rules):
            return False
        q.append(now)
        return True
