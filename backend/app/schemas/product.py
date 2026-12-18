from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict

from app.schemas.category import CategoryOut


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: str | None = None
    price: Decimal | None = None
    category_id: int
    category: CategoryOut | None = None
    image_url: str
    secondary_image_url: str | None = None
    badge: str | None = None
    dimensions: str | None = None
    craft_note: str | None = None
    is_featured: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProductListResponse(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    page_size: int
