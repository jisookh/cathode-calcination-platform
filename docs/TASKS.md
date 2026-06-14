# Active Tasks

## Sprint 1 Priority

Build the backend foundation with deterministic mock logic only. Do not implement frontend, real SEM segmentation, real PFM, or real ML models in this sprint.

Authoritative sprint plan: `docs/sprint1.md`.
Authoritative API contract: `docs/API_SPEC.md`.
Authoritative SEM descriptor schema: `docs/SEM_DESCRIPTOR_SCHEMA.md`.

## Ready

- TASK-BE-001 FastAPI skeleton
  - Create backend package structure.
  - Implement `GET /health`.
  - Add pytest setup and health endpoint test.

- TASK-BE-002 Shared Pydantic schemas
  - Implement calcination condition schema.
  - Implement morphology descriptor schema.
  - Implement prediction result schema.
  - Add validation tests for every schema.

- TASK-BE-003 Mock surrogate domain service
  - Implement deterministic what-if prediction logic.
  - Ensure higher temperature and longer hold time increase predicted D50.
  - Ensure higher growth reduces predicted porosity.
  - Add domain tests.

- TASK-BE-004 Sprint 1 API endpoints
  - Implement `POST /api/sem/analyze`.
  - Implement `POST /api/predict/what-if`.
  - Implement `POST /api/process-map`.
  - Implement `POST /api/recommend`.
  - Add endpoint tests matching `docs/API_SPEC.md`.

## Later

- Sprint 2 dashboard MVP. See `docs/sprint2.md`.
- TASK-SEM-001 Descriptor schema refinement
- TASK-SEM-002 Segmentation pipeline prototype
- TASK-PFM-001 PFM input schema
- TASK-PFM-002 Statistical microstructure generator
- TASK-ML-001 Surrogate training data schema
- TASK-FE-001 Dashboard layout
