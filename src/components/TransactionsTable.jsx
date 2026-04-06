function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export default function TransactionsTable({ rows, isAdmin, onEdit, onDelete, formatCurrency }) {
  if (!rows.length) {
    return <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">No transactions match your filters.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="min-w-[780px] w-full border-collapse">
        <thead>
          <tr className="bg-slate-100/70 dark:bg-slate-900/70">
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Date</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Category</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Type</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Amount</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Note</th>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((tx) => (
            <tr key={tx.id} className="border-t border-slate-200 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900/60">
              <td className="px-3 py-2">{formatDate(tx.date)}</td>
              <td className="px-3 py-2">{tx.category}</td>
              <td className="px-3 py-2">
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-bold ${
                    tx.type === "income"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                  }`}
                >
                  {tx.type}
                </span>
              </td>
              <td className="px-3 py-2">{formatCurrency(tx.amount)}</td>
              <td className="px-3 py-2">{tx.note || "-"}</td>
              <td className="px-3 py-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => onEdit(tx)}
                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-55 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => onDelete(tx.id)}
                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-55 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
