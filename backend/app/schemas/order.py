from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

VALID_ORDER_STATUSES = (
    "pending",
    "confirmed",
    "processing",
    "completed",
    "cancelled",
)


class OrderItemCreate(BaseModel):
    product_id: int | None = None
    product_slug: str | None = None
    quantity: int = Field(ge=1, le=99)

    @model_validator(mode="after")
    def check_identifier(self):
        if self.product_id is None and not (self.product_slug and self.product_slug.strip()):
            raise ValueError("Either product_id or product_slug must be provided.")
        if self.product_slug is not None:
            self.product_slug = self.product_slug.strip()
        return self


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=1, max_length=120)
    customer_phone: str | None = Field(default=None, max_length=20)
    delivery_address: str = Field(min_length=1, max_length=1000)
    additional_message: str | None = Field(default=None, max_length=1000)
    order_source: str = Field(default="whatsapp_enquiry", max_length=30)
    items: list[OrderItemCreate] = Field(min_length=1)

    @field_validator("customer_name", "delivery_address")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    product_name_snapshot: str
    unit_price_snapshot: Decimal | None = None
    quantity: int
    item_total: Decimal | None = None


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None = None
    customer_name: str
    customer_phone: str | None = None
    delivery_address: str
    additional_message: str | None = None
    subtotal: Decimal | None = None
    status: str
    order_source: str
    requires_price_confirmation: bool = False
    created_at: datetime
    items: list[OrderItemOut]
