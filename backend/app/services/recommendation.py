"""Condition recommendation service based on deterministic target distance."""

from __future__ import annotations

from typing import Any, Iterable

from backend.app.services._schema_imports import get_prediction_schemas, get_recommendation_schemas
from backend.app.services._values import value
from backend.app.services.mock_surrogate import predict_microstructure


def target_distance_score(prediction: Any, target: Any) -> float:
    """Compute normalized distance to the target morphology."""

    d50_target = float(value(target, "d50_um"))
    porosity_target = float(value(target, "porosity"))
    neck_target = float(value(target, "neck_growth_index"))

    d50_error = (float(value(prediction, "predicted_d50_um")) - d50_target) / d50_target
    porosity_error = (float(value(prediction, "predicted_porosity")) - porosity_target) / max(
        porosity_target, 0.01
    )
    neck_error = (float(value(prediction, "neck_growth_index")) - neck_target) / max(neck_target, 0.01)

    return round(d50_error**2 + porosity_error**2 + neck_error**2, 6)


def recommend_conditions(
    descriptor: Any,
    target: Any,
    temperature_c_values: Iterable[float],
    hold_time_h_values: Iterable[float],
    oxygen_partial_pressure_atm: float,
    limit: int = 5,
) -> Any:
    """Rank candidate conditions by ascending target-distance score."""

    CalcinationCondition, _ = get_prediction_schemas()
    RecommendationItem, RecommendationResponse = get_recommendation_schemas()

    candidates = []
    for temperature_c in temperature_c_values:
        for hold_time_h in hold_time_h_values:
            condition = CalcinationCondition(
                temperature_c=temperature_c,
                hold_time_h=hold_time_h,
                oxygen_partial_pressure_atm=oxygen_partial_pressure_atm,
            )
            prediction = predict_microstructure(descriptor, condition)
            candidates.append(
                {
                    "condition": condition,
                    "prediction": prediction,
                    "score": target_distance_score(prediction, target),
                }
            )

    candidates.sort(
        key=lambda candidate: (
            candidate["score"],
            value(candidate["condition"], "temperature_c"),
            value(candidate["condition"], "hold_time_h"),
        )
    )

    recommendations = [
        RecommendationItem(
            rank=index + 1,
            condition=candidate["condition"],
            prediction=candidate["prediction"],
            score=candidate["score"],
        )
        for index, candidate in enumerate(candidates[:limit])
    ]

    return RecommendationResponse(recommendations=recommendations)
