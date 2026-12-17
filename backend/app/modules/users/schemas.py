from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime

class CreateUserInput(BaseModel):
    fullname: str = Field(min_length=2, max_length=150)
    password: str = Field(min_length=8, max_length=72)
    email: EmailStr
    terms_of_use: bool

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    fullname: str
    email: EmailStr
    created_at: datetime