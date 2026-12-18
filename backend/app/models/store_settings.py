from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class StoreSettings(Base):
    __tablename__ = "store_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    store_name: Mapped[str] = mapped_column(
        String(120), default="MANABHI CRAFTS", nullable=False
    )
    store_description: Mapped[str] = mapped_column(
        Text,
        default="Handmade crafts, floral creations, accessories, and thoughtful gifts. Handmade with love.",
        nullable=False,
    )
    whatsapp_number: Mapped[str] = mapped_column(
        String(20), default="919177805777", nullable=False
    )
    contact_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    instagram_url: Mapped[str] = mapped_column(
        String(500),
        default="https://www.instagram.com/manabhi.crafts/",
        nullable=False,
    )
    logo_url: Mapped[str] = mapped_column(
        String(500),
        default="/images/logo/manabhi-logo.png",
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )
