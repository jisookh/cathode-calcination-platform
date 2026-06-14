"""Small value access helpers for schema-backed domain services."""

from __future__ import annotations

from typing import Any


def value(obj: Any, field: str) -> Any:
    if isinstance(obj, dict):
        return obj[field]
    return getattr(obj, field)
