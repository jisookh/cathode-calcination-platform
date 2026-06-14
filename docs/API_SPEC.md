# MVP API Specification

This document is the authoritative Sprint 1 API contract. It is written at OpenAPI level so backend and frontend agents can implement against the same field names and response shapes.

## OpenAPI 3.1 YAML

```yaml
openapi: 3.1.0
info:
  title: Cathode Calcination Decision Support API
  version: 1.0.0
  description: >
    MVP API for SEM descriptor analysis, deterministic mock what-if prediction,
    process map generation, and calcination condition recommendation.
servers:
  - url: http://localhost:8000
paths:
  /health:
    get:
      operationId: getHealth
      summary: Health check
      responses:
        "200":
          description: Service is healthy.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/HealthResponse"

  /api/sem/analyze:
    post:
      operationId: analyzeSem
      summary: Analyze SEM metadata and return a mock morphology descriptor.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/SemAnalyzeRequest"
      responses:
        "200":
          description: Mock SEM analysis result.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/SemAnalyzeResponse"
        "422":
          description: Validation error.

  /api/sem/upload:
    post:
      operationId: uploadSemImage
      summary: Store an SEM image file and create a mock lot analysis record.
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              additionalProperties: false
              required:
                - lot_id
                - pixel_size_nm
                - magnification
                - material_family
                - file
              properties:
                lot_id:
                  type: string
                  minLength: 1
                pixel_size_nm:
                  type: number
                  exclusiveMinimum: 0
                magnification:
                  type: integer
                  exclusiveMinimum: 0
                material_family:
                  type: string
                  minLength: 1
                file:
                  type: string
                  format: binary
                  description: >
                    MVP accepts non-empty image files up to 5 MB with extensions
                    jpg, jpeg, png, tif, tiff, or bmp and matching image content types.
      responses:
        "200":
          description: Stored SEM image and mock lot analysis.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/SemUploadResponse"
        "422":
          description: Validation error.

  /api/lots:
    get:
      operationId: listLots
      summary: List stored lot records from the in-memory MVP store.
      responses:
        "200":
          description: Stored lot records.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/LotListResponse"

  /api/lots/{lot_id}:
    get:
      operationId: getLot
      summary: Get one stored lot record.
      parameters:
        - name: lot_id
          in: path
          required: true
          schema:
            type: string
            minLength: 1
      responses:
        "200":
          description: Stored lot record.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/LotRecord"
        "404":
          description: Lot not found.

  /api/predict/what-if:
    post:
      operationId: predictWhatIf
      summary: Predict microstructure metrics for one calcination condition.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/WhatIfRequest"
      responses:
        "200":
          description: Deterministic mock prediction.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/WhatIfResponse"
        "422":
          description: Validation error.

  /api/process-map:
    post:
      operationId: createProcessMap
      summary: Generate a prediction grid over temperature and hold time.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/ProcessMapRequest"
      responses:
        "200":
          description: Process map grid.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ProcessMapResponse"
        "422":
          description: Validation error.

  /api/recommend:
    post:
      operationId: recommendConditions
      summary: Rank calcination conditions by closeness to target morphology.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/RecommendationRequest"
      responses:
        "200":
          description: Ranked condition recommendations.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/RecommendationResponse"
        "422":
          description: Validation error.

components:
  schemas:
    HealthResponse:
      type: object
      additionalProperties: false
      required: [status]
      properties:
        status:
          type: string
          enum: [ok]

    SemAnalyzeRequest:
      type: object
      additionalProperties: false
      required:
        - lot_id
        - image_filename
        - pixel_size_nm
        - magnification
        - material_family
      properties:
        lot_id:
          type: string
          minLength: 1
          example: LOT-001
        image_filename:
          type: string
          minLength: 1
          example: sem_lot_001.png
        pixel_size_nm:
          type: number
          exclusiveMinimum: 0
          example: 25.0
        magnification:
          type: integer
          exclusiveMinimum: 0
          example: 5000
        material_family:
          type: string
          minLength: 1
          example: NCM

    SemAnalyzeResponse:
      type: object
      additionalProperties: false
      required:
        - lot_id
        - segmentation_status
        - descriptor
      properties:
        lot_id:
          type: string
        segmentation_status:
          type: string
          enum: [mocked]
        descriptor:
          $ref: "#/components/schemas/SemDescriptor"

    SemUploadResponse:
      type: object
      additionalProperties: false
      required: [lot]
      properties:
        lot:
          $ref: "#/components/schemas/LotRecord"

    LotListResponse:
      type: object
      additionalProperties: false
      required: [lots]
      properties:
        lots:
          type: array
          items:
            $ref: "#/components/schemas/LotRecord"

    LotRecord:
      type: object
      additionalProperties: false
      required:
        - lot_id
        - material_family
        - image_filename
        - stored_image_path
        - pixel_size_nm
        - magnification
        - segmentation_status
        - analysis_method
        - descriptor
        - created_at
      properties:
        lot_id:
          type: string
          minLength: 1
        material_family:
          type: string
          minLength: 1
        image_filename:
          type: string
          minLength: 1
        stored_image_path:
          type:
            - string
            - "null"
        pixel_size_nm:
          type: number
          exclusiveMinimum: 0
        magnification:
          type: integer
          exclusiveMinimum: 0
        segmentation_status:
          type: string
          enum: [mocked]
        analysis_method:
          type: string
          enum: [mock_deterministic]
        descriptor:
          $ref: "#/components/schemas/SemDescriptor"
        created_at:
          type: string
          format: date-time

    SemDescriptor:
      type: object
      additionalProperties: false
      required:
        - lot_id
        - material_family
        - d10_um
        - d50_um
        - d90_um
        - grain_size_distribution_width
        - porosity
        - pore_size_proxy_um
        - neck_density
        - aspect_ratio
        - roundness
        - agglomeration_index
        - surface_roughness_proxy
        - surface_area_proxy
        - confidence
      properties:
        lot_id:
          type: string
          minLength: 1
        material_family:
          type: string
          minLength: 1
        d10_um:
          type: number
          exclusiveMinimum: 0
        d50_um:
          type: number
          exclusiveMinimum: 0
        d90_um:
          type: number
          exclusiveMinimum: 0
        grain_size_distribution_width:
          type: number
          minimum: 0
        porosity:
          type: number
          minimum: 0
          maximum: 1
        pore_size_proxy_um:
          type: number
          minimum: 0
        neck_density:
          type: number
          minimum: 0
        aspect_ratio:
          type: number
          minimum: 1
        roundness:
          type: number
          minimum: 0
          maximum: 1
        agglomeration_index:
          type: number
          minimum: 0
        surface_roughness_proxy:
          type: number
          minimum: 0
        surface_area_proxy:
          type: number
          minimum: 0
        confidence:
          type: number
          minimum: 0
          maximum: 1
      description: >
        Pydantic implementation must additionally enforce d10_um <= d50_um <= d90_um.

    CalcinationCondition:
      type: object
      additionalProperties: false
      required:
        - temperature_c
        - hold_time_h
        - oxygen_partial_pressure_atm
      properties:
        temperature_c:
          type: number
          exclusiveMinimum: 0
          example: 780.0
        hold_time_h:
          type: number
          exclusiveMinimum: 0
          example: 8.0
        oxygen_partial_pressure_atm:
          type: number
          exclusiveMinimum: 0
          maximum: 1
          example: 0.21

    MicrostructurePrediction:
      type: object
      additionalProperties: false
      required:
        - predicted_d50_um
        - grain_size_distribution_width
        - predicted_porosity
        - neck_growth_index
        - surface_area_proxy
        - confidence
      properties:
        predicted_d50_um:
          type: number
          minimum: 0
        grain_size_distribution_width:
          type: number
          minimum: 0
        predicted_porosity:
          type: number
          minimum: 0
          maximum: 1
        neck_growth_index:
          type: number
          minimum: 0
        surface_area_proxy:
          type: number
          minimum: 0
        confidence:
          type: number
          minimum: 0
          maximum: 1

    WhatIfRequest:
      type: object
      additionalProperties: false
      required: [descriptor, condition]
      properties:
        descriptor:
          $ref: "#/components/schemas/SemDescriptor"
        condition:
          $ref: "#/components/schemas/CalcinationCondition"

    WhatIfResponse:
      type: object
      additionalProperties: false
      required: [prediction, model_type]
      properties:
        prediction:
          $ref: "#/components/schemas/MicrostructurePrediction"
        model_type:
          type: string
          enum: [mock_deterministic]

    ProcessMapRequest:
      type: object
      additionalProperties: false
      required:
        - descriptor
        - temperature_c_values
        - hold_time_h_values
        - oxygen_partial_pressure_atm
      properties:
        descriptor:
          $ref: "#/components/schemas/SemDescriptor"
        temperature_c_values:
          type: array
          minItems: 1
          items:
            type: number
            exclusiveMinimum: 0
        hold_time_h_values:
          type: array
          minItems: 1
          items:
            type: number
            exclusiveMinimum: 0
        oxygen_partial_pressure_atm:
          type: number
          exclusiveMinimum: 0
          maximum: 1

    ProcessMapCell:
      type: object
      additionalProperties: false
      required: [condition, prediction]
      properties:
        condition:
          $ref: "#/components/schemas/CalcinationCondition"
        prediction:
          $ref: "#/components/schemas/MicrostructurePrediction"

    ProcessMapResponse:
      type: object
      additionalProperties: false
      required: [grid]
      properties:
        grid:
          type: array
          items:
            $ref: "#/components/schemas/ProcessMapCell"

    RecommendationTarget:
      type: object
      additionalProperties: false
      required:
        - d50_um
        - porosity
        - neck_growth_index
      properties:
        d50_um:
          type: number
          exclusiveMinimum: 0
        porosity:
          type: number
          minimum: 0
          maximum: 1
        neck_growth_index:
          type: number
          minimum: 0

    RecommendationRequest:
      type: object
      additionalProperties: false
      required:
        - descriptor
        - target
        - temperature_c_values
        - hold_time_h_values
        - oxygen_partial_pressure_atm
      properties:
        descriptor:
          $ref: "#/components/schemas/SemDescriptor"
        target:
          $ref: "#/components/schemas/RecommendationTarget"
        temperature_c_values:
          type: array
          minItems: 1
          items:
            type: number
            exclusiveMinimum: 0
        hold_time_h_values:
          type: array
          minItems: 1
          items:
            type: number
            exclusiveMinimum: 0
        oxygen_partial_pressure_atm:
          type: number
          exclusiveMinimum: 0
          maximum: 1

    RecommendationItem:
      type: object
      additionalProperties: false
      required:
        - rank
        - condition
        - prediction
        - score
      properties:
        rank:
          type: integer
          minimum: 1
        condition:
          $ref: "#/components/schemas/CalcinationCondition"
        prediction:
          $ref: "#/components/schemas/MicrostructurePrediction"
        score:
          type: number
          minimum: 0

    RecommendationResponse:
      type: object
      additionalProperties: false
      required: [recommendations]
      properties:
        recommendations:
          type: array
          maxItems: 5
          items:
            $ref: "#/components/schemas/RecommendationItem"
```

## Additional Behavioral Requirements

- `POST /api/process-map` returns one grid item for every temperature and hold-time combination.
- `POST /api/recommend` returns at most 5 recommendations.
- Recommendations are sorted by ascending score.
- For identical inputs, all endpoints return identical outputs.
- Mock predictions are product placeholders and must be labeled with `model_type: mock_deterministic` where applicable.
- The lot store is in-memory for the MVP and can be replaced by a database later.
- Uploaded SEM images are stored as files under `data/uploads/`; descriptor extraction remains mock deterministic.
- Uploading or analyzing the same `lot_id` overwrites the existing in-memory lot record.
