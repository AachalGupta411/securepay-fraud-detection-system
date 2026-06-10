"""Pydantic schemas for users."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserBase(BaseModel):
    name: str = Field(..., max_length=120)
    email: EmailStr
    country: str = Field(default="India", max_length=64)


class UserCreate(UserBase):
    pass


class UserRead(UserBase):
    id: int
    risk_score: float
    known_device: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserSummary(BaseModel):
    """Lightweight representation used in transaction listings."""

    id: int
    name: str
    email: EmailStr
    country: str
    risk_score: float

    model_config = ConfigDict(from_attributes=True)
