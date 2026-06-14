# Data Schema Index

This file points implementation agents to the authoritative schema documents.

## Authoritative Schemas

- SEM Descriptor: [SEM_DESCRIPTOR_SCHEMA.md](./SEM_DESCRIPTOR_SCHEMA.md)
- API request/response schemas: [API_SPEC.md](./API_SPEC.md)

## Rule

Do not implement legacy descriptor fields such as `d10`, `d50`, or `d90`.

Use the v1.0 field names:

- `d10_um`
- `d50_um`
- `d90_um`
- `grain_size_distribution_width`
- `porosity`
- `pore_size_proxy_um`
- `neck_density`
- `aspect_ratio`
- `roundness`
- `agglomeration_index`
- `surface_roughness_proxy`
- `surface_area_proxy`
- `confidence`
