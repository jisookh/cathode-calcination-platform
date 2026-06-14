"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";

import {
  analyzeSem,
  createProcessMap,
  getLot,
  listLots,
  predictWhatIf,
  recommendConditions,
  uploadSemImage,
} from "@/lib/api";
import type {
  CalcinationCondition,
  LotListResponse,
  LotRecord,
  MicrostructurePrediction,
  ProcessMapCell,
  RecommendationItem,
  RecommendationRequest,
  RecommendationTarget,
  SemAnalyzeRequest,
  SemAnalyzeResponse,
  SemDescriptor,
  SemUploadRequest,
  SemUploadResponse,
  WhatIfRequest,
  WhatIfResponse,
  ProcessMapRequest,
  ProcessMapResponse,
  RecommendationResponse,
} from "@/types/api";

import { DescriptorTable } from "./DescriptorTable";
import { MetricCard } from "./MetricCard";
import { ProcessMapTable } from "./ProcessMapTable";
import { RecommendationTable } from "./RecommendationTable";

type CathodeApiClient = {
  analyzeSem: (request: SemAnalyzeRequest) => Promise<SemAnalyzeResponse>;
  uploadSemImage: (request: SemUploadRequest) => Promise<SemUploadResponse>;
  listLots: () => Promise<LotListResponse>;
  getLot: (lotId: string) => Promise<LotRecord>;
  predictWhatIf: (request: WhatIfRequest) => Promise<WhatIfResponse>;
  createProcessMap: (request: ProcessMapRequest) => Promise<ProcessMapResponse>;
  recommendConditions: (
    request: RecommendationRequest,
  ) => Promise<RecommendationResponse>;
};

type CathodeDashboardProps = {
  apiClient?: CathodeApiClient;
};

type RequestState = {
  loading: boolean;
  error: string | null;
};

const initialSemForm: SemAnalyzeRequest = {
  lot_id: "LOT-001",
  image_filename: "sem_lot_001.png",
  pixel_size_nm: 25,
  magnification: 5000,
  material_family: "NCM",
};

const initialCondition: CalcinationCondition = {
  temperature_c: 780,
  hold_time_h: 8,
  oxygen_partial_pressure_atm: 0.21,
};

const initialTarget: RecommendationTarget = {
  d50_um: 1.2,
  porosity: 0.16,
  neck_growth_index: 0.55,
};

const defaultTemperatures = "740, 760, 780, 800, 820";
const defaultHoldTimes = "4, 6, 8, 10";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function NumberInput({
  value,
  onChange,
  min,
  max,
  step = "any",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number | "any";
}) {
  return (
    <input
      className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm tabular-nums text-slate-950 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
      max={max}
      min={min}
      step={step}
      type="number"
      value={Number.isNaN(value) ? "" : value}
      onChange={(event: ChangeEvent<HTMLInputElement>) =>
        onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))
      }
    />
  );
}

function SubmitButton({
  children,
  disabled,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      className="h-9 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      disabled={disabled}
      type="submit"
    >
      {children}
    </button>
  );
}

function Panel({
  id,
  title,
  status,
  children,
}: {
  id: string;
  title: string;
  status?: string;
  children: ReactNode;
}) {
  return (
    <section
      className="scroll-mt-4 border-t border-slate-200 py-5 first:border-t-0 first:pt-0"
      id={id}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        {status ? (
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600">
            {status}
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function InlineState({ state }: { state: RequestState }) {
  if (state.loading) {
    return <p className="text-sm text-slate-600">Request in progress...</p>;
  }

  if (state.error) {
    return (
      <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {state.error}
      </p>
    );
  }

  return null;
}

function parseNumberList(value: string, label: string) {
  const entries = value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  const numbers = entries.map((entry) => Number(entry));

  if (
    !numbers.length ||
    numbers.some((entry) => !Number.isFinite(entry) || entry <= 0)
  ) {
    throw new Error(`${label} must contain positive comma-separated numbers.`);
  }

  return numbers;
}

function isPositiveFinite(value: number) {
  return Number.isFinite(value) && value > 0;
}

function isUnitInterval(value: number) {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

function validateSemForm(form: SemAnalyzeRequest) {
  if (!form.lot_id.trim()) {
    return "lot_id is required.";
  }
  if (!form.image_filename.trim()) {
    return "image_filename is required.";
  }
  if (!form.material_family.trim()) {
    return "material_family is required.";
  }
  if (!isPositiveFinite(form.pixel_size_nm)) {
    return "pixel_size_nm must be greater than 0.";
  }
  if (!Number.isInteger(form.magnification) || form.magnification <= 0) {
    return "magnification must be a positive integer.";
  }
  return null;
}

function validateCondition(condition: CalcinationCondition) {
  if (!isPositiveFinite(condition.temperature_c)) {
    return "temperature_c must be greater than 0.";
  }
  if (!isPositiveFinite(condition.hold_time_h)) {
    return "hold_time_h must be greater than 0.";
  }
  if (!isPositiveFinite(condition.oxygen_partial_pressure_atm) || condition.oxygen_partial_pressure_atm > 1) {
    return "oxygen_partial_pressure_atm must be greater than 0 and less than or equal to 1.";
  }
  return null;
}

function validateTarget(target: RecommendationTarget) {
  if (!isPositiveFinite(target.d50_um)) {
    return "target.d50_um must be greater than 0.";
  }
  if (!isUnitInterval(target.porosity)) {
    return "target.porosity must be between 0 and 1.";
  }
  if (!Number.isFinite(target.neck_growth_index) || target.neck_growth_index < 0) {
    return "target.neck_growth_index must be greater than or equal to 0.";
  }
  return null;
}

function formatMetric(value: number) {
  return value.toFixed(3);
}

function PredictionCards({
  prediction,
}: {
  prediction?: MicrostructurePrediction | null;
}) {
  if (!prediction) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
        Submit a condition to show predicted microstructure metrics.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <MetricCard
        label="Predicted D50"
        tone="accent"
        unit="um"
        value={formatMetric(prediction.predicted_d50_um)}
      />
      <MetricCard
        label="Predicted porosity"
        unit="fraction"
        value={formatMetric(prediction.predicted_porosity)}
      />
      <MetricCard
        label="Neck growth index"
        value={formatMetric(prediction.neck_growth_index)}
      />
      <MetricCard
        label="Grain distribution width"
        value={formatMetric(prediction.grain_size_distribution_width)}
      />
      <MetricCard
        label="Surface area proxy"
        value={formatMetric(prediction.surface_area_proxy)}
      />
      <MetricCard
        label="Confidence"
        unit="fraction"
        value={formatMetric(prediction.confidence)}
      />
    </div>
  );
}

export function CathodeDashboard({ apiClient }: CathodeDashboardProps) {
  const client = useMemo(
    () =>
      apiClient ?? {
        analyzeSem,
        uploadSemImage,
        listLots,
        getLot,
        predictWhatIf,
        createProcessMap,
        recommendConditions,
      },
    [apiClient],
  );

  const [semForm, setSemForm] = useState<SemAnalyzeRequest>(initialSemForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [descriptor, setDescriptor] = useState<SemDescriptor | null>(null);
  const [segmentationStatus, setSegmentationStatus] = useState<string | null>(
    null,
  );
  const [lots, setLots] = useState<LotRecord[]>([]);

  const [condition, setCondition] =
    useState<CalcinationCondition>(initialCondition);
  const [prediction, setPrediction] =
    useState<MicrostructurePrediction | null>(null);
  const [modelType, setModelType] = useState<string | null>(null);

  const [temperatureGrid, setTemperatureGrid] = useState(defaultTemperatures);
  const [holdTimeGrid, setHoldTimeGrid] = useState(defaultHoldTimes);
  const [processMap, setProcessMap] = useState<ProcessMapCell[]>([]);

  const [target, setTarget] = useState<RecommendationTarget>(initialTarget);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>(
    [],
  );

  const [semState, setSemState] = useState<RequestState>({
    loading: false,
    error: null,
  });
  const [lotState, setLotState] = useState<RequestState>({
    loading: false,
    error: null,
  });
  const [whatIfState, setWhatIfState] = useState<RequestState>({
    loading: false,
    error: null,
  });
  const [mapState, setMapState] = useState<RequestState>({
    loading: false,
    error: null,
  });
  const [recommendState, setRecommendState] = useState<RequestState>({
    loading: false,
    error: null,
  });

  function applyLot(lot: LotRecord) {
    setSelectedFile(null);
    setDescriptor(lot.descriptor);
    setSegmentationStatus(lot.segmentation_status);
    setSemForm({
      lot_id: lot.lot_id,
      image_filename: lot.image_filename,
      pixel_size_nm: lot.pixel_size_nm,
      magnification: lot.magnification,
      material_family: lot.material_family,
    });
    setPrediction(null);
    setProcessMap([]);
    setRecommendations([]);
  }

  const refreshLots = useCallback(async () => {
    setLotState({ loading: true, error: null });
    try {
      const response = await client.listLots();
      setLots(response.lots);
      setLotState({ loading: false, error: null });
    } catch (error) {
      setLotState({
        loading: false,
        error: error instanceof Error ? error.message : "Lot list failed.",
      });
    }
  }, [client]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void refreshLots();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [refreshLots]);

  async function handleSemSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateSemForm(semForm);
    if (validationError) {
      setSemState({ loading: false, error: validationError });
      return;
    }
    setSemState({ loading: true, error: null });

    try {
      if (selectedFile) {
        const response = await client.uploadSemImage({
          lot_id: semForm.lot_id,
          pixel_size_nm: semForm.pixel_size_nm,
          magnification: semForm.magnification,
          material_family: semForm.material_family,
          file: selectedFile,
        });
        applyLot(response.lot);
      } else {
        const response = await client.analyzeSem(semForm);
        setDescriptor(response.descriptor);
        setSegmentationStatus(response.segmentation_status);
        setPrediction(null);
        setProcessMap([]);
        setRecommendations([]);
      }
      await refreshLots();
      setSemState({ loading: false, error: null });
    } catch (error) {
      setSemState({
        loading: false,
        error: error instanceof Error ? error.message : "SEM analysis failed.",
      });
    }
  }

  async function handleLotSelect(lotId: string) {
    setLotState({ loading: true, error: null });
    try {
      const lot = await client.getLot(lotId);
      applyLot(lot);
      setLotState({ loading: false, error: null });
    } catch (error) {
      setLotState({
        loading: false,
        error: error instanceof Error ? error.message : "Lot load failed.",
      });
    }
  }

  async function handleWhatIfSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!descriptor) {
      setWhatIfState({
        loading: false,
        error: "Run SEM analysis before what-if prediction.",
      });
      return;
    }
    const validationError = validateCondition(condition);
    if (validationError) {
      setWhatIfState({ loading: false, error: validationError });
      return;
    }

    setWhatIfState({ loading: true, error: null });

    try {
      const response = await client.predictWhatIf({ descriptor, condition });
      setPrediction(response.prediction);
      setModelType(response.model_type);
      setWhatIfState({ loading: false, error: null });
    } catch (error) {
      setWhatIfState({
        loading: false,
        error:
          error instanceof Error ? error.message : "What-if prediction failed.",
      });
    }
  }

  async function handleProcessMapSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!descriptor) {
      setMapState({
        loading: false,
        error: "Run SEM analysis before process map generation.",
      });
      return;
    }
    const validationError = validateCondition(condition);
    if (validationError) {
      setMapState({ loading: false, error: validationError });
      return;
    }

    setMapState({ loading: true, error: null });

    try {
      const response = await client.createProcessMap({
        descriptor,
        temperature_c_values: parseNumberList(temperatureGrid, "Temperature grid"),
        hold_time_h_values: parseNumberList(holdTimeGrid, "Hold-time grid"),
        oxygen_partial_pressure_atm: condition.oxygen_partial_pressure_atm,
      });
      setProcessMap(response.grid);
      setMapState({ loading: false, error: null });
    } catch (error) {
      setMapState({
        loading: false,
        error:
          error instanceof Error ? error.message : "Process map generation failed.",
      });
    }
  }

  async function handleRecommendationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!descriptor) {
      setRecommendState({
        loading: false,
        error: "Run SEM analysis before recommendation ranking.",
      });
      return;
    }
    const conditionError = validateCondition(condition);
    if (conditionError) {
      setRecommendState({ loading: false, error: conditionError });
      return;
    }
    const targetError = validateTarget(target);
    if (targetError) {
      setRecommendState({ loading: false, error: targetError });
      return;
    }

    setRecommendState({ loading: true, error: null });

    try {
      const response = await client.recommendConditions({
        descriptor,
        target,
        temperature_c_values: parseNumberList(temperatureGrid, "Temperature grid"),
        hold_time_h_values: parseNumberList(holdTimeGrid, "Hold-time grid"),
        oxygen_partial_pressure_atm: condition.oxygen_partial_pressure_atm,
      });
      setRecommendations(response.recommendations);
      setRecommendState({ loading: false, error: null });
    } catch (error) {
      setRecommendState({
        loading: false,
        error:
          error instanceof Error
            ? error.message
            : "Recommendation ranking failed.",
      });
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-md border border-slate-200 bg-white p-3">
          <div className="mb-3">
            <h1 className="text-lg font-semibold leading-tight">
              Calcination Decision Support
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              SEM-AI + PFM surrogate MVP
            </p>
          </div>
          <nav className="grid gap-1 text-sm">
            <a className="rounded px-2 py-1.5 hover:bg-slate-100" href="#sem">
              SEM
            </a>
            <a
              className="rounded px-2 py-1.5 hover:bg-slate-100"
              href="#what-if"
            >
              What-If
            </a>
            <a
              className="rounded px-2 py-1.5 hover:bg-slate-100"
              href="#process-map"
            >
              Process Map
            </a>
            <a
              className="rounded px-2 py-1.5 hover:bg-slate-100"
              href="#recommendations"
            >
              Recommendations
            </a>
          </nav>
          <div className="mt-4 border-t border-slate-200 pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Lots
              </span>
              <button
                className="rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => void refreshLots()}
                type="button"
              >
                Refresh
              </button>
            </div>
            <div className="grid max-h-48 gap-1 overflow-auto text-xs">
              {lots.length ? (
                lots.map((lot) => (
                  <button
                    className="rounded border border-slate-200 px-2 py-1.5 text-left hover:bg-slate-50"
                    key={lot.lot_id}
                    onClick={() => void handleLotSelect(lot.lot_id)}
                    type="button"
                  >
                    <span className="block font-medium text-slate-800">
                      {lot.lot_id}
                    </span>
                    <span className="block truncate text-slate-500">
                      {lot.image_filename}
                    </span>
                  </button>
                ))
              ) : (
                <span className="rounded border border-dashed border-slate-200 px-2 py-2 text-slate-500">
                  No stored lots
                </span>
              )}
            </div>
            <div className="mt-2">
              <InlineState state={lotState} />
            </div>
          </div>
          <div className="mt-4 grid gap-2 border-t border-slate-200 pt-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Descriptor</span>
              <span className="font-medium">
                {descriptor ? descriptor.lot_id : "empty"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Model</span>
              <span className="font-medium">{modelType ?? "pending"}</span>
            </div>
          </div>
        </aside>

        <div className="rounded-md border border-slate-200 bg-white p-4">
          <Panel
            id="sem"
            status={
              segmentationStatus ? `segmentation: ${segmentationStatus}` : "ready"
            }
            title="SEM Analysis"
          >
            <form
              className="grid gap-3 md:grid-cols-5"
              noValidate
              onSubmit={handleSemSubmit}
            >
              <Field label="lot_id">
                <TextInput
                  value={semForm.lot_id}
                  onChange={(value) =>
                    setSemForm((current) => ({ ...current, lot_id: value }))
                  }
                />
              </Field>
              <Field label="image_filename">
                <TextInput
                  value={semForm.image_filename}
                  onChange={(value) =>
                    setSemForm((current) => ({
                      ...current,
                      image_filename: value,
                    }))
                  }
                />
              </Field>
              <Field label="sem_image_file">
                <input
                  className="h-9 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-950 outline-none transition file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-slate-700 focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setSelectedFile(file);
                    if (file) {
                      setSemForm((current) => ({
                        ...current,
                        image_filename: file.name,
                      }));
                    }
                  }}
                  type="file"
                />
              </Field>
              <Field label="pixel_size_nm">
                <NumberInput
                  min={0.000001}
                  value={semForm.pixel_size_nm}
                  onChange={(value) =>
                    setSemForm((current) => ({
                      ...current,
                      pixel_size_nm: value,
                    }))
                  }
                />
              </Field>
              <Field label="magnification">
                <NumberInput
                  min={1}
                  step={1}
                  value={semForm.magnification}
                  onChange={(value) =>
                    setSemForm((current) => ({
                      ...current,
                      magnification: value,
                    }))
                  }
                />
              </Field>
              <div className="grid gap-1 text-sm">
                <Field label="material_family">
                  <TextInput
                    value={semForm.material_family}
                    onChange={(value) =>
                      setSemForm((current) => ({
                        ...current,
                        material_family: value,
                      }))
                    }
                  />
                </Field>
              </div>
              <div className="md:col-span-5">
                <SubmitButton disabled={semState.loading}>
                  {semState.loading
                    ? "Analyzing..."
                    : selectedFile
                      ? "Upload and analyze"
                      : "Run SEM analysis"}
                </SubmitButton>
              </div>
            </form>
            <div className="mt-3">
              <InlineState state={semState} />
            </div>
            <div className="mt-4">
              <DescriptorTable descriptor={descriptor} />
            </div>
          </Panel>

          <Panel id="what-if" status={modelType ?? "mock pending"} title="What-If">
            <form
              className="grid gap-3 md:grid-cols-4"
              noValidate
              onSubmit={handleWhatIfSubmit}
            >
              <Field label="temperature_c">
                <NumberInput
                  min={0.000001}
                  value={condition.temperature_c}
                  onChange={(value) =>
                    setCondition((current) => ({
                      ...current,
                      temperature_c: value,
                    }))
                  }
                />
              </Field>
              <Field label="hold_time_h">
                <NumberInput
                  min={0.000001}
                  value={condition.hold_time_h}
                  onChange={(value) =>
                    setCondition((current) => ({ ...current, hold_time_h: value }))
                  }
                />
              </Field>
              <Field label="oxygen_partial_pressure_atm">
                <NumberInput
                  max={1}
                  min={0.000001}
                  value={condition.oxygen_partial_pressure_atm}
                  onChange={(value) =>
                    setCondition((current) => ({
                      ...current,
                      oxygen_partial_pressure_atm: value,
                    }))
                  }
                />
              </Field>
              <div className="flex items-end">
                <SubmitButton disabled={whatIfState.loading || !descriptor}>
                  {whatIfState.loading ? "Predicting..." : "Predict"}
                </SubmitButton>
              </div>
            </form>
            <div className="mt-3">
              <InlineState state={whatIfState} />
            </div>
            <div className="mt-4">
              <PredictionCards prediction={prediction} />
            </div>
          </Panel>

          <Panel id="process-map" title="Process Map">
            <form
              className="grid gap-3 md:grid-cols-[1fr_1fr_180px]"
              noValidate
              onSubmit={handleProcessMapSubmit}
            >
              <Field label="temperature_c_values">
                <TextInput
                  value={temperatureGrid}
                  onChange={setTemperatureGrid}
                  placeholder="740, 760, 780"
                />
              </Field>
              <Field label="hold_time_h_values">
                <TextInput
                  value={holdTimeGrid}
                  onChange={setHoldTimeGrid}
                  placeholder="4, 6, 8"
                />
              </Field>
              <div className="flex items-end">
                <SubmitButton disabled={mapState.loading || !descriptor}>
                  {mapState.loading ? "Generating..." : "Generate map"}
                </SubmitButton>
              </div>
            </form>
            <div className="mt-3">
              <InlineState state={mapState} />
            </div>
            <div className="mt-4">
              <ProcessMapTable cells={processMap} />
            </div>
          </Panel>

          <Panel id="recommendations" title="Recommendations">
            <form
              className="grid gap-3 md:grid-cols-4"
              noValidate
              onSubmit={handleRecommendationSubmit}
            >
              <Field label="target.d50_um">
                <NumberInput
                  min={0.000001}
                  value={target.d50_um}
                  onChange={(value) =>
                    setTarget((current) => ({ ...current, d50_um: value }))
                  }
                />
              </Field>
              <Field label="target.porosity">
                <NumberInput
                  max={1}
                  min={0}
                  value={target.porosity}
                  onChange={(value) =>
                    setTarget((current) => ({ ...current, porosity: value }))
                  }
                />
              </Field>
              <Field label="target.neck_growth_index">
                <NumberInput
                  min={0}
                  value={target.neck_growth_index}
                  onChange={(value) =>
                    setTarget((current) => ({
                      ...current,
                      neck_growth_index: value,
                    }))
                  }
                />
              </Field>
              <div className="flex items-end">
                <SubmitButton disabled={recommendState.loading || !descriptor}>
                  {recommendState.loading ? "Ranking..." : "Rank conditions"}
                </SubmitButton>
              </div>
            </form>
            <div className="mt-3">
              <InlineState state={recommendState} />
            </div>
            <div className="mt-4">
              <RecommendationTable recommendations={recommendations} />
            </div>
          </Panel>
        </div>
      </div>
    </main>
  );
}
