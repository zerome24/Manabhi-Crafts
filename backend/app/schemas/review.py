from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ReviewCreate(BaseModel):
    product_id: int
    rating: int = Field(ge=1, le=5)
    review_text: str = Field(min_length=3, max_length=2000)

    @field_validator("review_text")
    @classmethod
    def clean_review_text(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise ValueError("Review text must be at least 3 characters.")
        return cleaned


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    product_id: int
    rating: int
    review_text: str
    created_at: datetime
