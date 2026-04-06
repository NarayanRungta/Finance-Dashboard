export default function CategoryChart({ data, palette, formatCurrency }) {
  if (!data.length) {
    return (
      <div className="grid h-56 place-items-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        No expense data.
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.amount, 0);
  let cursor = 0;
  const segments = data
    .map((item, idx) => {
      const pct = (item.amount / total) * 100;
      const start = cursor;
      cursor += pct;
      return `${palette[idx % palette.length]} ${start}% ${cursor}%`;
    })
    .join(", ");

  return (
    <div>
      <div className="mx-auto grid h-52 w-52 place-items-center rounded-full" style={{ background: `conic-gradient(${segments})` }}>
        <div className="grid h-36 w-36 place-items-center rounded-full border border-slate-200 bg-white text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          <div>
            <p>Expenses</p>
            <p className="font-bold text-slate-900 dark:text-slate-50">{formatCurrency(total)}</p>
          </div>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {data.map((item, idx) => {
          const pct = ((item.amount / total) * 100).toFixed(1);
          return (
            <li key={item.category} className="flex items-center justify-between gap-2 text-sm">
              <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: palette[idx % palette.length] }}
                />
                {item.category}
              </span>
              <span className="font-semibold text-slate-500 dark:text-slate-400">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
