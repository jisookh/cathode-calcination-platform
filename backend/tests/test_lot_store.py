from backend.app.schemas import SemAnalyzeRequest
from backend.app.services.lot_store import (
    create_lot_record,
    get_lot,
    list_lots,
    upsert_lot,
)
from backend.app.services.sem_analysis import analyze_sem


def test_lot_store_upserts_and_lists_records() -> None:
    request = SemAnalyzeRequest(
        lot_id="LOT-STORE-001",
        image_filename="sem.png",
        pixel_size_nm=25.0,
        magnification=5000,
        material_family="NCM",
    )
    analysis = analyze_sem(request)

    record = upsert_lot(create_lot_record(request, analysis, "data/uploads/sem.png"))

    assert get_lot("LOT-STORE-001") == record
    assert list_lots() == [record]
    assert record.analysis_method == "mock_deterministic"
    assert record.stored_image_path == "data/uploads/sem.png"
