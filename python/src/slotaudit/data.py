"""Where the files are and how a study's rounds are read."""
from __future__ import annotations

import csv
import io
import json
import os
import urllib.request
from pathlib import Path
from typing import Dict, List, NamedTuple, Optional

SITE = "https://slotaudit.com"
REMOTE = "https://raw.githubusercontent.com/slotaudit/slotaudit-data/main"


class Round(NamedTuple):
    """One paid round as it is in rounds.csv (credits are demo credits, not money)."""

    mode: str
    session: int
    round: int
    cost: float
    paid: float
    free_spin_steps: int


def data_location() -> str:
    """The folder or web address the files are read from.

    Order: the SLOTAUDIT_DATA environment variable (a folder or an https address),
    then a checkout of the data repository around this package, then GitHub.
    """
    configured = os.environ.get("SLOTAUDIT_DATA")
    if configured:
        return configured.rstrip("/\\")
    here = Path(__file__).resolve()
    for parent in here.parents:
        if (parent / "datapackage.json").is_file() and (parent / "studies").is_dir():
            return str(parent)
    return REMOTE


def _cache_dir() -> Path:
    base = os.environ.get("SLOTAUDIT_CACHE") or os.path.join(os.path.expanduser("~"), ".cache", "slotaudit")
    path = Path(base)
    path.mkdir(parents=True, exist_ok=True)
    return path


def _read(relative: str) -> bytes:
    location = data_location()
    if not location.startswith(("http://", "https://")):
        return (Path(location) / relative).read_bytes()
    cached = _cache_dir() / relative.replace("/", "__")
    if cached.is_file():
        return cached.read_bytes()
    request = urllib.request.Request(f"{location}/{relative}", headers={"User-Agent": "slotaudit-python"})
    with urllib.request.urlopen(request, timeout=60) as response:
        body = response.read()
    cached.write_bytes(body)
    return body


def studies() -> List[Dict[str, object]]:
    """Every study in the data: slug, title, study page, file and its size.

    A slot that was counted twice has a second entry, `<study>/repeat`: a count of its own,
    with its own rounds. The two are never added up or averaged.
    """
    package = json.loads(_read("datapackage.json"))
    out = []
    for resource in package["resources"]:
        folder, _, slug_and_file = resource["path"].partition("/")
        slug, _, file = slug_and_file.rpartition("/")
        if (folder, file) != ("studies", "rounds.csv"):
            continue
        out.append({"slug": slug, "title": resource["title"], "page": study_page(slug), "path": resource["path"], "bytes": resource.get("bytes")})
    return out


def study_page(slug: str) -> str:
    """The study page on SlotAudit, the source to credit and link."""
    return f"{SITE}/studies/{slug.split('/')[0]}"


def load_rounds(slug: str, mode: Optional[str] = None) -> List[Round]:
    """All counted rounds of a study, in the order played; only one mode if `mode` is given."""
    text = _read(f"studies/{slug}/rounds.csv").decode("utf-8")
    rows = []
    for row in csv.DictReader(io.StringIO(text)):
        if mode is not None and row["mode"] != mode:
            continue
        rows.append(Round(row["mode"], int(row["session"]), int(row["round"]), float(row["debit_credits"]), float(row["return_credits"]), int(row["free_spin_steps"])))
    if mode is not None and not rows:
        raise ValueError(f"{slug} has no rounds in mode {mode!r}; modes: {', '.join(modes(slug))}")
    return rows


def modes(slug: str) -> List[str]:
    """The modes of a study, as registered before counting.

    So far: standard, ante, bonus_buy, super_bonus_buy, and on The Dog House Megaways
    bonus_buy_raining_wilds and bonus_buy_sticky_wilds, its two bonus buys at the same price.
    """
    manifest = json.loads(_read(f"studies/{slug}/manifest.json"))
    return list(manifest["cohorts"]["targets"])


def stated_rtp(slug: str) -> Dict[str, float]:
    """The RTP in percent the studio's demo states for each mode of the study.

    Empty where the demo states no RTP per mode (The Dog House, for example). Where the studio
    gives a figure of its own, it is in summary.csv, with `stated_rtp_source` "studio" instead of
    "game"; a mode without one has both columns empty there.
    """
    manifest = json.loads(_read(f"studies/{slug}/manifest.json"))
    return {mode: float(value) for mode, value in manifest["measurement"]["rtp"].get("percentByMode", {}).items()}
