import type {
  HealthResponse,
  LotListResponse,
  LotRecord,
  ProcessMapRequest,
  ProcessMapResponse,
  RecommendationRequest,
  RecommendationResponse,
  SemAnalyzeRequest,
  SemAnalyzeResponse,
  SemUploadRequest,
  SemUploadResponse,
  WhatIfRequest,
  WhatIfResponse,
} from "../types/api";

const DEFAULT_API_BASE_URL = "http://localhost:8000";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ??
  DEFAULT_API_BASE_URL;

export class ApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly details: unknown;

  constructor(status: number, statusText: string, details: unknown) {
    super(`API request failed with ${status} ${statusText}`);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.details = details;
  }
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text.length > 0 ? text : null;
}

async function requestJson<TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
  });

  const body = await parseResponseBody(response);

  if (!response.ok) {
    throw new ApiError(response.status, response.statusText, body);
  }

  return body as TResponse;
}

async function postJson<TRequest, TResponse>(
  path: string,
  payload: TRequest,
): Promise<TResponse> {
  return requestJson<TResponse>(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function getHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/health");
}

export function analyzeSem(
  payload: SemAnalyzeRequest,
): Promise<SemAnalyzeResponse> {
  return postJson<SemAnalyzeRequest, SemAnalyzeResponse>(
    "/api/sem/analyze",
    payload,
  );
}

export function uploadSemImage(
  payload: SemUploadRequest,
): Promise<SemUploadResponse> {
  const formData = new FormData();
  formData.append("lot_id", payload.lot_id);
  formData.append("pixel_size_nm", String(payload.pixel_size_nm));
  formData.append("magnification", String(payload.magnification));
  formData.append("material_family", payload.material_family);
  formData.append("file", payload.file);

  return requestJson<SemUploadResponse>("/api/sem/upload", {
    method: "POST",
    body: formData,
  });
}

export function listLots(): Promise<LotListResponse> {
  return requestJson<LotListResponse>("/api/lots");
}

export function getLot(lotId: string): Promise<LotRecord> {
  return requestJson<LotRecord>(`/api/lots/${encodeURIComponent(lotId)}`);
}

export function predictWhatIf(
  payload: WhatIfRequest,
): Promise<WhatIfResponse> {
  return postJson<WhatIfRequest, WhatIfResponse>(
    "/api/predict/what-if",
    payload,
  );
}

export function createProcessMap(
  payload: ProcessMapRequest,
): Promise<ProcessMapResponse> {
  return postJson<ProcessMapRequest, ProcessMapResponse>(
    "/api/process-map",
    payload,
  );
}

export function recommendConditions(
  payload: RecommendationRequest,
): Promise<RecommendationResponse> {
  return postJson<RecommendationRequest, RecommendationResponse>(
    "/api/recommend",
    payload,
  );
}
