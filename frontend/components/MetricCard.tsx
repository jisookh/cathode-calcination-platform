type MetricCardProps = {
  label: string;
  value: string | number;
  unit?: string;
  tone?: "default" | "accent" | "muted";
};

const toneClass = {
  default: "border-slate-200 bg-white",
  accent: "border-cyan-200 bg-cyan-50",
  muted: "border-slate-200 bg-slate-50",
};

export function MetricCard({
  label,
  value,
  unit,
  tone = "default",
}: MetricCardProps) {
  return (
    <div className={`rounded-md border p-3 ${toneClass[tone]}`}>
      <div className="text-xs font-medium uppercase tracking-normal text-slate-500">
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-xl font-semibold text-slate-950">{value}</span>
        {unit ? <span className="text-xs text-slate-500">{unit}</span> : null}
      </div>
    </div>
  );
}
