from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.product import ProductListResponse, ProductOut
from app.services.product_service import (
    get_featured_products,
    get_product_by_slug,
    list_products,
)

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=ProductListResponse)
def read_products(
    search: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=120),
    sort: str = Query(
        default="featured",
        pattern="^(featured|alpha_asc|alpha_desc|price_asc|price_desc)$",
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=24, ge=1, le=100),
    db: Session = Depends(get_db),
):
    items, total = list_products(
        db,
        search=search,
        category_slug=category,
        sort=sort,
        page=page,
        page_size=page_size,
    )
    return ProductListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/featured", response_model=list[ProductOut])
def read_featured_products(
    limit: int = Query(default=4, ge=1, le=12),
    db: Session = Depends(get_db),
):
    return get_featured_products(db, limit=limit)


@router.get("/{slug}", response_model=ProductOut)
def read_product_by_slug(slug: str, db: Session = Depends(get_db)):
    product = get_product_by_slug(db, slug)
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return product
