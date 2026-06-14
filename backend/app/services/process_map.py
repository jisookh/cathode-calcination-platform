"""Process map grid generation service."""

from __future__ import annotations

from typing import Any, Iterable

from backend.app.services._schema_imports import get_prediction_schemas, get_process_map_schemas
from backend.app.services.mock_surrogate import predict_microstructure


def generate_process_map(
    descriptor: Any,
    temperature_c_values: Iterable[float],
    hold_time_h_values: Iterable[float],
    oxygen_partial_pressure_atm: float,
) -> Any:
    """Return every temperature x hold-time prediction combination."""

    CalcinationCondition, _ = get_prediction_schemas()
    ProcessMapCell, ProcessMapResponse = get_process_map_schemas()

    grid = []
    for temperature_c in temperature_c_values:
        for hold_time_h in hold_time_h_values:
            condition = CalcinationCondition(
                temperature_c=temperature_c,
                hold_time_h=hold_time_h,
                oxygen_partial_pressure_atm=oxygen_partial_pressure_atm,
            )
            grid.append(
                ProcessMapCell(
                    condition=condition,
                    prediction=predict_microstructure(descriptor, condition),
                )
            )

    return ProcessMapResponse(grid=grid)
