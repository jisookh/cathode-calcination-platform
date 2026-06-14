from backend.app.services.sem_analysis import analyze_sem


def _get_schema(name: str):
    try:
        import backend.app.schemas as schemas

        return getattr(schemas, name)
    except (ImportError, AttributeError):
        import backend.app.schemas.sem as sem_schemas

        return getattr(sem_schemas, name)


def _dump(model):
    if hasattr(model, "model_dump"):
        return model.model_dump()
    return model


def test_analyze_sem_returns_deterministic_complete_descriptor() -> None:
    SemAnalyzeRequest = _get_schema("SemAnalyzeRequest")
    request = SemAnalyzeRequest(
        lot_id="LOT-001",
        image_filename="sem_lot_001.png",
        pixel_size_nm=25.0,
        magnification=5000,
        material_family="NCM",
    )

    first = analyze_sem(request)
    second = analyze_sem(request)

    assert _dump(first) == _dump(second)
    assert first.lot_id == "LOT-001"
    assert first.segmentation_status == "mocked"

    descriptor = first.descriptor
    assert descriptor.lot_id == "LOT-001"
    assert descriptor.material_family == "NCM"
    assert descriptor.d10_um <= descriptor.d50_um <= descriptor.d90_um
    assert 0 <= descriptor.porosity <= 1
    assert 0 <= descriptor.confidence <= 1


def test_analyze_sem_changes_deterministically_by_lot_metadata() -> None:
    SemAnalyzeRequest = _get_schema("SemAnalyzeRequest")
    base = SemAnalyzeRequest(
        lot_id="LOT-001",
        image_filename="sem_lot_001.png",
        pixel_size_nm=25.0,
        magnification=5000,
        material_family="NCM",
    )
    changed = SemAnalyzeRequest(
        lot_id="LOT-002",
        image_filename="sem_lot_002.png",
        pixel_size_nm=25.0,
        magnification=5000,
        material_family="NCM",
    )

    assert analyze_sem(base).descriptor != analyze_sem(changed).descriptor
