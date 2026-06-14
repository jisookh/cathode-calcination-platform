# SEM Descriptor Final Schema v1.0

This schema is the canonical MVP morphology descriptor contract. Backend schemas, API responses, frontend tables, and mock model inputs must use these field names.

## JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://example.local/schemas/sem-descriptor-v1.json",
  "title": "SemDescriptor",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "lot_id",
    "material_family",
    "d10_um",
    "d50_um",
    "d90_um",
    "grain_size_distribution_width",
    "porosity",
    "pore_size_proxy_um",
    "neck_density",
    "aspect_ratio",
    "roundness",
    "agglomeration_index",
    "surface_roughness_proxy",
    "surface_area_proxy",
    "confidence"
  ],
  "properties": {
    "lot_id": {
      "type": "string",
      "minLength": 1
    },
    "material_family": {
      "type": "string",
      "minLength": 1,
      "examples": ["NCM"]
    },
    "d10_um": {
      "type": "number",
      "exclusiveMinimum": 0
    },
    "d50_um": {
      "type": "number",
      "exclusiveMinimum": 0
    },
    "d90_um": {
      "type": "number",
      "exclusiveMinimum": 0
    },
    "grain_size_distribution_width": {
      "type": "number",
      "minimum": 0,
      "description": "Dimensionless distribution width proxy, e.g. (D90-D10)/D50."
    },
    "porosity": {
      "type": "number",
      "minimum": 0,
      "maximum": 1,
      "description": "Initial pore area fraction or calibrated proxy."
    },
    "pore_size_proxy_um": {
      "type": "number",
      "minimum": 0
    },
    "neck_density": {
      "type": "number",
      "minimum": 0,
      "description": "Dimensionless contact/neck density proxy."
    },
    "aspect_ratio": {
      "type": "number",
      "minimum": 1
    },
    "roundness": {
      "type": "number",
      "minimum": 0,
      "maximum": 1
    },
    "agglomeration_index": {
      "type": "number",
      "minimum": 0
    },
    "surface_roughness_proxy": {
      "type": "number",
      "minimum": 0
    },
    "surface_area_proxy": {
      "type": "number",
      "minimum": 0
    },
    "confidence": {
      "type": "number",
      "minimum": 0,
      "maximum": 1
    }
  }
}
```

## Cross-Field Validation

Pydantic must enforce:

- `d10_um <= d50_um <= d90_um`
- all numeric values are finite
- `aspect_ratio >= 1`
- `confidence` is a model/data confidence proxy, not scientific validation

## Example

```json
{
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
  "confidence": 0.74
}
```

## Field Semantics

| Field | Unit | MVP Source | Used By |
| --- | --- | --- | --- |
| `lot_id` | none | user input | all workflows |
| `material_family` | none | user input | filtering/future models |
| `d10_um` | micrometer | mock SEM analyzer | predictor |
| `d50_um` | micrometer | mock SEM analyzer | predictor |
| `d90_um` | micrometer | mock SEM analyzer | predictor |
| `grain_size_distribution_width` | dimensionless | derived descriptor | predictor/result display |
| `porosity` | fraction | mock SEM analyzer | predictor |
| `pore_size_proxy_um` | micrometer | mock SEM analyzer | future PFM input |
| `neck_density` | dimensionless | mock SEM analyzer | predictor |
| `aspect_ratio` | dimensionless | mock SEM analyzer | future descriptor analysis |
| `roundness` | dimensionless | mock SEM analyzer | future descriptor analysis |
| `agglomeration_index` | dimensionless | mock SEM analyzer | predictor |
| `surface_roughness_proxy` | dimensionless | mock SEM analyzer | future PFM input |
| `surface_area_proxy` | dimensionless | mock SEM analyzer | predictor |
| `confidence` | fraction | mock SEM analyzer | UI/API display |

## Implementation Notes

- Use this schema for backend Pydantic models and frontend TypeScript types.
- Do not add battery performance fields.
- Do not add raw segmentation mask fields to this object.
- If real segmentation arrives later, keep this descriptor schema stable and add separate segmentation-result schemas.
