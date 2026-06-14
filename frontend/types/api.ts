export type HealthResponse = {
  status: "ok";
};

export type SemAnalyzeRequest = {
  lot_id: string;
  image_filename: string;
  pixel_size_nm: number;
  magnification: number;
  material_family: string;
};

export type SemDescriptor = {
  lot_id: string;
  material_family: string;
  d10_um: number;
  d50_um: number;
  d90_um: number;
  grain_size_distribution_width: number;
  porosity: number;
  pore_size_proxy_um: number;
  neck_density: number;
  aspect_ratio: number;
  roundness: number;
  agglomeration_index: number;
  surface_roughness_proxy: number;
  surface_area_proxy: number;
  confidence: number;
};

export type SemAnalyzeResponse = {
  lot_id: string;
  segmentation_status: "mocked";
  descriptor: SemDescriptor;
};

export type LotRecord = {
  lot_id: string;
  material_family: string;
  image_filename: string;
  stored_image_path: string | null;
  pixel_size_nm: number;
  magnification: number;
  segmentation_status: "mocked";
  analysis_method: "mock_deterministic";
  descriptor: SemDescriptor;
  created_at: string;
};

export type LotListResponse = {
  lots: LotRecord[];
};

export type SemUploadRequest = {
  lot_id: string;
  pixel_size_nm: number;
  magnification: number;
  material_family: string;
  file: File;
};

export type SemUploadResponse = {
  lot: LotRecord;
};

export type CalcinationCondition = {
  temperature_c: number;
  hold_time_h: number;
  oxygen_partial_pressure_atm: number;
};

export type MicrostructurePrediction = {
  predicted_d50_um: number;
  grain_size_distribution_width: number;
  predicted_porosity: number;
  neck_growth_index: number;
  surface_area_proxy: number;
  confidence: number;
};

export type WhatIfRequest = {
  descriptor: SemDescriptor;
  condition: CalcinationCondition;
};

export type WhatIfResponse = {
  prediction: MicrostructurePrediction;
  model_type: "mock_deterministic";
};

export type ProcessMapRequest = {
  descriptor: SemDescriptor;
  temperature_c_values: number[];
  hold_time_h_values: number[];
  oxygen_partial_pressure_atm: number;
};

export type ProcessMapCell = {
  condition: CalcinationCondition;
  prediction: MicrostructurePrediction;
};

export type ProcessMapResponse = {
  grid: ProcessMapCell[];
};

export type RecommendationTarget = {
  d50_um: number;
  porosity: number;
  neck_growth_index: number;
};

export type RecommendationRequest = {
  descriptor: SemDescriptor;
  target: RecommendationTarget;
  temperature_c_values: number[];
  hold_time_h_values: number[];
  oxygen_partial_pressure_atm: number;
};

export type RecommendationItem = {
  rank: number;
  condition: CalcinationCondition;
  prediction: MicrostructurePrediction;
  score: number;
};

export type RecommendationResponse = {
  recommendations: RecommendationItem[];
};
