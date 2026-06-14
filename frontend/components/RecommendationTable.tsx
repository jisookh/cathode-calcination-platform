import type { RecommendationItem } from "@/types/api";

type RecommendationTableProps = {
  recommendations?: RecommendationItem[];
};

export function RecommendationTable({
  recommendations,
}: RecommendationTableProps) {
  if (!recommendations?.length) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
        Submit target morphology values to rank candidate conditions.
      </div>
    );
  }

  return (
    <div className="overflow-auto rounded-md border border-slate-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-normal text-slate-500">
          <tr>
            <th className="px-3 py-2 font-semibold">Rank</th>
            <th className="px-3 py-2 font-semibold">Temp C</th>
            <th className="px-3 py-2 font-semibold">Hold h</th>
            <th className="px-3 py-2 font-semibold">O2 atm</th>
            <th className="px-3 py-2 font-semibold">Score</th>
            <th className="px-3 py-2 font-semibold">D50 um</th>
            <th className="px-3 py-2 font-semibold">Porosity</th>
            <th className="px-3 py-2 font-semibold">Neck growth</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {recommendations.map((item) => (
            <tr key={item.rank}>
              <td className="px-3 py-2 font-semibold text-slate-950">
                {item.rank}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.condition.temperature_c}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.condition.hold_time_h}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.condition.oxygen_partial_pressure_atm}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.score.toFixed(4)}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.prediction.predicted_d50_um.toFixed(3)}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.prediction.predicted_porosity.toFixed(3)}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {item.prediction.neck_growth_index.toFixed(3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
