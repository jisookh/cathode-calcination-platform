from fastapi import APIRouter, HTTPException

from backend.app.schemas import LotListResponse, LotRecord
from backend.app.services.lot_store import get_lot, list_lots

router = APIRouter(prefix="/api/lots", tags=["lots"])


@router.get("", response_model=LotListResponse)
def list_lot_records() -> LotListResponse:
    return LotListResponse(lots=list_lots())


@router.get("/{lot_id}", response_model=LotRecord)
def get_lot_record(lot_id: str) -> LotRecord:
    lot = get_lot(lot_id)
    if lot is None:
        raise HTTPException(status_code=404, detail="lot not found")
    return lot
