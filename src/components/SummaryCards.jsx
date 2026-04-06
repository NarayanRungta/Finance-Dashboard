export default function SummaryCards({ summary, formatCurrency }) {
  const cards = [
    {
      label: "Total Balance",
      value: formatCurrency(summary.totalBalance),
      valueClass:
        summary.totalBalance >= 0
          ? "text-slate-900 dark:text-slate-50"
          : "text-rose-600 dark:text-rose-400"
    },
    {
      label: "Income",
      value: formatCurrency(summary.income),
      valueClass: "text-emerald-700 dark:text-emerald-300"
    },
    {
      label: "Expenses",
      value: formatCurrency(summary.expenses),
      valueClass: "text-rose-700 dark:text-rose-300"
    }
  ];

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {cards.map((card) => (
        <article
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
        >
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
          <h3 className={`mt-1 font-display text-2xl font-bold tracking-tight ${card.valueClass}`}>
            {card.value}
          </h3>
        </article>
      ))}
    </div>
  );
}
