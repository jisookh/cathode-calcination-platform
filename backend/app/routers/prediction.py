from fastapi import APIRouter

from backend.app.schemas import (
    ProcessMapRequest,
    ProcessMapResponse,
    RecommendationRequest,
    RecommendationResponse,
    WhatIfRequest,
    WhatIfResponse,
)
from backend.app.services.mock_surrogate import MODEL_TYPE, predict_microstructure
from backend.app.services.process_map import generate_process_map
from backend.app.services.recommendation import recommend_conditions

router = APIRouter(tags=["prediction"])


@router.post("/api/predict/what-if", response_model=WhatIfResponse)
def predict_what_if(request: WhatIfRequest) -> WhatIfResponse:
    return WhatIfResponse(
        prediction=predict_microstructure(request.descriptor, request.condition),
        model_type=MODEL_TYPE,
    )


@router.post("/api/process-map", response_model=ProcessMapResponse)
def create_process_map(request: ProcessMapRequest) -> ProcessMapResponse:
    return generate_process_map(
        descriptor=request.descriptor,
        temperature_c_values=request.temperature_c_values,
        hold_time_h_values=request.hold_time_h_values,
        oxygen_partial_pressure_atm=request.oxygen_partial_pressure_atm,
    )


@router.post("/api/recommend", response_model=RecommendationResponse)
def recommend_calcination_conditions(
    request: RecommendationRequest,
) -> RecommendationResponse:
    return recommend_conditions(
        descriptor=request.descriptor,
        target=request.target,
        temperature_c_values=request.temperature_c_values,
        hold_time_h_values=request.hold_time_h_values,
        oxygen_partial_pressure_atm=request.oxygen_partial_pressure_atm,
    )

