# Cathode Calcination Decision Support PRD v1.0

## 1. Product Summary

This product is an MVP decision-support platform for cathode calcination process engineers.

The platform accepts SEM image metadata and morphology descriptors for a cathode precursor or pre-calcined material lot, then provides deterministic mock predictions for how calcination conditions affect microstructure metrics.

The MVP is not a real SEM segmentation model, not a real Phase Field Model, and not a real factory control system. It is a typed, testable product skeleton that keeps domain boundaries clear so real SEM, PFM, and surrogate components can replace mocks later.

## 2. Product Goal

Build a working backend-first MVP for:

- SEM image upload metadata intake
- mock SEM analysis and descriptor output
- morphology descriptor table contract
- what-if microstructure prediction API
- process map API
- condition recommendation API
- later dashboard UI that consumes the same APIs

Primary user question:

> For this precursor lot, how do temperature, hold time, and oxygen partial pressure change primary particle size, porosity, neck growth, and surface area proxy?

## 3. Non-Goals

The MVP must not claim or implement direct prediction of:

- battery capacity
- cycle life
- Li/Ni disorder
- residual lithium
- gas generation
- full cell performance
- full CFD/PFM coupling
- real factory MES/DCS integration

If these concepts appear in UI or APIs later, they must be labeled as out of scope or future integrations.

## 4. Users

### Process Engineering Team

Needs:
- Compare condition changes quickly.
- See whether higher temperature or longer hold time increases particle growth.
- Explore temperature-time process windows.
- Get candidate conditions for target morphology.

### Quality Team

Needs:
- Compare lot morphology fingerprints.
- Distinguish lot-driven morphology differences from condition-driven changes.
- Review descriptor tables consistently.

### R&D Team

Needs:
- Screen candidate process conditions before experiments.
- Reduce DoE size.
- Export structured descriptor and prediction data for later modeling.

## 5. MVP Functional Scope

### Included in Sprint 1

- FastAPI backend skeleton
- typed Pydantic schemas
- `GET /health`
- `POST /api/sem/analyze`
- `POST /api/predict/what-if`
- `POST /api/process-map`
- `POST /api/recommend`
- deterministic mock domain services
- endpoint tests and domain tests

### Included in Sprint 2

- basic Next.js dashboard shell
- SEM analysis form/view
- morphology descriptor table
- what-if form and result cards
- process map view using API grid data
- recommendation table
- typed frontend API client

### Later

- real file upload storage
- real segmentation model
- descriptor extraction from segmentation masks
- PFM runner integration
- simulation database
- trained surrogate model
- authentication and user roles

## 6. System Architecture

Logical pipeline:

```text
SEM image metadata
  -> mock SEM analysis service
  -> SEM Descriptor
  -> mock surrogate service
  -> what-if prediction
  -> process map
  -> recommendation ranking
  -> dashboard UI
```

Backend module boundaries:

- API routers: HTTP request/response only.
- Schemas: Pydantic request/response/domain contracts.
- Domain services: deterministic mock prediction, process map generation, recommendation scoring.
- Tests: endpoint tests and pure domain-function tests.

No domain formula should live inside a router.

## 7. Core Domain Concepts

### SEM Descriptor

A normalized fingerprint of initial lot morphology. It is the main input to prediction services.

Canonical schema: [SEM_DESCRIPTOR_SCHEMA.md](./SEM_DESCRIPTOR_SCHEMA.md)

Required metrics:
- lot ID
- material family
- primary particle D10/D50/D90
- grain size distribution width
- porosity
- pore size proxy
- neck density
- aspect ratio
- roundness
- agglomeration index
- surface roughness proxy
- surface area proxy
- confidence

### Calcination Condition

The controllable process condition for mock prediction.

Fields:
- `temperature_c`
- `hold_time_h`
- `oxygen_partial_pressure_atm`

Validation:
- temperature must be positive
- hold time must be positive
- oxygen partial pressure must be greater than 0 and less than or equal to 1

### Microstructure Prediction

The predicted post-calcination morphology summary.

Fields:
- `predicted_d50_um`
- `grain_size_distribution_width`
- `predicted_porosity`
- `neck_growth_index`
- `surface_area_proxy`
- `confidence`

## 8. Deterministic Mock Model Requirements

The mock model exists to make the product testable before real ML/PFM integration.

Required behavior:

- Increasing `temperature_c` must increase `predicted_d50_um`, holding other fields constant.
- Increasing `hold_time_h` must increase `predicted_d50_um`, holding other fields constant.
- Increasing growth must reduce `predicted_porosity`.
- Increasing growth must increase `neck_growth_index`.
- `surface_area_proxy` should generally decrease as particle size grows.
- Outputs must be deterministic for identical inputs.
- Outputs must remain physically plausible for MVP demo ranges.

The mock model must not:

- call an external model service
- use randomness without a fixed deterministic seed
- output battery performance metrics
- claim scientific validity

## 9. API Requirements

Authoritative API contract: [API_SPEC.md](./API_SPEC.md)

Sprint 1 APIs:

- `GET /health`
- `POST /api/sem/analyze`
- `POST /api/predict/what-if`
- `POST /api/process-map`
- `POST /api/recommend`

General API rules:

- JSON request and response bodies only.
- Use Pydantic validation.
- Invalid request payloads return FastAPI validation errors.
- Response fields must be stable and typed.
- Use snake_case field names.
- Do not return undocumented fields in Sprint 1.

## 10. Screen Requirements

Sprint 2 dashboard must consume Sprint 1 APIs without hidden frontend-only data.

### Screen 1: SEM Analysis

Purpose:
- Submit SEM image metadata.
- Display mocked segmentation status.
- Display descriptor table.

Inputs:
- lot ID
- image filename
- pixel size
- magnification
- material family

Outputs:
- segmentation status
- descriptor metrics
- confidence

### Screen 2: What-If Prediction

Purpose:
- Let user edit calcination condition.
- Show predicted microstructure values.

Inputs:
- descriptor
- temperature
- hold time
- oxygen partial pressure

Outputs:
- predicted D50
- predicted porosity
- neck growth index
- surface area proxy
- confidence

### Screen 3: Process Map

Purpose:
- Show prediction grid over temperature and hold time.

Inputs:
- descriptor
- list of temperature values
- list of hold-time values
- oxygen partial pressure

Outputs:
- grid cells with condition and prediction
- view can be table or heatmap in Sprint 2

### Screen 4: Recommendations

Purpose:
- Rank conditions by closeness to target morphology.

Inputs:
- descriptor
- target D50
- target porosity
- target neck growth index
- candidate temperature values
- candidate hold-time values
- oxygen partial pressure

Outputs:
- top 5 conditions
- prediction per condition
- scalar score per condition

## 11. Data Validation Rules

Global:
- IDs and filenames must be non-empty strings.
- Numeric input must be finite.
- Fractions must be within documented bounds.
- Arrays used for grids must be non-empty.

SEM Descriptor:
- `d10_um <= d50_um <= d90_um`
- all particle size fields must be greater than 0
- porosity must be between 0 and 1
- roundness must be between 0 and 1
- confidence must be between 0 and 1

Recommendation:
- target values must be positive where applicable
- candidate arrays must not be empty
- returned ranks must start at 1 and be sorted by ascending score

## 12. Testing Requirements

Every backend function needs tests.

Sprint 1 minimum tests:

- health endpoint returns `{"status": "ok"}`
- schema accepts valid descriptor
- schema rejects invalid D10/D50/D90 order
- schema rejects invalid oxygen partial pressure
- what-if endpoint returns documented JSON shape
- higher temperature increases D50
- longer hold time increases D50
- higher growth reduces porosity
- process map returns `len(temperature_values) * len(hold_time_values)` grid items
- recommendation returns top 5 if at least 5 candidates exist
- recommendation returns all candidates if fewer than 5 exist

## 13. Acceptance Criteria

Sprint 1 is accepted when:

- `pytest` passes.
- All Sprint 1 endpoints exist.
- API responses match [API_SPEC.md](./API_SPEC.md).
- Invalid input fails validation.
- Mock model trend tests pass.
- Domain logic is separated from routers.
- No real SEM, PFM, or ML model is invented.

Sprint 2 is accepted when:

- Dashboard starts locally.
- User can complete the SEM analysis -> what-if -> process map -> recommendation workflow using mock APIs.
- UI uses typed API client contracts.
- UI does not expose out-of-scope battery performance predictions.

## 14. Implementation Order

1. Backend package and test setup.
2. Shared Pydantic schemas.
3. Mock SEM analysis service.
4. Mock surrogate prediction service.
5. Process map service.
6. Recommendation service.
7. FastAPI routers.
8. Frontend dashboard shell.
9. Frontend API client.
10. Workflow screens.

## 15. File Expectations

Recommended backend structure:

```text
backend/
  app/
    main.py
    routers/
    schemas/
    services/
  tests/
```

Recommended frontend structure:

```text
frontend/
  app/
  components/
  lib/
```

Documentation:

```text
docs/
  PRD.md
  sprint1.md
  sprint2.md
  API_SPEC.md
  SEM_DESCRIPTOR_SCHEMA.md
```

## 16. Product Guardrails

- Treat PFM as a future microstructure evolution engine, not as the Sprint 1 implementation.
- Treat surrogate ML as future replaceable logic, not as a hidden dependency.
- Keep all mock logic deterministic.
- Keep schemas stable and explicit.
- Prefer small increments that leave the product runnable and testable.
