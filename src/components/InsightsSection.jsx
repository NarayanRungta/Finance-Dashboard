export default function InsightsSection({ insights }) {
  const cards = [
    { title: "Highest Spending Category", text: insights.highestSpending },
    { title: "Monthly Comparison", text: insights.monthlyComparison },
    { title: "Expense-to-Income Ratio", text: insights.ratio }
  ];

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {cards.map((card) => (
        <article
          key={card.title}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
        >
          <h3 className="font-display text-base font-semibold">{card.title}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{card.text}</p>
        </article>
      ))}
    </div>
  );
}
