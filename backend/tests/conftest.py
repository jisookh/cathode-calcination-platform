import pytest

from backend.app.services import lot_store


@pytest.fixture(autouse=True)
def isolate_lot_store_and_upload_dir(tmp_path, monkeypatch):
    lot_store.clear_lots()
    monkeypatch.setattr(lot_store, "UPLOAD_DIR", tmp_path / "uploads")
    yield
    lot_store.clear_lots()
