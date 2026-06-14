# Codex Context: Cathode Calcination Platform

## Project Direction

We are building a SEM-AI + Phase Field Model + Surrogate based decision-support platform for cathode calcination.

This is not a research PFM software. It is a practical process decision-support service for cathode manufacturers.

## Product Definition

Input:
- SEM image of precursor or pre-calcined cathode material
- SEM metadata
- Lot information
- Calcination condition:
  - temperature
  - hold time
  - oxygen partial pressure

Output:
- primary particle size prediction
- grain size distribution
- porosity trend
- neck growth index
- surface area proxy
- process map
- condition recommendation

## Core Architecture

SEM Image
→ AI Segmentation
→ Morphology Descriptor Extraction
→ Lot Fingerprint
→ Statistical Initial Condition Generator
→ Phase Field Model
→ Simulation Database
→ Surrogate Model
→ FastAPI Backend
→ Dashboard UI

## Important Modeling Boundary

PFM should be treated as a microstructure evolution engine.

PFM can predict:
- primary particle growth
- grain growth
- neck growth
- porosity evolution
- coarsening trend
- surface area proxy

PFM should not directly predict:
- discharge capacity
- cycle life
- residual lithium
- Li/Ni disorder
- gas generation
- full cell performance

These require additional electrochemical, defect chemistry, thermodynamic, or empirical ML models.

## MVP Scope

Included:
- SEM image upload
- mock segmentation / descriptor extraction
- lot fingerprint
- mock surrogate what-if prediction
- process map API
- condition recommendation prototype
- dashboard UI later

Excluded:
- real PFM solver integration
- real SEM segmentation model
- real factory MES/DCS integration
- CFD coupling
- electrochemical performance prediction

## Initial Tech Stack

Backend:
- Python
- FastAPI
- Pydantic
- pytest

Frontend:
- Next.js
- TypeScript
- Tailwind

ML:
- Python
- scikit-learn or LightGBM later
- mock deterministic model first

PFM:
- MOOSE or PRISMS-PF later
- external simulation output files in early stage

## Agent Roles

PM Agent:
- maintain roadmap
- split tasks
- check dependencies
- review implementation against PRD

SEM Agent:
- SEM segmentation
- descriptor extraction
- morphology schema
- image quality and metadata

PFM Agent:
- PFM input schema
- statistical initial condition generation
- simulation output schema
- PFM batch runner later

ML Agent:
- surrogate model
- uncertainty estimation
- process map generation
- condition recommendation

Backend Agent:
- FastAPI
- Pydantic schemas
- API endpoints
- tests

Frontend Agent:
- dashboard
- upload UI
- what-if UI
- process map UI

## Sprint 1 Goal

Build backend foundation only.

Implement:
- GET /health
- Pydantic schemas
- POST /api/sem/analyze
- POST /api/predict/what-if
- POST /api/process-map
- POST /api/recommend

Use mock deterministic logic.

Do not implement:
- frontend
- real SEM segmentation
- real PFM
- real ML model

## Sprint 1 Acceptance Criteria

- pytest passes
- all APIs return JSON matching docs/API_SPEC.md
- invalid input fails validation
- higher temperature and longer hold time increase predicted D50
- higher growth reduces predicted porosity
- process map returns grid predictions
- recommendation returns top 5 conditions

## Development Rules

- Read CODEX_CONTEXT.md first.
- Read AGENTS.md and docs/*.md if available.
- Implement in small increments.
- Add tests for every endpoint and domain function.
- Keep mock logic replaceable.
- Separate API routers, schemas, and domain services.
- Do not overbuild.
- Do not implement out-of-scope scientific claims.
