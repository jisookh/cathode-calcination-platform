from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import re
from typing import Iterable

from fastapi import UploadFile

from backend.app.schemas import LotRecord, SemAnalyzeRequest, SemAnalyzeResponse

UPLOAD_DIR = Path("data/uploads")
MAX_UPLOAD_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".bmp"}
ALLOWED_IMAGE_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/tiff",
    "image/bmp",
}

_LOTS: dict[str, LotRecord] = {}


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _safe_filename(filename: str) -> str:
    cleaned = Path(filename).name.strip()
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "_", cleaned)
    return cleaned or "sem_image"


def create_lot_record(
    request: SemAnalyzeRequest,
    analysis: SemAnalyzeResponse,
    stored_image_path: str | None = None,
) -> LotRecord:
    return LotRecord(
        lot_id=request.lot_id,
        material_family=request.material_family,
        image_filename=request.image_filename,
        stored_image_path=stored_image_path,
        pixel_size_nm=request.pixel_size_nm,
        magnification=request.magnification,
        segmentation_status=analysis.segmentation_status,
        analysis_method="mock_deterministic",
        descriptor=analysis.descriptor,
        created_at=_utc_now_iso(),
    )


def upsert_lot(record: LotRecord) -> LotRecord:
    _LOTS[record.lot_id] = record
    return record


def list_lots() -> list[LotRecord]:
    return sorted(_LOTS.values(), key=lambda lot: lot.created_at, reverse=True)


def get_lot(lot_id: str) -> LotRecord | None:
    return _LOTS.get(lot_id)


def clear_lots() -> None:
    _LOTS.clear()


async def store_upload_file(lot_id: str, upload: UploadFile) -> str:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = _safe_filename(upload.filename or "sem_image")
    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValueError("SEM upload must use an image file extension")
    if upload.content_type and upload.content_type not in ALLOWED_IMAGE_CONTENT_TYPES:
        raise ValueError("SEM upload must use an image content type")

    target = UPLOAD_DIR / f"{_safe_filename(lot_id)}__{filename}"
    content = await upload.read()
    if not content:
        raise ValueError("SEM upload must not be empty")
    if len(content) > MAX_UPLOAD_BYTES:
        raise ValueError("SEM upload exceeds the 5 MB MVP limit")

    target.write_bytes(content)
    return str(target)
