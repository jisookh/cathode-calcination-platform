from typing import Annotated, Literal

from pydantic import Field, FiniteFloat, PositiveInt, model_validator

from .base import StrictBaseModel

PositiveFiniteFloat = Annotated[FiniteFloat, Field(gt=0)]


class SemDescriptor(StrictBaseModel):
    lot_id: str = Field(min_length=1)
    material_family: str = Field(min_length=1)
    d10_um: PositiveFiniteFloat
    d50_um: PositiveFiniteFloat
    d90_um: PositiveFiniteFloat
    grain_size_distribution_width: FiniteFloat = Field(ge=0)
    porosity: FiniteFloat = Field(ge=0, le=1)
    pore_size_proxy_um: FiniteFloat = Field(ge=0)
    neck_density: FiniteFloat = Field(ge=0)
    aspect_ratio: FiniteFloat = Field(ge=1)
    roundness: FiniteFloat = Field(ge=0, le=1)
    agglomeration_index: FiniteFloat = Field(ge=0)
    surface_roughness_proxy: FiniteFloat = Field(ge=0)
    surface_area_proxy: FiniteFloat = Field(ge=0)
    confidence: FiniteFloat = Field(ge=0, le=1)

    @model_validator(mode="after")
    def validate_particle_size_order(self) -> "SemDescriptor":
        if not self.d10_um <= self.d50_um <= self.d90_um:
            raise ValueError("particle sizes must satisfy d10_um <= d50_um <= d90_um")
        return self


class SemAnalyzeRequest(StrictBaseModel):
    lot_id: str = Field(min_length=1)
    image_filename: str = Field(min_length=1)
    pixel_size_nm: PositiveFiniteFloat
    magnification: PositiveInt
    material_family: str = Field(min_length=1)


class SemAnalyzeResponse(StrictBaseModel):
    lot_id: str
    segmentation_status: Literal["mocked"]
    descriptor: SemDescriptor


class LotRecord(StrictBaseModel):
    lot_id: str
    material_family: str
    image_filename: str
    stored_image_path: str | None = None
    pixel_size_nm: PositiveFiniteFloat
    magnification: PositiveInt
    segmentation_status: Literal["mocked"]
    analysis_method: Literal["mock_deterministic"]
    descriptor: SemDescriptor
    created_at: str


class LotListResponse(StrictBaseModel):
    lots: list[LotRecord]


class SemUploadResponse(StrictBaseModel):
    lot: LotRecord
