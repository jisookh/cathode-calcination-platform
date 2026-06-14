from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from backend.app.schemas import (
    SemAnalyzeRequest,
    SemAnalyzeResponse,
    SemUploadResponse,
)
from backend.app.services.lot_store import (
    create_lot_record,
    store_upload_file,
    upsert_lot,
)
from backend.app.services.sem_analysis import analyze_sem

router = APIRouter(prefix="/api/sem", tags=["sem"])


@router.post("/analyze", response_model=SemAnalyzeResponse)
def analyze_sem_endpoint(request: SemAnalyzeRequest) -> SemAnalyzeResponse:
    response = analyze_sem(request)
    upsert_lot(create_lot_record(request, response))
    return response


@router.post("/upload", response_model=SemUploadResponse)
async def upload_sem_image_endpoint(
    lot_id: str = Form(..., min_length=1),
    pixel_size_nm: float = Form(..., gt=0),
    magnification: int = Form(..., gt=0),
    material_family: str = Form(..., min_length=1),
    file: UploadFile = File(...),
) -> SemUploadResponse:
    try:
        stored_image_path = await store_upload_file(lot_id, file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    request = SemAnalyzeRequest(
        lot_id=lot_id,
        image_filename=file.filename or "sem_image",
        pixel_size_nm=pixel_size_nm,
        magnification=magnification,
        material_family=material_family,
    )
    analysis = analyze_sem(request)
    lot = upsert_lot(create_lot_record(request, analysis, stored_image_path))
    return SemUploadResponse(lot=lot)
