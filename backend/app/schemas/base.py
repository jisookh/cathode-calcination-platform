from typing import Literal

from pydantic import BaseModel, ConfigDict


class StrictBaseModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class HealthResponse(StrictBaseModel):
    status: Literal["ok"]
