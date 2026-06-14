"""Deterministic mock SEM analysis service."""

from __future__ import annotations

import hashlib
from typing import Any

from backend.app.services._schema_imports import get_sem_schemas
from backend.app.services._values import value


def _stable_unit_interval(*parts: object) -> float:
    source = "|".join(str(part) for part in parts)
    digest = hashlib.sha256(source.encode("utf-8")).hexdigest()
    return int(digest[:12], 16) / float(0xFFFFFFFFFFFF)


def analyze_sem(request: Any) -> Any:
    """Return a complete mocked SEM analysis response for input metadata."""

    SemAnalyzeResponse, SemDescriptor = get_sem_schemas()

    lot_id = value(request, "lot_id")
    material_family = value(request, "material_family")
    pixel_size_nm = float(value(request, "pixel_size_nm"))
    magnification = int(value(request, "magnification"))
    image_filename = value(request, "image_filename")

    seed = _stable_unit_interval(lot_id, material_family, image_filename, pixel_size_nm, magnification)
    scale = max(0.85, min(1.2, pixel_size_nm / 25.0))
    mag_adjust = max(0.9, min(1.1, 5000.0 / magnification))

    d50_um = round((0.72 + 0.18 * seed) * scale * mag_adjust, 4)
    d10_um = round(d50_um * (0.48 + 0.04 * seed), 4)
    d90_um = round(d50_um * (1.62 + 0.08 * seed), 4)

    descriptor = SemDescriptor(
        lot_id=lot_id,
        material_family=material_family,
        d10_um=d10_um,
        d50_um=d50_um,
        d90_um=d90_um,
        grain_size_distribution_width=round((d90_um - d10_um) / d50_um, 4),
        porosity=round(0.18 + 0.08 * seed, 4),
        pore_size_proxy_um=round(0.12 + 0.08 * seed, 4),
        neck_density=round(0.28 + 0.16 * seed, 4),
        aspect_ratio=round(1.08 + 0.22 * seed, 4),
        roundness=round(0.74 + 0.12 * (1.0 - seed), 4),
        agglomeration_index=round(0.32 + 0.22 * seed, 4),
        surface_roughness_proxy=round(0.48 + 0.24 * seed, 4),
        surface_area_proxy=round(1.12 - 0.22 * seed, 4),
        confidence=0.74,
    )

    return SemAnalyzeResponse(
        lot_id=lot_id,
        segmentation_status="mocked",
        descriptor=descriptor,
    )
