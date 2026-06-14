from fastapi.testclient import TestClient

from backend.app.main import app


def descriptor_payload() -> dict[str, object]:
    return {
        "lot_id": "LOT-001",
        "material_family": "NCM",
        "d10_um": 0.4,
        "d50_um": 0.8,
        "d90_um": 1.4,
        "grain_size_distribution_width": 1.25,
        "porosity": 0.22,
        "pore_size_proxy_um": 0.18,
        "neck_density": 0.35,
        "aspect_ratio": 1.2,
        "roundness": 0.78,
        "agglomeration_index": 0.45,
        "surface_roughness_proxy": 0.62,
        "surface_area_proxy": 1.0,
        "confidence": 0.74,
    }


def condition_payload(temperature_c: float = 780.0, hold_time_h: float = 8.0) -> dict[str, float]:
    return {
        "temperature_c": temperature_c,
        "hold_time_h": hold_time_h,
        "oxygen_partial_pressure_atm": 0.21,
    }


def test_sem_analyze_endpoint_returns_mock_descriptor() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/sem/analyze",
        json={
            "lot_id": "LOT-001",
            "image_filename": "sem_lot_001.png",
            "pixel_size_nm": 25.0,
            "magnification": 5000,
            "material_family": "NCM",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["lot_id"] == "LOT-001"
    assert body["segmentation_status"] == "mocked"
    assert body["descriptor"]["lot_id"] == "LOT-001"
    assert body["descriptor"]["material_family"] == "NCM"

    lots_response = client.get("/api/lots")
    assert lots_response.status_code == 200
    assert lots_response.json()["lots"][0]["lot_id"] == "LOT-001"


def test_sem_upload_endpoint_stores_file_and_lot_record() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/sem/upload",
        data={
            "lot_id": "LOT-UPLOAD-001",
            "pixel_size_nm": "25.0",
            "magnification": "5000",
            "material_family": "NCM",
        },
        files={"file": ("sem_upload.png", b"fake-image-bytes", "image/png")},
    )

    assert response.status_code == 200
    lot = response.json()["lot"]
    assert lot["lot_id"] == "LOT-UPLOAD-001"
    assert lot["image_filename"] == "sem_upload.png"
    assert lot["stored_image_path"].endswith("LOT-UPLOAD-001__sem_upload.png")
    assert lot["segmentation_status"] == "mocked"
    assert lot["analysis_method"] == "mock_deterministic"

    get_response = client.get("/api/lots/LOT-UPLOAD-001")
    assert get_response.status_code == 200
    assert get_response.json()["lot_id"] == "LOT-UPLOAD-001"


def test_sem_upload_endpoint_rejects_non_image_upload() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/sem/upload",
        data={
            "lot_id": "LOT-UPLOAD-002",
            "pixel_size_nm": "25.0",
            "magnification": "5000",
            "material_family": "NCM",
        },
        files={"file": ("notes.txt", b"not-an-image", "text/plain")},
    )

    assert response.status_code == 400


def test_sem_upload_endpoint_rejects_empty_upload() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/sem/upload",
        data={
            "lot_id": "LOT-UPLOAD-003",
            "pixel_size_nm": "25.0",
            "magnification": "5000",
            "material_family": "NCM",
        },
        files={"file": ("empty.png", b"", "image/png")},
    )

    assert response.status_code == 400


def test_get_lot_endpoint_returns_404_for_missing_lot() -> None:
    client = TestClient(app)

    response = client.get("/api/lots/DOES-NOT-EXIST")

    assert response.status_code == 404


def test_sem_analyze_endpoint_rejects_invalid_metadata() -> None:
    client = TestClient(app)
    valid_payload = {
        "lot_id": "LOT-001",
        "image_filename": "sem_lot_001.png",
        "pixel_size_nm": 25.0,
        "magnification": 5000,
        "material_family": "NCM",
    }

    invalid_cases = [
        {"lot_id": ""},
        {"image_filename": ""},
        {"pixel_size_nm": 0},
        {"pixel_size_nm": -1},
        {"magnification": 0},
        {"magnification": -1},
    ]

    for override in invalid_cases:
        payload = {**valid_payload, **override}
        response = client.post("/api/sem/analyze", json=payload)
        assert response.status_code == 422


def test_what_if_endpoint_returns_mock_prediction() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/predict/what-if",
        json={
            "descriptor": descriptor_payload(),
            "condition": condition_payload(),
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["model_type"] == "mock_deterministic"
    assert body["prediction"]["predicted_d50_um"] > 0
    assert 0 <= body["prediction"]["predicted_porosity"] <= 1


def test_what_if_endpoint_rejects_invalid_input() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/predict/what-if",
        json={
            "descriptor": descriptor_payload(),
            "condition": condition_payload(),
        },
    )
    invalid_body = response.request.content
    assert invalid_body

    payload = {
        "descriptor": descriptor_payload(),
        "condition": condition_payload(),
    }
    payload["condition"]["oxygen_partial_pressure_atm"] = 1.2

    invalid_response = client.post("/api/predict/what-if", json=payload)

    assert invalid_response.status_code == 422


def test_process_map_endpoint_returns_full_grid() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/process-map",
        json={
            "descriptor": descriptor_payload(),
            "temperature_c_values": [740.0, 760.0, 780.0],
            "hold_time_h_values": [4.0, 8.0],
            "oxygen_partial_pressure_atm": 0.21,
        },
    )

    assert response.status_code == 200
    assert len(response.json()["grid"]) == 6


def test_recommend_endpoint_returns_top_five_ranked_conditions() -> None:
    client = TestClient(app)

    response = client.post(
        "/api/recommend",
        json={
            "descriptor": descriptor_payload(),
            "target": {
                "d50_um": 0.95,
                "porosity": 0.16,
                "neck_growth_index": 0.55,
            },
            "temperature_c_values": [740.0, 760.0, 780.0, 800.0],
            "hold_time_h_values": [4.0, 8.0, 12.0],
            "oxygen_partial_pressure_atm": 0.21,
        },
    )

    assert response.status_code == 200
    recommendations = response.json()["recommendations"]
    assert len(recommendations) == 5
    assert [item["rank"] for item in recommendations] == [1, 2, 3, 4, 5]
    assert [item["score"] for item in recommendations] == sorted(
        item["score"] for item in recommendations
    )
