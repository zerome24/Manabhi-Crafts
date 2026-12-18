from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.store_settings import StoreSettings
from app.schemas.admin import StoreSettingsOut

router = APIRouter(prefix="/settings", tags=["Store Settings"])


@router.get("", response_model=StoreSettingsOut)
def get_public_store_settings(db: Session = Depends(get_db)):
    settings = db.get(StoreSettings, 1)
    if settings is None:
        settings = StoreSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings
