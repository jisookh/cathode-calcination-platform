import type { ProcessMapCell } from "@/types/api";

type ProcessMapTableProps = {
  cells?: ProcessMapCell[];
};

function uniqueSorted(values: number[]) {
  return Array.from(new Set(values)).sort((a, b) => a - b);
}

function findCell(cells: ProcessMapCell[], temperature: number, holdTime: number) {
  return cells.find(
    (cell) =>
      cell.condition.temperature_c === temperature &&
      cell.condition.hold_time_h === holdTime,
  );
}

export function ProcessMapTable({ cells }: ProcessMapTableProps) {
  if (!cells?.length) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
        Submit a temperature and hold-time grid to generate the process map.
      </div>
    );
  }

  const temperatures = uniqueSorted(
    cells.map((cell) => cell.condition.temperature_c),
  );
  const holdTimes = uniqueSorted(cells.map((cell) => cell.condition.hold_time_h));

  return (
    <div className="overflow-auto rounded-md border border-slate-200 bg-white">
      <table className="min-w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="sticky left-0 bg-slate-50 px-3 py-2 font-semibold">
              Hold h / Temp C
            </th>
            {temperatures.map((temperature) => (
              <th key={temperature} className="px-3 py-2 font-semibold">
                {temperature}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {holdTimes.map((holdTime) => (
            <tr key={holdTime}>
              <th className="sticky left-0 bg-white px-3 py-2 font-semibold text-slate-700">
                {holdTime}
              </th>
              {temperatures.map((temperature) => {
                const cell = findCell(cells, temperature, holdTime);
                return (
                  <td key={`${holdTime}-${temperature}`} className="px-3 py-2">
                    {cell ? (
                      <div className="min-w-36 rounded border border-slate-200 bg-slate-50 p-2 tabular-nums">
                        <div className="font-semibold text-slate-950">
                          D50 {cell.prediction.predicted_d50_um.toFixed(3)}
                        </div>
                        <div className="text-slate-600">
                          Por {cell.prediction.predicted_porosity.toFixed(3)}
                        </div>
                        <div className="text-slate-600">
                          Neck {cell.prediction.neck_growth_index.toFixed(3)}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
