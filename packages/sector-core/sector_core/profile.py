"""Sector profile: deployment-specific presentation choices loaded from data/seeds/sector.yaml.

The profile holds references (metric/entity keys, content keys, source slugs), never statistics. A unified
multi-sector platform can load one profile per sector; the API reads it instead of hard-coding sector items.
"""
from __future__ import annotations

from functools import lru_cache
from typing import Any

import yaml

from .sectors import SECTOR_CONFIGS
from .settings import get_settings


@lru_cache(maxsize=4)
def _load(path: str) -> dict[str, Any]:
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f) or {}


def sector_profile() -> dict[str, Any]:
    settings = get_settings()
    path = settings.seeds_dir / "sector.yaml"
    prof = dict(_load(str(path))) if path.exists() else {}
    cfg = SECTOR_CONFIGS[settings.sector]
    prof.setdefault("slug", cfg.slug)
    prof.setdefault("title", f"{cfg.name} Intelligence Atlas")
    prof.setdefault("profile_sources", [cfg.profile_source, "cisa-sectors"])
    for key in ("overview_kpis", "not_available", "guided_paths", "assistant_examples"):
        prof.setdefault(key, [])
    for key in ("industries", "atlas", "integrations"):
        prof.setdefault(key, {})
    prof["integrations"].setdefault("graph_namespace", cfg.slug)
    return prof
