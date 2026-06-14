"""Schema import helpers shared by domain services.

The services depend on public schema names from ``backend.app.schemas``. The
fallback imports keep the service layer compatible with a split schema package.
"""

from __future__ import annotations


def get_sem_schemas():
    try:
        from backend.app.schemas import SemAnalyzeResponse, SemDescriptor
    except ImportError:
        from backend.app.schemas.sem import SemAnalyzeResponse, SemDescriptor

    return SemAnalyzeResponse, SemDescriptor


def get_prediction_schemas():
    try:
        from backend.app.schemas import CalcinationCondition, MicrostructurePrediction
    except ImportError:
        from backend.app.schemas.prediction import CalcinationCondition, MicrostructurePrediction

    return CalcinationCondition, MicrostructurePrediction


def get_process_map_schemas():
    try:
        from backend.app.schemas import ProcessMapCell, ProcessMapResponse
    except ImportError:
        from backend.app.schemas.prediction import ProcessMapCell, ProcessMapResponse

    return ProcessMapCell, ProcessMapResponse


def get_recommendation_schemas():
    try:
        from backend.app.schemas import RecommendationItem, RecommendationResponse
    except ImportError:
        from backend.app.schemas.prediction import RecommendationItem, RecommendationResponse

    return RecommendationItem, RecommendationResponse
