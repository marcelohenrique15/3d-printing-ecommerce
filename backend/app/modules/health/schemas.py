from typing import Literal
from pydantic import BaseModel

BaseResponse = Literal["ok", "error"]

class HealthResponse(BaseModel):
    server: BaseResponse
    database: BaseResponse
    detail: str | None = None