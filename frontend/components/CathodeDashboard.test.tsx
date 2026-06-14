import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";

import type {
  MicrostructurePrediction,
  ProcessMapCell,
  RecommendationItem,
  SemAnalyzeRequest,
  SemDescriptor,
} from "@/types/api";
import { CathodeDashboard } from "./CathodeDashboard";

const descriptor: SemDescriptor = {
  lot_id: "LOT-001",
  material_family: "NCM",
  d10_um: 0.4,
  d50_um: 0.8,
  d90_um: 1.4,
  grain_size_distribution_width: 1.25,
  porosity: 0.22,
  pore_size_proxy_um: 0.18,
  neck_density: 0.35,
  aspect_ratio: 1.2,
  roundness: 0.78,
  agglomeration_index: 0.45,
  surface_roughness_proxy: 0.62,
  surface_area_proxy: 1,
  confidence: 0.74,
};

const prediction: MicrostructurePrediction = {
  predicted_d50_um: 0.92,
  grain_size_distribution_width: 1.31,
  predicted_porosity: 0.18,
  neck_growth_index: 0.52,
  surface_area_proxy: 0.87,
  confidence: 0.73,
};

function lotRecord(overrides: Partial<SemDescriptor> = {}) {
  const lotDescriptor = { ...descriptor, ...overrides };
  return {
    lot_id: lotDescriptor.lot_id,
    material_family: lotDescriptor.material_family,
    image_filename: "sem_lot_001.png",
    stored_image_path: "data/uploads/LOT-001__sem_lot_001.png",
    pixel_size_nm: 25,
    magnification: 5000,
    segmentation_status: "mocked" as const,
    analysis_method: "mock_deterministic" as const,
    descriptor: lotDescriptor,
    created_at: "2026-06-14T00:00:00+00:00",
  };
}

function createApiClient() {
  const grid: ProcessMapCell[] = [
    {
      condition: {
        temperature_c: 740,
        hold_time_h: 4,
        oxygen_partial_pressure_atm: 0.21,
      },
      prediction,
    },
    {
      condition: {
        temperature_c: 760,
        hold_time_h: 8,
        oxygen_partial_pressure_atm: 0.21,
      },
      prediction: { ...prediction, predicted_d50_um: 0.96 },
    },
  ];

  const recommendations: RecommendationItem[] = grid.map((cell, index) => ({
    rank: index + 1,
    condition: cell.condition,
    prediction: cell.prediction,
    score: index * 0.1,
  }));

  return {
    analyzeSem: vi.fn(async (_request: SemAnalyzeRequest) => ({
      lot_id: "LOT-001",
      segmentation_status: "mocked" as const,
      descriptor,
    })),
    uploadSemImage: vi.fn(async () => ({
      lot: lotRecord(),
    })),
    listLots: vi.fn(async () => ({ lots: [] })),
    getLot: vi.fn(async () => lotRecord()),
    predictWhatIf: vi.fn(async () => ({
      prediction,
      model_type: "mock_deterministic" as const,
    })),
    createProcessMap: vi.fn(async () => ({ grid })),
    recommendConditions: vi.fn(async () => ({ recommendations })),
  };
}

describe("CathodeDashboard", () => {
  it("completes the SEM to recommendation workflow with a mocked API client", async () => {
    const user = userEvent.setup();
    const apiClient = createApiClient();

    render(React.createElement(CathodeDashboard, { apiClient }));

    await user.click(screen.getByRole("button", { name: /run sem analysis/i }));
    expect(await screen.findByText("segmentation: mocked")).toBeInTheDocument();
    expect(apiClient.analyzeSem).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /^predict$/i }));
    expect(await screen.findByText("Predicted D50")).toBeInTheDocument();
    expect(screen.getByText("0.920")).toBeInTheDocument();
    expect(apiClient.predictWhatIf).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /generate map/i }));
    expect(await screen.findByText("D50 0.960")).toBeInTheDocument();
    expect(apiClient.createProcessMap).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: /rank conditions/i }));
    const recommendationTables = screen.getAllByRole("table");
    const recommendations = recommendationTables[recommendationTables.length - 1];
    expect(within(recommendations).getByText("1")).toBeInTheDocument();
    expect(apiClient.recommendConditions).toHaveBeenCalledTimes(1);
  });

  it("blocks API calls when condition input violates the API contract", async () => {
    const user = userEvent.setup();
    const apiClient = createApiClient();

    render(React.createElement(CathodeDashboard, { apiClient }));

    await user.click(screen.getByRole("button", { name: /run sem analysis/i }));
    const oxygenInput = screen.getByLabelText("oxygen_partial_pressure_atm");
    await user.clear(oxygenInput);
    await user.type(oxygenInput, "1.5");
    await user.click(screen.getByRole("button", { name: /^predict$/i }));

    expect(
      await screen.findByText(
        "oxygen_partial_pressure_atm must be greater than 0 and less than or equal to 1.",
      ),
    ).toBeInTheDocument();
    expect(apiClient.predictWhatIf).not.toHaveBeenCalled();
  });

  it("uploads a selected SEM file and refreshes stored lots", async () => {
    const user = userEvent.setup();
    const apiClient = createApiClient();

    render(React.createElement(CathodeDashboard, { apiClient }));

    const file = new File(["fake"], "uploaded.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("sem_image_file"), file);
    await user.click(screen.getByRole("button", { name: /upload and analyze/i }));

    expect(apiClient.uploadSemImage).toHaveBeenCalledTimes(1);
    expect(apiClient.analyzeSem).not.toHaveBeenCalled();
    expect(apiClient.listLots).toHaveBeenCalled();
  });

  it("loads a stored lot and clears stale selected upload before reanalysis", async () => {
    const user = userEvent.setup();
    const apiClient = createApiClient();
    apiClient.listLots.mockResolvedValue({
      lots: [lotRecord({ lot_id: "LOT-STORED-001", d50_um: 1.1 })],
    });
    apiClient.getLot.mockResolvedValue(lotRecord({ lot_id: "LOT-STORED-001", d50_um: 1.1 }));

    render(React.createElement(CathodeDashboard, { apiClient }));

    const file = new File(["fake"], "stale.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("sem_image_file"), file);
    await user.click(await screen.findByText("LOT-STORED-001"));
    await user.click(screen.getByRole("button", { name: /run sem analysis/i }));

    expect(apiClient.getLot).toHaveBeenCalledWith("LOT-STORED-001");
    expect(apiClient.analyzeSem).toHaveBeenCalledTimes(1);
    expect(apiClient.uploadSemImage).not.toHaveBeenCalled();
  });
});
