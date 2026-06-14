# Sprint 2 Plan: Dashboard MVP

## Goal

Build a frontend MVP that consumes Sprint 1 APIs and supports the core workflow:

```text
SEM analysis -> descriptor review -> what-if prediction -> process map -> recommendations
```

## Scope

Implement:

- Next.js app shell
- typed API client
- SEM analysis screen
- morphology descriptor table
- what-if prediction screen
- process map table or heatmap
- recommendation table

Do not implement:

- authentication
- production file storage
- real segmentation overlay editing
- real PFM visualization
- electrochemical performance views

## Required Screens

### S2-FE-001 App Shell

Acceptance:
- app starts locally
- navigation exposes SEM, What-If, Process Map, Recommendations
- layout is usable on desktop

### S2-FE-002 API Client

Acceptance:
- client functions exist for every Sprint 1 endpoint
- request/response types match [API_SPEC.md](./API_SPEC.md)
- API base URL is configurable

### S2-FE-003 SEM Analysis Screen

Acceptance:
- user can enter SEM metadata
- screen calls `POST /api/sem/analyze`
- response descriptor is displayed in a table
- segmentation status displays `mocked`

### S2-FE-004 What-If Screen

Acceptance:
- user can edit calcination condition
- screen calls `POST /api/predict/what-if`
- prediction metrics display clearly
- no battery performance fields are shown

### S2-FE-005 Process Map Screen

Acceptance:
- user can submit temperature and hold-time values
- screen calls `POST /api/process-map`
- grid result is displayed as a table or heatmap
- each cell includes D50, porosity, and neck growth index

### S2-FE-006 Recommendation Screen

Acceptance:
- user can enter target morphology values
- screen calls `POST /api/recommend`
- top conditions are displayed in ranked order
- score and predicted metrics are visible

## UX Requirements

- Use compact, data-focused dashboard layouts.
- Avoid marketing landing-page structure.
- Keep terminology aligned with API field names where practical.
- Show mock/model status clearly without implying scientific validation.
- Keep out-of-scope electrochemical metrics absent.

## Sprint 2 Done Definition

- Frontend can run locally.
- User can complete the core workflow with mock backend APIs.
- TypeScript types match API schema.
- UI remains within MVP scope.
