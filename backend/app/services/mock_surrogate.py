"""Deterministic mock surrogate model for calcination what-if prediction."""

from __future__ import annotations

from typing import Any

from backend.app.services._schema_imports import get_prediction_schemas
from backend.app.services._values import value

MODEL_TYPE = "mock_deterministic"


def _growth_index(condition: Any) -> float:
    temperature_c = float(value(condition, "temperature_c"))
    hold_time_h = float(value(condition, "hold_time_h"))
    oxygen_partial_pressure_atm = float(value(condition, "oxygen_partial_pressure_atm"))

    temperature_term = max(0.0, (temperature_c - 650.0) / 250.0)
    time_term = hold_time_h**0.5 / 4.0
    oxygen_term = 0.85 + 0.3 * oxygen_partial_pressure_atm
    return temperature_term * time_term * oxygen_term


def predict_microstructure(descriptor: Any, condition: Any) -> Any:
    """Predict post-calcination morphology using deterministic mock trends."""

    _, MicrostructurePrediction = get_prediction_schemas()

    growth = _growth_index(condition)
    base_d50 = float(value(descriptor, "d50_um"))
    base_width = float(value(descriptor, "grain_size_distribution_width"))
    base_porosity = float(value(descriptor, "porosity"))
    base_neck_density = float(value(descriptor, "neck_density"))
    base_surface_area = float(value(descriptor, "surface_area_proxy"))
    descriptor_confidence = float(value(descriptor, "confidence"))

    predicted_d50_um = base_d50 * (1.0 + 0.34 * growth)
    predicted_porosity = base_porosity * max(0.35, 1.0 - 0.28 * growth)
    neck_growth_index = base_neck_density + 0.52 * growth
    surface_area_proxy = base_surface_area / (1.0 + 0.24 * growth)
    width = base_width * (1.0 + 0.04 * growth)
    confidence = min(0.95, max(0.0, descriptor_confidence - 0.04 + 0.02 * min(growth, 1.0)))

    return MicrostructurePrediction(
        predicted_d50_um=round(predicted_d50_um, 4),
        grain_size_distribution_width=round(width, 4),
        predicted_porosity=round(max(0.0, min(1.0, predicted_porosity)), 4),
        neck_growth_index=round(max(0.0, neck_growth_index), 4),
        surface_area_proxy=round(max(0.0, surface_area_proxy), 4),
        confidence=round(confidence, 4),
    )
