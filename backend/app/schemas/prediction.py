from typing import Literal

from pydantic import Field, FiniteFloat, PositiveInt

from .base import StrictBaseModel
from .sem import PositiveFiniteFloat, SemDescriptor


class CalcinationCondition(StrictBaseModel):
    temperature_c: PositiveFiniteFloat
    hold_time_h: PositiveFiniteFloat
    oxygen_partial_pressure_atm: FiniteFloat = Field(gt=0, le=1)


class MicrostructurePrediction(StrictBaseModel):
    predicted_d50_um: FiniteFloat = Field(ge=0)
    grain_size_distribution_width: FiniteFloat = Field(ge=0)
    predicted_porosity: FiniteFloat = Field(ge=0, le=1)
    neck_growth_index: FiniteFloat = Field(ge=0)
    surface_area_proxy: FiniteFloat = Field(ge=0)
    confidence: FiniteFloat = Field(ge=0, le=1)


class WhatIfRequest(StrictBaseModel):
    descriptor: SemDescriptor
    condition: CalcinationCondition


class WhatIfResponse(StrictBaseModel):
    prediction: MicrostructurePrediction
    model_type: Literal["mock_deterministic"]


class ProcessMapRequest(StrictBaseModel):
    descriptor: SemDescriptor
    temperature_c_values: list[PositiveFiniteFloat] = Field(min_length=1)
    hold_time_h_values: list[PositiveFiniteFloat] = Field(min_length=1)
    oxygen_partial_pressure_atm: FiniteFloat = Field(gt=0, le=1)


class ProcessMapCell(StrictBaseModel):
    condition: CalcinationCondition
    prediction: MicrostructurePrediction


class ProcessMapResponse(StrictBaseModel):
    grid: list[ProcessMapCell]


class RecommendationTarget(StrictBaseModel):
    d50_um: PositiveFiniteFloat
    porosity: FiniteFloat = Field(ge=0, le=1)
    neck_growth_index: FiniteFloat = Field(ge=0)


class RecommendationRequest(StrictBaseModel):
    descriptor: SemDescriptor
    target: RecommendationTarget
    temperature_c_values: list[PositiveFiniteFloat] = Field(min_length=1)
    hold_time_h_values: list[PositiveFiniteFloat] = Field(min_length=1)
    oxygen_partial_pressure_atm: FiniteFloat = Field(gt=0, le=1)


class RecommendationItem(StrictBaseModel):
    rank: PositiveInt
    condition: CalcinationCondition
    prediction: MicrostructurePrediction
    score: FiniteFloat = Field(ge=0)


class RecommendationResponse(StrictBaseModel):
    recommendations: list[RecommendationItem] = Field(max_length=5)
