from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, get_optional_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.order import OrderCreate, OrderOut
from app.services.order_service import create_order, get_order_for_user, list_user_orders

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def submit_order(
    payload: OrderCreate,
    current_user: User | None = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    return create_order(db, payload, current_user=current_user)


@router.get("", response_model=list[OrderOut])
def read_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_user_orders(db, current_user.id)


@router.get("/{order_id}", response_model=OrderOut)
def read_my_order_detail(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_order_for_user(db, order_id, current_user.id)
