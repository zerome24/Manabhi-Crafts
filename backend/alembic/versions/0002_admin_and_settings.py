"""Add admin role, order payment & status history, and store settings.

Revision ID: 0002_admin_and_settings
Revises: 0001_initial_schema
Create Date: 2026-12-18 22:15:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0002_admin_and_settings"
down_revision: Union[str, Sequence[str], None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(
            sa.Column("role", sa.String(length=20), nullable=False, server_default="customer")
        )
        batch_op.add_column(
            sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true())
        )
        batch_op.create_check_constraint("ck_users_valid_role", "role IN ('customer', 'admin')")
        batch_op.create_index("ix_users_role", ["role"], unique=False)

    with op.batch_alter_table("orders") as batch_op:
        batch_op.add_column(
            sa.Column("is_paid", sa.Boolean(), nullable=False, server_default=sa.false())
        )
        batch_op.add_column(
            sa.Column("paid_amount", sa.Numeric(precision=10, scale=2), nullable=True)
        )
        batch_op.add_column(
            sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.create_check_constraint(
            "ck_orders_paid_amount_non_negative", "paid_amount IS NULL OR paid_amount >= 0"
        )
        batch_op.create_index("ix_orders_is_paid", ["is_paid"], unique=False)

    op.create_table(
        "order_status_history",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("order_id", sa.Integer(), nullable=False),
        sa.Column("from_status", sa.String(length=30), nullable=True),
        sa.Column("to_status", sa.String(length=30), nullable=False),
        sa.Column("changed_by_admin_id", sa.Integer(), nullable=True),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "to_status IN ('pending', 'confirmed', 'processing', 'completed', 'cancelled')",
            name="ck_order_status_history_valid_to_status",
        ),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["changed_by_admin_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_order_status_history_id", "order_status_history", ["id"], unique=False)
    op.create_index(
        "ix_order_status_history_order_id", "order_status_history", ["order_id"], unique=False
    )
    op.create_index(
        "ix_order_status_history_changed_by_admin_id",
        "order_status_history",
        ["changed_by_admin_id"],
        unique=False,
    )

    op.create_table(
        "store_settings",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column(
            "store_name",
            sa.String(length=120),
            nullable=False,
            server_default="MANABHI CRAFTS",
        ),
        sa.Column(
            "store_description",
            sa.Text(),
            nullable=False,
            server_default="Handmade crafts, floral creations, accessories, and thoughtful gifts. Handmade with love.",
        ),
        sa.Column(
            "whatsapp_number",
            sa.String(length=20),
            nullable=False,
            server_default="919177805777",
        ),
        sa.Column("contact_email", sa.String(length=255), nullable=True),
        sa.Column(
            "instagram_url",
            sa.String(length=500),
            nullable=False,
            server_default="https://www.instagram.com/manabhi.crafts/",
        ),
        sa.Column(
            "logo_url",
            sa.String(length=500),
            nullable=False,
            server_default="/images/logo/manabhi-logo.png",
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade() -> None:
    op.drop_table("store_settings")

    op.drop_index(
        "ix_order_status_history_changed_by_admin_id", table_name="order_status_history"
    )
    op.drop_index("ix_order_status_history_order_id", table_name="order_status_history")
    op.drop_index("ix_order_status_history_id", table_name="order_status_history")
    op.drop_table("order_status_history")

    with op.batch_alter_table("orders") as batch_op:
        batch_op.drop_index("ix_orders_is_paid")
        batch_op.drop_constraint("ck_orders_paid_amount_non_negative", type_="check")
        batch_op.drop_column("paid_at")
        batch_op.drop_column("paid_amount")
        batch_op.drop_column("is_paid")

    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_index("ix_users_role")
        batch_op.drop_constraint("ck_users_valid_role", type_="check")
        batch_op.drop_column("is_active")
        batch_op.drop_column("role")
