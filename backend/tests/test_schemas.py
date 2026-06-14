import math

import pytest
from pydantic import ValidationError

from backend.app.schemas import (
    CalcinationCondition,
    MicrostructurePrediction,
    ProcessMapRequest,
    RecommendationRequest,
    RecommendationResponse,
    SemAnalyzeRequest,
    SemAnalyzeResponse,
    SemDescriptor,
    WhatIfRequest,
    WhatIfResponse,
)


def valid_descriptor_payload() -> dict[str, object]:
    return {
        "lot_id": "LOT-001",
        "material_family": "NCM",
        "d10_um": 0.4,
        "d50_um": 0.8,
        "d90_um": 1.4,
        "grain_size_distribution_width": 1.25,
        "porosity": 0.22,
        "pore_size_proxy_um": 0.18,
        "neck_density": 0.35,
        "aspect_ratio": 1.2,
        "roundness": 0.78,
        "agglomeration_index": 0.45,
        "surface_roughness_proxy": 0.62,
        "surface_area_proxy": 1.0,
        "confidence": 0.74,
    }


def valid_prediction_payload() -> dict[str, float]:
    return {
        "predicted_d50_um": 0.95,
        "grain_size_distribution_width": 1.1,
        "predicted_porosity": 0.18,
        "neck_growth_index": 0.5,
        "surface_area_proxy": 0.92,
        "confidence": 0.72,
    }


def test_sem_descriptor_accepts_valid_payload() -> None:
    descriptor = SemDescriptor(**valid_descriptor_payload())

    assert descriptor.lot_id == "LOT-001"
    assert descriptor.d10_um <= descriptor.d50_um <= descriptor.d90_um


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("lot_id", ""),
        ("material_family", ""),
        ("d10_um", 0),
        ("d50_um", -0.1),
        ("d90_um", math.inf),
        ("grain_size_distribution_width", -0.1),
        ("porosity", 1.01),
        ("pore_size_proxy_um", -0.1),
        ("neck_density", -0.1),
        ("aspect_ratio", 0.99),
        ("roundness", -0.1),
        ("agglomeration_index", -0.1),
        ("surface_roughness_proxy", -0.1),
        ("surface_area_proxy", -0.1),
        ("confidence", 1.01),
    ],
)
def test_sem_descriptor_rejects_invalid_fields(field: str, value: object) -> None:
    payload = valid_descriptor_payload()
    payload[field] = value

    with pytest.raises(ValidationError):
        SemDescriptor(**payload)


def test_sem_descriptor_rejects_invalid_particle_size_order() -> None:
    payload = valid_descriptor_payload()
    payload["d10_um"] = 0.9
    payload["d50_um"] = 0.8
    payload["d90_um"] = 1.4

    with pytest.raises(ValidationError, match="d10_um <= d50_um <= d90_um"):
        SemDescriptor(**payload)


def test_sem_descriptor_rejects_extra_fields() -> None:
    payload = valid_descriptor_payload()
    payload["battery_capacity"] = 210

    with pytest.raises(ValidationError):
        SemDescriptor(**payload)


def test_calcination_condition_accepts_valid_payload() -> None:
    condition = CalcinationCondition(
        temperature_c=780.0,
        hold_time_h=8.0,
        oxygen_partial_pressure_atm=0.21,
    )

    assert condition.temperature_c == 780.0


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("temperature_c", 0),
        ("temperature_c", -1),
        ("temperature_c", math.inf),
        ("hold_time_h", 0),
        ("hold_time_h", -1),
        ("oxygen_partial_pressure_atm", 0),
        ("oxygen_partial_pressure_atm", -0.1),
        ("oxygen_partial_pressure_atm", 1.01),
        ("oxygen_partial_pressure_atm", math.inf),
    ],
)
def test_calcination_condition_rejects_invalid_fields(field: str, value: float) -> None:
    payload = {
        "temperature_c": 780.0,
        "hold_time_h": 8.0,
        "oxygen_partial_pressure_atm": 0.21,
    }
    payload[field] = value

    with pytest.raises(ValidationError):
        CalcinationCondition(**payload)


def test_microstructure_prediction_accepts_valid_payload() -> None:
    prediction = MicrostructurePrediction(**valid_prediction_payload())

    assert prediction.predicted_porosity == 0.18


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("predicted_d50_um", -0.1),
        ("grain_size_distribution_width", -0.1),
        ("predicted_porosity", 1.01),
        ("neck_growth_index", -0.1),
        ("surface_area_proxy", -0.1),
        ("confidence", math.nan),
    ],
)
def test_microstructure_prediction_rejects_invalid_fields(
    field: str, value: float
) -> None:
    payload = valid_prediction_payload()
    payload[field] = value

    with pytest.raises(ValidationError):
        MicrostructurePrediction(**payload)


def test_request_and_response_shapes_accept_valid_payloads() -> None:
    descriptor = valid_descriptor_payload()
    condition = {
        "temperature_c": 780.0,
        "hold_time_h": 8.0,
        "oxygen_partial_pressure_atm": 0.21,
    }
    prediction = valid_prediction_payload()

    SemAnalyzeRequest(
        lot_id="LOT-001",
        image_filename="sem_lot_001.png",
        pixel_size_nm=25.0,
        magnification=5000,
        material_family="NCM",
    )
    SemAnalyzeResponse(
        lot_id="LOT-001",
        segmentation_status="mocked",
        descriptor=descriptor,
    )
    WhatIfRequest(descriptor=descriptor, condition=condition)
    WhatIfResponse(prediction=prediction, model_type="mock_deterministic")
    ProcessMapRequest(
        descriptor=descriptor,
        temperature_c_values=[760.0, 780.0],
        hold_time_h_values=[6.0, 8.0],
        oxygen_partial_pressure_atm=0.21,
    )
    RecommendationRequest(
        descriptor=descriptor,
        target={"d50_um": 1.0, "porosity": 0.18, "neck_growth_index": 0.5},
        temperature_c_values=[760.0, 780.0],
        hold_time_h_values=[6.0, 8.0],
        oxygen_partial_pressure_atm=0.21,
    )


def test_process_map_request_rejects_empty_value_arrays() -> None:
    with pytest.raises(ValidationError):
        ProcessMapRequest(
            descriptor=valid_descriptor_payload(),
            temperature_c_values=[],
            hold_time_h_values=[8.0],
            oxygen_partial_pressure_atm=0.21,
        )


def test_recommendation_response_rejects_more_than_five_items() -> None:
    item = {
        "rank": 1,
        "condition": {
            "temperature_c": 780.0,
            "hold_time_h": 8.0,
            "oxygen_partial_pressure_atm": 0.21,
        },
        "prediction": valid_prediction_payload(),
        "score": 0.0,
    }

    with pytest.raises(ValidationError):
        RecommendationResponse(recommendations=[item] * 6)
