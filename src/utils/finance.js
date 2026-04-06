export function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
}

export function parseDate(dateText) {
  return new Date(`${dateText}T00:00:00`);
}

export function buildCsv(list) {
  const headers = ["id", "date", "type", "category", "amount", "note"];
  const rows = list.map((item) =>
    headers
      .map((header) => {
        const value = item[header] == null ? "" : String(item[header]);
        return `"${value.replace(/"/g, '""')}"`;
      })
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

export function downloadFile(filename, content, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getFilteredTransactions(transactions, filters) {
  const { search, type, category, sortBy } = filters;
  const normalizedSearch = search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      !normalizedSearch ||
      tx.category.toLowerCase().includes(normalizedSearch) ||
      (tx.note || "").toLowerCase().includes(normalizedSearch);
    const matchesType = type === "all" || tx.type === type;
    const matchesCategory = category === "all" || tx.category === category;
    return matchesSearch && matchesType && matchesCategory;
  });

  return filtered.sort((a, b) => {
    if (sortBy === "dateAsc") {
      return parseDate(a.date) - parseDate(b.date);
    }
    if (sortBy === "amountDesc") {
      return b.amount - a.amount;
    }
    if (sortBy === "amountAsc") {
      return a.amount - b.amount;
    }
    return parseDate(b.date) - parseDate(a.date);
  });
}

export function getSummary(transactions) {
  const income = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const expenses = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);
  return {
    income,
    expenses,
    totalBalance: income - expenses
  };
}

export function getMonthlyAggregates(transactions) {
  const months = {};

  transactions.forEach((tx) => {
    const monthKey = tx.date.slice(0, 7);
    if (!months[monthKey]) {
      months[monthKey] = { income: 0, expense: 0 };
    }
    if (tx.type === "income") {
      months[monthKey].income += tx.amount;
    } else {
      months[monthKey].expense += tx.amount;
    }
  });

  return Object.keys(months)
    .sort()
    .map((monthKey) => ({
      key: monthKey,
      label: new Date(`${monthKey}-01T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit"
      }),
      income: months[monthKey].income,
      expense: months[monthKey].expense,
      net: months[monthKey].income - months[monthKey].expense
    }));
}

export function getSpendingByCategory(transactions) {
  const totals = {};

  transactions
    .filter((tx) => tx.type === "expense")
    .forEach((tx) => {
      totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
    });

  return Object.keys(totals)
    .map((category) => ({ category, amount: totals[category] }))
    .sort((a, b) => b.amount - a.amount);
}

export function getInsights(transactions) {
  if (!transactions.length) {
    return {
      highestSpending: "No expenses recorded.",
      monthlyComparison: "Not enough months to compare.",
      ratio: "0.0% of income is currently spent."
    };
  }

  const monthly = getMonthlyAggregates(transactions);
  const spending = getSpendingByCategory(transactions);
  const topExpense = spending[0];
  const { income, expenses } = getSummary(transactions);

  let monthlyComparison = "Not enough months to compare.";
  if (monthly.length >= 2) {
    const diff = monthly[monthly.length - 1].net - monthly[monthly.length - 2].net;
    monthlyComparison = `Net flow changed by ${formatCurrency(diff)} versus last month.`;
  }

  const ratioValue = income > 0 ? ((expenses / income) * 100).toFixed(1) : "0.0";

  return {
    highestSpending: topExpense
      ? `${topExpense.category} at ${formatCurrency(topExpense.amount)}.`
      : "No expenses recorded.",
    monthlyComparison,
    ratio: `${ratioValue}% of income is currently spent.`
  };
}

export function validateTransaction(payload) {
  if (!payload.date) {
    return "Date is required.";
  }
  if (!payload.category.trim()) {
    return "Category is required.";
  }
  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    return "Amount must be greater than 0.";
  }
  if (payload.type !== "income" && payload.type !== "expense") {
    return "Invalid transaction type.";
  }
  return "";
}
