import type { SemDescriptor } from "@/types/api";

type DescriptorTableProps = {
  descriptor?: SemDescriptor | null;
};

const descriptorRows: Array<{
  key: keyof SemDescriptor;
  label: string;
  unit?: string;
}> = [
  { key: "lot_id", label: "Lot ID" },
  { key: "material_family", label: "Material family" },
  { key: "d10_um", label: "D10", unit: "um" },
  { key: "d50_um", label: "D50", unit: "um" },
  { key: "d90_um", label: "D90", unit: "um" },
  {
    key: "grain_size_distribution_width",
    label: "Grain distribution width",
  },
  { key: "porosity", label: "Porosity", unit: "fraction" },
  { key: "pore_size_proxy_um", label: "Pore size proxy", unit: "um" },
  { key: "neck_density", label: "Neck density" },
  { key: "aspect_ratio", label: "Aspect ratio" },
  { key: "roundness", label: "Roundness" },
  { key: "agglomeration_index", label: "Agglomeration index" },
  { key: "surface_roughness_proxy", label: "Surface roughness proxy" },
  { key: "surface_area_proxy", label: "Surface area proxy" },
  { key: "confidence", label: "Confidence", unit: "fraction" },
];

function formatDescriptorValue(value: SemDescriptor[keyof SemDescriptor]) {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value.toString() : value.toFixed(3);
  }

  return value;
}

export function DescriptorTable({ descriptor }: DescriptorTableProps) {
  if (!descriptor) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
        Run SEM analysis to populate the morphology descriptor table.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-500">
          <tr>
            <th className="px-3 py-2 font-semibold">Descriptor</th>
            <th className="px-3 py-2 font-semibold">Value</th>
            <th className="px-3 py-2 font-semibold">Unit</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {descriptorRows.map((row) => (
            <tr key={row.key}>
              <td className="px-3 py-2 font-medium text-slate-700">
                {row.label}
              </td>
              <td className="px-3 py-2 tabular-nums text-slate-950">
                {formatDescriptorValue(descriptor[row.key])}
              </td>
              <td className="px-3 py-2 text-slate-500">{row.unit ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
