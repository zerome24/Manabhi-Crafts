from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.order import Order, OrderItem, OrderStatusHistory
from app.models.product import Product
from app.models.user import User
from app.schemas.order import OrderCreate


def create_order(
    db: Session,
    payload: OrderCreate,
    current_user: User | None = None,
) -> Order:
    """
    Create a persisted order / WhatsApp enquiry.
    - Looks up every product from the database (never trusts client prices).
    - Uses Decimal arithmetic for all monetary calculations.
    - Forces initial status='pending' (never marks WhatsApp enquiries confirmed).
    """
    order_items: list[OrderItem] = []
    all_priced = True
    subtotal = Decimal("0.00")

    for req_item in payload.items:
        product: Product | None = None
        if req_item.product_id is not None:
            product = db.scalar(
                select(Product).where(
                    Product.id == req_item.product_id,
                    Product.is_active.is_(True),
                )
            )
        elif req_item.product_slug is not None:
            product = db.scalar(
                select(Product).where(
                    Product.slug == req_item.product_slug,
                    Product.is_active.is_(True),
                )
            )

        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="One or more requested products were not found or are inactive.",
            )

        unit_price = product.price
        if unit_price is not None:
            unit_price_dec = Decimal(unit_price).quantize(Decimal("0.01"))
            item_total_dec = (unit_price_dec * Decimal(req_item.quantity)).quantize(
                Decimal("0.01")
            )
            subtotal += item_total_dec
        else:
            unit_price_dec = None
            item_total_dec = None
            all_priced = False

        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name_snapshot=product.name,
                unit_price_snapshot=unit_price_dec,
                quantity=req_item.quantity,
                item_total=item_total_dec,
            )
        )

    order = Order(
        user_id=current_user.id if current_user is not None else None,
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone.strip() if payload.customer_phone else None,
        delivery_address=payload.delivery_address,
        additional_message=(
            payload.additional_message.strip() if payload.additional_message else None
        ),
        subtotal=subtotal.quantize(Decimal("0.01")) if all_priced else None,
        status="pending",
        order_source=payload.order_source.strip() or "whatsapp_enquiry",
        items=order_items,
        status_history=[
            OrderStatusHistory(
                from_status=None,
                to_status="pending",
                changed_by_admin_id=None,
                note="Initial order enquiry submitted.",
            )
        ],
    )

    db.add(order)
    db.commit()
    db.refresh(order)
    return db.scalar(
        select(Order).options(joinedload(Order.items)).where(Order.id == order.id)
    )


def list_user_orders(db: Session, user_id: int) -> list[Order]:
    stmt = (
        select(Order)
        .options(joinedload(Order.items))
        .where(Order.user_id == user_id)
        .order_by(Order.created_at.desc(), Order.id.desc())
    )
    return list(db.scalars(stmt).unique().all())


def get_order_for_user(db: Session, order_id: int, user_id: int) -> Order:
    order = db.scalar(
        select(Order).options(joinedload(Order.items)).where(Order.id == order_id)
    )
    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )
    if order.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this order.",
        )
    return order
