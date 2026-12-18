from datetime import datetime
from decimal import Decimal
import re
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.schemas.category import CategoryOut
from app.schemas.order import OrderItemOut, VALID_ORDER_STATUSES
from app.schemas.product import ProductOut
from app.schemas.user import AddressOut


def _normalize_slug(raw: str) -> str:
    cleaned = re.sub(r"[^a-z0-9-]+", "-", raw.strip().lower()).strip("-")
    if not cleaned:
        raise ValueError("Slug must contain alphanumeric characters.")
    return cleaned


def _validate_safe_url(value: str, *, allow_relative: bool = True) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("URL cannot be empty.")
    lower = cleaned.lower()
    if allow_relative and cleaned.startswith("/") and not cleaned.startswith("//"):
        return cleaned
    if lower.startswith("https://") or lower.startswith("http://"):
        return cleaned
    raise ValueError("URL must use http://, https://, or a safe relative path.")


class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    phone: str | None = None
    role: str
    is_active: bool
    created_at: datetime


class AdminProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=180)
    slug: str = Field(min_length=1, max_length=180)
    description: str | None = None
    price: Decimal | None = Field(default=None, ge=0)
    category_id: int
    image_url: str = Field(min_length=1, max_length=500)
    secondary_image_url: str | None = Field(default=None, max_length=500)
    badge: str | None = Field(default=None, max_length=80)
    dimensions: str | None = Field(default=None, max_length=120)
    craft_note: str | None = Field(default=None, max_length=255)
    is_featured: bool = False
    is_active: bool = True

    @field_validator("name", "image_url")
    @classmethod
    def clean_required(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("image_url", "secondary_image_url")
    @classmethod
    def validate_image_urls(cls, v: str | None) -> str | None:
        if v is None or not v.strip():
            return None
        return _validate_safe_url(v, allow_relative=True)

    @field_validator("slug")
    @classmethod
    def clean_slug(cls, v: str) -> str:
        return _normalize_slug(v)


class AdminProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=180)
    slug: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = None
    price: Decimal | None = Field(default=None, ge=0)
    category_id: int | None = None
    image_url: str | None = Field(default=None, min_length=1, max_length=500)
    secondary_image_url: str | None = Field(default=None, max_length=500)
    badge: str | None = Field(default=None, max_length=80)
    dimensions: str | None = Field(default=None, max_length=120)
    craft_note: str | None = Field(default=None, max_length=255)
    is_featured: bool | None = None
    is_active: bool | None = None

    @field_validator("slug")
    @classmethod
    def clean_slug(cls, v: str | None) -> str | None:
        return _normalize_slug(v) if v is not None else None

    @field_validator("image_url", "secondary_image_url")
    @classmethod
    def validate_image_urls(cls, v: str | None) -> str | None:
        if v is None or not v.strip():
            return None
        return _validate_safe_url(v, allow_relative=True)


class AdminCategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    slug: str = Field(min_length=1, max_length=120)
    description: str | None = None

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Category name cannot be empty.")
        return cleaned

    @field_validator("slug")
    @classmethod
    def clean_slug(cls, v: str) -> str:
        return _normalize_slug(v)


class AdminCategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    slug: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = None

    @field_validator("slug")
    @classmethod
    def clean_slug(cls, v: str | None) -> str | None:
        return _normalize_slug(v) if v is not None else None


class AdminCategoryOut(CategoryOut):
    product_count: int = 0


class OrderStatusHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    from_status: str | None = None
    to_status: str
    changed_by_admin_id: int | None = None
    changed_by_admin_name: str | None = None
    note: str | None = None
    created_at: datetime


class AdminOrderOut(BaseModel):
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
    is_paid: bool
    paid_amount: Decimal | None = None
    paid_at: datetime | None = None
    requires_price_confirmation: bool = False
    created_at: datetime
    items: list[OrderItemOut] = []
    status_history: list[OrderStatusHistoryOut] = []


class AdminOrderListResponse(BaseModel):
    items: list[AdminOrderOut]
    total: int
    page: int
    page_size: int


class OrderStatusUpdate(BaseModel):
    status: str
    note: str | None = Field(default=None, max_length=500)

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if cleaned not in VALID_ORDER_STATUSES:
            raise ValueError(
                f"Invalid status. Must be one of: {', '.join(VALID_ORDER_STATUSES)}"
            )
        return cleaned


class OrderPaymentUpdate(BaseModel):
    is_paid: bool
    paid_amount: Decimal | None = Field(default=None, ge=0)
    note: str | None = Field(default=None, max_length=500)


class AdminCustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    phone: str | None = None
    is_active: bool
    created_at: datetime
    orders_count: int = 0


class AdminCustomerListResponse(BaseModel):
    items: list[AdminCustomerOut]
    total: int
    page: int
    page_size: int


class AdminCustomerDetailOut(AdminCustomerOut):
    addresses: list[AddressOut] = []
    orders: list[AdminOrderOut] = []


class StoreSettingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    store_name: str
    store_description: str
    whatsapp_number: str
    contact_email: str | None = None
    instagram_url: str
    logo_url: str
    updated_at: datetime


class StoreSettingsUpdate(BaseModel):
    store_name: str = Field(min_length=1, max_length=120)
    store_description: str = Field(min_length=1, max_length=1000)
    whatsapp_number: str = Field(min_length=10, max_length=20)
    contact_email: str | None = Field(default=None, max_length=255)
    instagram_url: str = Field(min_length=1, max_length=500)
    logo_url: str = Field(min_length=1, max_length=500)

    @field_validator("whatsapp_number")
    @classmethod
    def clean_whatsapp_digits(cls, v: str) -> str:
        digits = re.sub(r"[^\d]", "", v or "")
        if len(digits) == 10 and digits[0] in "6789":
            digits = f"91{digits}"
        if len(digits) < 10 or len(digits) > 15:
            raise ValueError("Enter a valid international WhatsApp number (e.g., 919177805777).")
        return digits

    @field_validator("instagram_url")
    @classmethod
    def validate_instagram_url(cls, v: str) -> str:
        return _validate_safe_url(v, allow_relative=False)

    @field_validator("logo_url")
    @classmethod
    def validate_logo_url(cls, v: str) -> str:
        return _validate_safe_url(v, allow_relative=True)


class PopularProductStat(BaseModel):
    product_id: int
    product_name: str
    total_quantity: int
    order_count: int


class RecentActivityOut(BaseModel):
    id: int
    order_id: int
    from_status: str | None = None
    to_status: str
    admin_name: str | None = None
    note: str | None = None
    created_at: datetime


class DashboardStatsOut(BaseModel):
    total_products: int
    active_products: int
    inactive_products: int
    total_orders: int
    pending_orders: int
    confirmed_orders: int
    processing_orders: int
    completed_orders: int
    cancelled_orders: int
    whatsapp_enquiries_count: int
    confirmed_revenue: Decimal
    paid_orders_count: int
    unpaid_orders_count: int
    total_customers: int
    status_distribution: dict[str, int]
    recent_orders: list[AdminOrderOut]
    latest_products: list[ProductOut]
    popular_products: list[PopularProductStat]
    recent_activity: list[RecentActivityOut]
