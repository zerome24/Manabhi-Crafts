import hashlib
from pathlib import Path
import time
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status
import httpx

from app.core.config import get_settings

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def _matches_image_magic_bytes(data: bytes) -> bool:
    if len(data) < 12:
        return False
    # JPEG
    if data[:3] == b"\xff\xd8\xff":
        return True
    # PNG
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return True
    # WEBP (RIFF....WEBP)
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return True
    return False


def get_upload_root() -> Path:
    settings = get_settings()
    root = Path(settings.UPLOAD_DIR).resolve()
    (root / "products").mkdir(parents=True, exist_ok=True)
    return root


async def _upload_to_cloudinary(
    data: bytes,
    safe_filename: str,
    content_type: str,
) -> dict[str, str | int]:
    settings = get_settings()
    if not (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Persistent image storage is not fully configured.",
        )

    timestamp = str(int(time.time()))
    public_id = Path(safe_filename).stem
    folder = settings.CLOUDINARY_FOLDER.strip("/")
    sign_params = {
        "folder": folder,
        "public_id": public_id,
        "timestamp": timestamp,
    }
    sorted_pairs = "&".join(f"{k}={sign_params[k]}" for k in sorted(sign_params))
    signature = hashlib.sha1(
        f"{sorted_pairs}{settings.CLOUDINARY_API_SECRET}".encode("utf-8")
    ).hexdigest()

    upload_url = (
        f"https://api.cloudinary.com/v1_1/{settings.CLOUDINARY_CLOUD_NAME}/image/upload"
    )
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                upload_url,
                data={
                    "api_key": settings.CLOUDINARY_API_KEY,
                    "timestamp": timestamp,
                    "folder": folder,
                    "public_id": public_id,
                    "signature": signature,
                },
                files={"file": (safe_filename, data, content_type)},
            )
    except httpx.HTTPError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not upload image to persistent object storage.",
        )

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Image storage provider rejected the upload.",
        )

    payload = response.json()
    secure_url = payload.get("secure_url") or payload.get("url")
    if not secure_url:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Image storage provider did not return an image URL.",
        )

    return {
        "filename": safe_filename,
        "url": secure_url,
        "size_bytes": len(data),
        "storage": "cloudinary",
    }


async def save_product_image(file: UploadFile) -> dict[str, str | int]:
    """Validate and store an uploaded product photograph safely."""
    settings = get_settings()

    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Allowed formats: JPEG, PNG, WEBP.",
        )

    original_ext = Path(file.filename or "").suffix.lower()
    if original_ext and original_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file extension. Allowed: .jpg, .jpeg, .png, .webp.",
        )

    max_bytes = settings.MAX_UPLOAD_SIZE_BYTES
    data = await file.read(max_bytes + 1)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"Image exceeds maximum size limit of {max_bytes // (1024 * 1024)} MB.",
        )

    if not _matches_image_magic_bytes(data):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File contents do not match a valid JPEG, PNG, or WEBP image.",
        )

    safe_ext = ALLOWED_IMAGE_TYPES[content_type]
    safe_filename = f"{uuid4().hex}{safe_ext}"

    if settings.STORAGE_BACKEND.strip().lower() == "cloudinary":
        return await _upload_to_cloudinary(data, safe_filename, content_type)

    dest_path = get_upload_root() / "products" / safe_filename
    dest_path.write_bytes(data)

    return {
        "filename": safe_filename,
        "url": f"/uploads/products/{safe_filename}",
        "size_bytes": len(data),
        "storage": "local",
    }
