from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.category import Category
from app.models.product import Product


def list_categories(db: Session) -> list[Category]:
    return list(db.scalars(select(Category).order_by(Category.id.asc())).all())


def list_products(
    db: Session,
    *,
    search: str | None = None,
    category_slug: str | None = None,
    sort: str = "featured",
    page: int = 1,
    page_size: int = 24,
) -> tuple[list[Product], int]:
    base_stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.is_active.is_(True))
    )

    if category_slug and category_slug != "all":
        base_stmt = base_stmt.join(Product.category).where(Category.slug == category_slug)

    if search and search.strip():
        term = f"%{search.strip()}%"
        base_stmt = base_stmt.where(
            or_(
                Product.name.ilike(term),
                Product.description.ilike(term),
                Product.craft_note.ilike(term),
            )
        )

    total = db.scalar(select(func.count()).select_from(base_stmt.subquery())) or 0

    if sort == "alpha_asc":
        ordered_stmt = base_stmt.order_by(Product.name.asc())
    elif sort == "alpha_desc":
        ordered_stmt = base_stmt.order_by(Product.name.desc())
    elif sort == "price_asc":
        nulls_last = case((Product.price.is_(None), 1), else_=0)
        ordered_stmt = base_stmt.order_by(nulls_last.asc(), Product.price.asc(), Product.id.asc())
    elif sort == "price_desc":
        nulls_last = case((Product.price.is_(None), 1), else_=0)
        ordered_stmt = base_stmt.order_by(nulls_last.asc(), Product.price.desc(), Product.id.asc())
    else:
        ordered_stmt = base_stmt.order_by(Product.is_featured.desc(), Product.id.asc())

    offset = (page - 1) * page_size
    items = list(db.scalars(ordered_stmt.offset(offset).limit(page_size)).unique().all())
    return items, total


def get_featured_products(db: Session, limit: int = 4) -> list[Product]:
    stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.is_active.is_(True), Product.is_featured.is_(True))
        .order_by(Product.id.asc())
        .limit(limit)
    )
    return list(db.scalars(stmt).unique().all())


def get_product_by_slug(db: Session, slug: str) -> Product | None:
    stmt = (
        select(Product)
        .options(joinedload(Product.category))
        .where(Product.slug == slug, Product.is_active.is_(True))
    )
    return db.scalar(stmt)
