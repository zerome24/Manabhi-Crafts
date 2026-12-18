from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.dependencies import require_admin_user
from app.core.rate_limit import rate_limit_auth
from app.core.security import create_access_token
from app.db.session import get_db
from app.models.category import Category
from app.models.order import Order, OrderItem, OrderStatusHistory
from app.models.product import Product
from app.models.store_settings import StoreSettings
from app.models.user import User
from app.schemas.admin import (
    AdminCategoryCreate,
    AdminCategoryOut,
    AdminCategoryUpdate,
    AdminCustomerDetailOut,
    AdminCustomerListResponse,
    AdminCustomerOut,
    AdminOrderListResponse,
    AdminOrderOut,
    AdminProductCreate,
    AdminProductUpdate,
    AdminUserOut,
    DashboardStatsOut,
    OrderPaymentUpdate,
    OrderStatusHistoryOut,
    OrderStatusUpdate,
    PopularProductStat,
    RecentActivityOut,
    StoreSettingsOut,
    StoreSettingsUpdate,
)
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.product import ProductListResponse, ProductOut
from app.services.auth_service import authenticate_user
from app.services.storage_service import save_product_image

router = APIRouter(prefix="/admin", tags=["Admin"])


def _serialize_order(order: Order) -> AdminOrderOut:
    history_out = []
    for entry in order.status_history:
        history_out.append(
            OrderStatusHistoryOut(
                id=entry.id,
                from_status=entry.from_status,
                to_status=entry.to_status,
                changed_by_admin_id=entry.changed_by_admin_id,
                changed_by_admin_name=(
                    entry.changed_by_admin.full_name
                    if entry.changed_by_admin is not None
                    else None
                ),
                note=entry.note,
                created_at=entry.created_at,
            )
        )
    return AdminOrderOut(
        id=order.id,
        user_id=order.user_id,
        customer_name=order.customer_name,
        customer_phone=order.customer_phone,
        delivery_address=order.delivery_address,
        additional_message=order.additional_message,
        subtotal=order.subtotal,
        status=order.status,
        order_source=order.order_source,
        is_paid=order.is_paid,
        paid_amount=order.paid_amount,
        paid_at=order.paid_at,
        requires_price_confirmation=order.requires_price_confirmation,
        created_at=order.created_at,
        items=order.items,
        status_history=history_out,
    )


# --- Admin Auth ---
@router.post(
    "/auth/login",
    response_model=TokenResponse,
    dependencies=[Depends(rate_limit_auth)],
)
def admin_login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, payload.email, payload.password)
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive.",
        )
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges are required.",
        )
    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(access_token=token)


@router.get("/auth/me", response_model=AdminUserOut)
def admin_me(admin_user: User = Depends(require_admin_user)):
    return admin_user


# --- Dashboard Overview ---
@router.get("/dashboard", response_model=DashboardStatsOut)
def get_dashboard_overview(
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    total_products = db.scalar(select(func.count(Product.id))) or 0
    active_products = (
        db.scalar(select(func.count(Product.id)).where(Product.is_active.is_(True))) or 0
    )
    inactive_products = total_products - active_products

    total_orders = db.scalar(select(func.count(Order.id))) or 0
    pending_orders = (
        db.scalar(select(func.count(Order.id)).where(Order.status == "pending")) or 0
    )
    confirmed_orders = (
        db.scalar(select(func.count(Order.id)).where(Order.status == "confirmed")) or 0
    )
    processing_orders = (
        db.scalar(select(func.count(Order.id)).where(Order.status == "processing")) or 0
    )
    completed_orders = (
        db.scalar(select(func.count(Order.id)).where(Order.status == "completed")) or 0
    )
    cancelled_orders = (
        db.scalar(select(func.count(Order.id)).where(Order.status == "cancelled")) or 0
    )
    whatsapp_enquiries_count = (
        db.scalar(
            select(func.count(Order.id)).where(Order.order_source == "whatsapp_enquiry")
        )
        or 0
    )

    # Revenue is strictly summed from financially confirmed (is_paid=True, non-cancelled) orders
    confirmed_revenue_raw = db.scalar(
        select(func.coalesce(func.sum(Order.paid_amount), 0)).where(
            Order.is_paid.is_(True),
            Order.status != "cancelled",
        )
    )
    confirmed_revenue = Decimal(confirmed_revenue_raw or 0).quantize(Decimal("0.01"))
    paid_orders_count = (
        db.scalar(
            select(func.count(Order.id)).where(
                Order.is_paid.is_(True),
                Order.status != "cancelled",
            )
        )
        or 0
    )
    unpaid_orders_count = total_orders - paid_orders_count

    total_customers = (
        db.scalar(select(func.count(User.id)).where(User.role == "customer")) or 0
    )

    recent_orders_rows = list(
        db.scalars(
            select(Order)
            .options(
                joinedload(Order.items),
                joinedload(Order.status_history).joinedload(
                    OrderStatusHistory.changed_by_admin
                ),
            )
            .order_by(Order.created_at.desc(), Order.id.desc())
            .limit(5)
        )
        .unique()
        .all()
    )

    latest_products_rows = list(
        db.scalars(
            select(Product)
            .options(joinedload(Product.category))
            .order_by(Product.created_at.desc(), Product.id.desc())
            .limit(5)
        )
        .unique()
        .all()
    )

    popular_rows = db.execute(
        select(
            OrderItem.product_id,
            OrderItem.product_name_snapshot,
            func.sum(OrderItem.quantity).label("total_qty"),
            func.count(func.distinct(OrderItem.order_id)).label("ord_count"),
        )
        .join(Order, OrderItem.order_id == Order.id)
        .where(Order.status != "cancelled")
        .group_by(OrderItem.product_id, OrderItem.product_name_snapshot)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(5)
    ).all()

    popular_products = [
        PopularProductStat(
            product_id=row.product_id,
            product_name=row.product_name_snapshot,
            total_quantity=int(row.total_qty or 0),
            order_count=int(row.ord_count or 0),
        )
        for row in popular_rows
    ]

    activity_rows = list(
        db.scalars(
            select(OrderStatusHistory)
            .options(joinedload(OrderStatusHistory.changed_by_admin))
            .order_by(OrderStatusHistory.created_at.desc(), OrderStatusHistory.id.desc())
            .limit(8)
        ).all()
    )
    recent_activity = [
        RecentActivityOut(
            id=act.id,
            order_id=act.order_id,
            from_status=act.from_status,
            to_status=act.to_status,
            admin_name=(
                act.changed_by_admin.full_name
                if act.changed_by_admin is not None
                else None
            ),
            note=act.note,
            created_at=act.created_at,
        )
        for act in activity_rows
    ]

    return DashboardStatsOut(
        total_products=total_products,
        active_products=active_products,
        inactive_products=inactive_products,
        total_orders=total_orders,
        pending_orders=pending_orders,
        confirmed_orders=confirmed_orders,
        processing_orders=processing_orders,
        completed_orders=completed_orders,
        cancelled_orders=cancelled_orders,
        whatsapp_enquiries_count=whatsapp_enquiries_count,
        confirmed_revenue=confirmed_revenue,
        paid_orders_count=paid_orders_count,
        unpaid_orders_count=unpaid_orders_count,
        total_customers=total_customers,
        status_distribution={
            "pending": pending_orders,
            "confirmed": confirmed_orders,
            "processing": processing_orders,
            "completed": completed_orders,
            "cancelled": cancelled_orders,
        },
        recent_orders=[_serialize_order(o) for o in recent_orders_rows],
        latest_products=latest_products_rows,
        popular_products=popular_products,
        recent_activity=recent_activity,
    )


# --- Image Upload ---
@router.post("/uploads/product-image")
async def upload_product_image(
    file: UploadFile = File(...),
    _: User = Depends(require_admin_user),
):
    return await save_product_image(file)


# --- Product Management ---
@router.get("/products", response_model=ProductListResponse)
def admin_list_products(
    search: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    status_filter: str = Query(default="all", pattern="^(all|active|inactive)$"),
    sort: str = Query(
        default="newest",
        pattern="^(newest|featured|alpha_asc|alpha_desc|price_asc|price_desc)$",
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    stmt = select(Product).options(joinedload(Product.category))

    if status_filter == "active":
        stmt = stmt.where(Product.is_active.is_(True))
    elif status_filter == "inactive":
        stmt = stmt.where(Product.is_active.is_(False))

    if category and category != "all":
        stmt = stmt.join(Product.category).where(Category.slug == category)

    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Product.name.ilike(term),
                Product.slug.ilike(term),
                Product.description.ilike(term),
            )
        )

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    if sort == "featured":
        ordered = stmt.order_by(Product.is_featured.desc(), Product.id.desc())
    elif sort == "alpha_asc":
        ordered = stmt.order_by(Product.name.asc())
    elif sort == "alpha_desc":
        ordered = stmt.order_by(Product.name.desc())
    elif sort == "price_asc":
        nulls_last = case((Product.price.is_(None), 1), else_=0)
        ordered = stmt.order_by(nulls_last.asc(), Product.price.asc(), Product.id.asc())
    elif sort == "price_desc":
        nulls_last = case((Product.price.is_(None), 1), else_=0)
        ordered = stmt.order_by(nulls_last.asc(), Product.price.desc(), Product.id.asc())
    else:
        ordered = stmt.order_by(Product.created_at.desc(), Product.id.desc())

    offset = (page - 1) * page_size
    items = list(db.scalars(ordered.offset(offset).limit(page_size)).unique().all())
    return ProductListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/products/{product_id}", response_model=ProductOut)
def admin_get_product(
    product_id: int,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    product = db.scalar(
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.id == product_id)
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return product


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    payload: AdminProductCreate,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    if db.get(Category, payload.category_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    if db.scalar(select(Product).where(Product.slug == payload.slug)) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A product with this slug already exists.",
        )

    product = Product(
        name=payload.name,
        slug=payload.slug,
        description=payload.description,
        price=payload.price,
        category_id=payload.category_id,
        image_url=payload.image_url,
        secondary_image_url=payload.secondary_image_url,
        badge=payload.badge,
        dimensions=payload.dimensions,
        craft_note=payload.craft_note,
        is_featured=payload.is_featured,
        is_active=payload.is_active,
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    return db.scalar(
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.id == product.id)
    )


@router.put("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: int,
    payload: AdminProductUpdate,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    if payload.category_id is not None and db.get(Category, payload.category_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    if payload.slug is not None and payload.slug != product.slug:
        if db.scalar(select(Product).where(Product.slug == payload.slug)) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A product with this slug already exists.",
            )

    for field in payload.model_fields_set:
        setattr(product, field, getattr(payload, field))

    db.add(product)
    db.commit()
    return db.scalar(
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.id == product.id)
    )


@router.patch("/products/{product_id}/toggle-active", response_model=ProductOut)
def admin_toggle_product_active(
    product_id: int,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    product.is_active = not product.is_active
    db.add(product)
    db.commit()
    return db.scalar(
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.id == product.id)
    )


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    has_orders = db.scalar(
        select(func.count(OrderItem.id)).where(OrderItem.product_id == product_id)
    )
    if has_orders:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This product is linked to existing orders and cannot be permanently deleted. Deactivate it instead.",
        )

    db.delete(product)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Category Management ---
@router.get("/categories", response_model=list[AdminCategoryOut])
def admin_list_categories(
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(Category, func.count(Product.id).label("prod_count"))
        .outerjoin(Product, Category.id == Product.category_id)
        .group_by(Category.id)
        .order_by(Category.id.asc())
    ).all()
    return [
        AdminCategoryOut(
            id=row.Category.id,
            name=row.Category.name,
            slug=row.Category.slug,
            description=row.Category.description,
            product_count=int(row.prod_count or 0),
        )
        for row in rows
    ]


@router.get("/categories/{category_id}/products", response_model=list[ProductOut])
def admin_category_products(
    category_id: int,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    if db.get(Category, category_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")
    return list(
        db.scalars(
            select(Product)
            .options(joinedload(Product.category))
            .where(Product.category_id == category_id)
            .order_by(Product.id.asc())
        )
        .unique()
        .all()
    )


@router.post("/categories", response_model=AdminCategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    payload: AdminCategoryCreate,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    existing = db.scalar(
        select(Category).where(
            or_(Category.slug == payload.slug, Category.name == payload.name)
        )
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name or slug already exists.",
        )

    cat = Category(
        name=payload.name,
        slug=payload.slug,
        description=payload.description,
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return AdminCategoryOut(
        id=cat.id, name=cat.name, slug=cat.slug, description=cat.description, product_count=0
    )


@router.put("/categories/{category_id}", response_model=AdminCategoryOut)
def admin_update_category(
    category_id: int,
    payload: AdminCategoryUpdate,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    cat = db.get(Category, category_id)
    if cat is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    if payload.slug is not None and payload.slug != cat.slug:
        if db.scalar(select(Category).where(Category.slug == payload.slug)) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Category slug already exists.",
            )
    if payload.name is not None and payload.name != cat.name:
        if db.scalar(select(Category).where(Category.name == payload.name)) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Category name already exists.",
            )

    for field in payload.model_fields_set:
        val = getattr(payload, field)
        if val is not None:
            setattr(cat, field, val)

    db.add(cat)
    db.commit()
    db.refresh(cat)
    prod_count = db.scalar(select(func.count(Product.id)).where(Product.category_id == cat.id)) or 0
    return AdminCategoryOut(
        id=cat.id,
        name=cat.name,
        slug=cat.slug,
        description=cat.description,
        product_count=int(prod_count),
    )


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(
    category_id: int,
    reassign_to_category_id: int | None = Query(default=None),
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    cat = db.get(Category, category_id)
    if cat is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    linked_products = list(
        db.scalars(select(Product).where(Product.category_id == category_id)).all()
    )
    if linked_products:
        if reassign_to_category_id is None or reassign_to_category_id == category_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete category with existing products unless a valid reassignment category is selected.",
            )
        target_cat = db.get(Category, reassign_to_category_id)
        if target_cat is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Reassignment target category not found.",
            )
        for prod in linked_products:
            prod.category_id = target_cat.id
            db.add(prod)

    db.delete(cat)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Order Management ---
@router.get("/orders", response_model=AdminOrderListResponse)
def admin_list_orders(
    search: str | None = Query(default=None, max_length=120),
    status_filter: str = Query(
        default="all",
        pattern="^(all|pending|confirmed|processing|completed|cancelled)$",
    ),
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    stmt = select(Order).options(
        joinedload(Order.items),
        joinedload(Order.status_history).joinedload(OrderStatusHistory.changed_by_admin),
    )

    if status_filter != "all":
        stmt = stmt.where(Order.status == status_filter)

    if search and search.strip():
        q = search.strip()
        if q.isdigit():
            stmt = stmt.where(
                or_(Order.id == int(q), Order.customer_name.ilike(f"%{q}%"))
            )
        else:
            stmt = stmt.where(
                or_(
                    Order.customer_name.ilike(f"%{q}%"),
                    Order.customer_phone.ilike(f"%{q}%"),
                )
            )

    if date_from:
        try:
            start_dt = datetime.fromisoformat(date_from)
            stmt = stmt.where(Order.created_at >= start_dt)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date_from format. Use YYYY-MM-DD.",
            )

    if date_to:
        try:
            end_dt = datetime.fromisoformat(date_to)
            if len(date_to) == 10:
                end_dt = end_dt.replace(hour=23, minute=59, second=59)
            stmt = stmt.where(Order.created_at <= end_dt)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date_to format. Use YYYY-MM-DD.",
            )

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    offset = (page - 1) * page_size
    orders = list(
        db.scalars(
            stmt.order_by(Order.created_at.desc(), Order.id.desc())
            .offset(offset)
            .limit(page_size)
        )
        .unique()
        .all()
    )
    return AdminOrderListResponse(
        items=[_serialize_order(o) for o in orders],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/orders/{order_id}", response_model=AdminOrderOut)
def admin_get_order(
    order_id: int,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    order = db.scalar(
        select(Order)
        .options(
            joinedload(Order.items),
            joinedload(Order.status_history).joinedload(
                OrderStatusHistory.changed_by_admin
            ),
        )
        .where(Order.id == order_id)
    )
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    return _serialize_order(order)


@router.patch("/orders/{order_id}/status", response_model=AdminOrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    admin_user: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    previous_status = order.status
    order.status = payload.status
    db.add(order)
    db.add(
        OrderStatusHistory(
            order_id=order.id,
            from_status=previous_status,
            to_status=payload.status,
            changed_by_admin_id=admin_user.id,
            note=payload.note.strip() if payload.note else None,
        )
    )
    db.commit()
    return admin_get_order(order_id, admin_user, db)


@router.patch("/orders/{order_id}/payment", response_model=AdminOrderOut)
def admin_update_order_payment(
    order_id: int,
    payload: OrderPaymentUpdate,
    admin_user: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    if payload.is_paid:
        if order.status == "cancelled":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cancelled orders cannot be marked as paid.",
            )
        resolved_amount = payload.paid_amount if payload.paid_amount is not None else order.subtotal
        if resolved_amount is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please provide the confirmed payment amount for this order.",
            )
        order.is_paid = True
        order.paid_amount = Decimal(resolved_amount).quantize(Decimal("0.01"))
        order.paid_at = datetime.now(timezone.utc)
    else:
        order.is_paid = False
        order.paid_amount = None
        order.paid_at = None

    db.add(order)
    db.add(
        OrderStatusHistory(
            order_id=order.id,
            from_status=order.status,
            to_status=order.status,
            changed_by_admin_id=admin_user.id,
            note=(
                payload.note.strip()
                if payload.note
                else (
                    f"Payment confirmed (₹{order.paid_amount})."
                    if order.is_paid
                    else "Payment marked unpaid."
                )
            ),
        )
    )
    db.commit()
    return admin_get_order(order_id, admin_user, db)


# --- Customer Management ---
@router.get("/customers", response_model=AdminCustomerListResponse)
def admin_list_customers(
    search: str | None = Query(default=None, max_length=120),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    stmt = (
        select(User, func.count(Order.id).label("orders_count"))
        .outerjoin(Order, User.id == Order.user_id)
        .where(User.role == "customer")
        .group_by(User.id)
    )

    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                User.full_name.ilike(term),
                User.email.ilike(term),
                User.phone.ilike(term),
            )
        )

    count_stmt = select(func.count(User.id)).where(User.role == "customer")
    if search and search.strip():
        term = f"%{search.strip()}%"
        count_stmt = count_stmt.where(
            or_(
                User.full_name.ilike(term),
                User.email.ilike(term),
                User.phone.ilike(term),
            )
        )
    total = db.scalar(count_stmt) or 0

    offset = (page - 1) * page_size
    rows = db.execute(
        stmt.order_by(User.created_at.desc(), User.id.desc())
        .offset(offset)
        .limit(page_size)
    ).all()

    items = [
        AdminCustomerOut(
            id=row.User.id,
            full_name=row.User.full_name,
            email=row.User.email,
            phone=row.User.phone,
            is_active=row.User.is_active,
            created_at=row.User.created_at,
            orders_count=int(row.orders_count or 0),
        )
        for row in rows
    ]
    return AdminCustomerListResponse(
        items=items, total=total, page=page, page_size=page_size
    )


@router.get("/customers/{customer_id}", response_model=AdminCustomerDetailOut)
def admin_get_customer_detail(
    customer_id: int,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    customer = db.scalar(
        select(User)
        .options(
            joinedload(User.addresses),
            joinedload(User.orders).joinedload(Order.items),
            joinedload(User.orders)
            .joinedload(Order.status_history)
            .joinedload(OrderStatusHistory.changed_by_admin),
        )
        .where(User.id == customer_id, User.role == "customer")
    )
    if customer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found."
        )

    sorted_orders = sorted(
        customer.orders, key=lambda o: (o.created_at, o.id), reverse=True
    )
    return AdminCustomerDetailOut(
        id=customer.id,
        full_name=customer.full_name,
        email=customer.email,
        phone=customer.phone,
        is_active=customer.is_active,
        created_at=customer.created_at,
        orders_count=len(sorted_orders),
        addresses=customer.addresses,
        orders=[_serialize_order(o) for o in sorted_orders],
    )


# --- Store Settings ---
@router.get("/settings", response_model=StoreSettingsOut)
def admin_get_settings(
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    settings = db.get(StoreSettings, 1)
    if settings is None:
        settings = StoreSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.put("/settings", response_model=StoreSettingsOut)
def admin_update_settings(
    payload: StoreSettingsUpdate,
    _: User = Depends(require_admin_user),
    db: Session = Depends(get_db),
):
    settings = db.get(StoreSettings, 1)
    if settings is None:
        settings = StoreSettings(id=1)

    settings.store_name = payload.store_name.strip()
    settings.store_description = payload.store_description.strip()
    settings.whatsapp_number = payload.whatsapp_number
    settings.contact_email = (
        payload.contact_email.strip() if payload.contact_email else None
    )
    settings.instagram_url = payload.instagram_url.strip()
    settings.logo_url = payload.logo_url.strip()

    db.add(settings)
    db.commit()
    db.refresh(settings)
    return settings
