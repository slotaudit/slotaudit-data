"""Returns, stretches and simple session simulation from a list of rounds."""
from __future__ import annotations

import random
from typing import List, Optional, Sequence

from .data import Round


def return_percent(rounds: Sequence[Round]) -> float:
    """What the rounds paid back, in percent of what they cost."""
    cost = sum(r.cost for r in rounds)
    if cost <= 0:
        raise ValueError("no stake in these rounds")
    return 100.0 * sum(r.paid for r in rounds) / cost


def quantile(sorted_values: Sequence[float], p: float) -> float:
    """Quantile with linear interpolation between the two nearest values (the rule the study pages use)."""
    if not sorted_values:
        raise ValueError("no values")
    at = (len(sorted_values) - 1) * p
    low = int(at // 1)
    high = min(low + 1, len(sorted_values) - 1) if at > low else low
    return sorted_values[low] + (sorted_values[high] - sorted_values[low]) * (at - low)


def stretch_returns(rounds: Sequence[Round], size: int = 100) -> List[float]:
    """Return of each run of `size` consecutive paid rounds, in percent of its cost, sorted.

    The rounds are taken in the order played with sessions end to end, as on the study pages.
    Pass the rounds of one mode only.
    """
    if size < 1:
        raise ValueError("size must be at least 1")
    modes = {r.mode for r in rounds}
    if len(modes) > 1:
        raise ValueError(f"pass one mode at a time, got {sorted(modes)}")
    out = []
    for start in range(0, len(rounds) - size + 1, size):
        chunk = rounds[start:start + size]
        out.append(100.0 * sum(r.paid for r in chunk) / sum(r.cost for r in chunk))
    return sorted(out)


def middle_stretch(rounds: Sequence[Round], size: int = 100) -> float:
    """The median return of the real stretches of `size` rounds: what "usually" happens over that many spins."""
    return quantile(stretch_returns(rounds, size), 0.5)


def simulate_sessions(rounds: Sequence[Round], spins: int = 100, sessions: int = 10000, seed: Optional[int] = None) -> List[float]:
    """Simulated sessions of `spins` rounds, each drawn at random (with replacement) from the counted rounds.

    Returns each session's return in percent of its stake, sorted. Paid rounds of these games are independent
    draws, so this resampling is a fair way to ask "what if I played N spins", but it can never produce a
    round the count did not see: rare top wins are under-represented in any sample.
    """
    if not rounds:
        raise ValueError("no rounds")
    rng = random.Random(seed)
    pool = list(rounds)
    out = []
    for _ in range(sessions):
        picks = rng.choices(pool, k=spins)
        out.append(100.0 * sum(r.paid for r in picks) / sum(r.cost for r in picks))
    return sorted(out)


def to_dataframe(rounds: Sequence[Round]):
    """The rounds as a pandas DataFrame (needs pandas)."""
    import pandas as pd

    return pd.DataFrame(rounds, columns=Round._fields)
