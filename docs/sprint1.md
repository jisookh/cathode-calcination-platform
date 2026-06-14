# Sprint 1 Plan: Backend Foundation

## Goal

Build the backend-only MVP foundation with deterministic mock logic and full tests.

## Scope

Implement:

- FastAPI app skeleton
- Pydantic schemas
- mock SEM analysis service
- mock what-if prediction service
- process map service
- condition recommendation service
- tests for schemas, domain services, and endpoints

Do not implement:

- frontend
- real image upload storage
- real segmentation
- real PFM
- real ML/surrogate model
- database
- authentication

## Required Endpoints

- `GET /health`
- `POST /api/sem/analyze`
- `POST /api/predict/what-if`
- `POST /api/process-map`
- `POST /api/recommend`

All endpoint behavior must match [API_SPEC.md](./API_SPEC.md).

## Suggested Backend Structure

```text
backend/
  app/
    __init__.py
    main.py
    routers/
      __init__.py
      health.py
      sem.py
      prediction.py
    schemas/
      __init__.py
      sem.py
      prediction.py
    services/
      __init__.py
      sem_analysis.py
      mock_surrogate.py
      process_map.py
      recommendation.py
  tests/
    test_health.py
    test_schemas.py
    test_sem_analysis.py
    test_mock_surrogate.py
    test_process_map.py
    test_recommendation.py
    test_api_endpoints.py
```

## Implementation Tasks

### S1-BE-001 FastAPI Skeleton

Acceptance:
- app can be imported
- `GET /health` returns `{"status": "ok"}`
- health endpoint test passes

### S1-BE-002 Shared Schemas

Acceptance:
- `SemDescriptor` matches [SEM_DESCRIPTOR_SCHEMA.md](./SEM_DESCRIPTOR_SCHEMA.md)
- `CalcinationCondition` validates condition bounds
- `MicrostructurePrediction` validates output bounds
- invalid D10/D50/D90 order fails validation
- invalid oxygen partial pressure fails validation

### S1-BE-003 Mock SEM Analysis

Acceptance:
- service returns `segmentation_status: mocked`
- service returns a complete `SemDescriptor`
- result is deterministic for identical input
- tests cover valid and invalid metadata

### S1-BE-004 Mock What-If Prediction

Acceptance:
- service accepts `SemDescriptor` and `CalcinationCondition`
- higher temperature increases `predicted_d50_um`
- longer hold time increases `predicted_d50_um`
- higher growth reduces `predicted_porosity`
- outputs include confidence
- tests cover trend behavior

### S1-BE-005 Process Map

Acceptance:
- returns one grid cell for each temperature and hold-time combination
- each grid cell contains condition and prediction
- test verifies grid length

### S1-BE-006 Recommendation

Acceptance:
- scores candidate conditions by target distance
- returns top 5 by ascending score
- ranks start at 1
- test verifies sorting and max count

### S1-BE-007 API Wiring

Acceptance:
- all required endpoints are registered
- endpoint responses match [API_SPEC.md](./API_SPEC.md)
- endpoint tests pass

## Test Command

Expected command:

```bash
pytest
```

If project packaging requires a more specific command, document it in `README.md` after implementation.

## Sprint 1 Done Definition

- All Sprint 1 endpoints implemented.
- All tests pass.
- Domain logic is separate from API routers.
- No unavailable real model is invented.
- API fields match documentation.
