export default function TrendChart({ data, formatCurrency }) {
  if (!data.length) {
    return (
      <div className="grid h-72 place-items-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        No data for trend chart.
      </div>
    );
  }

  const maxNet = Math.max(...data.map((item) => Math.abs(item.net)), 1);

  return (
    <div className="h-72 overflow-x-auto rounded-xl border border-slate-200 px-3 pt-4 dark:border-slate-700">
      <div className="flex h-full min-w-max items-end gap-3 pb-3">
        {data.map((item) => {
          const height = Math.round((Math.abs(item.net) / maxNet) * 70) + 20;
          const barClass =
            item.net >= 0
              ? "bg-emerald-500 dark:bg-emerald-400"
              : "bg-rose-500 dark:bg-rose-400";

          return (
            <div key={item.key} className="flex min-w-[70px] flex-col items-center gap-2">
              <div
                title={`${item.label} - Net: ${formatCurrency(item.net)}`}
                className={`w-9 rounded-lg ${barClass}`}
                style={{ height: `${height}%` }}
              />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
