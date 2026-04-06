import { useEffect, useMemo, useState } from "react";
import { defaultTransactions } from "./data/defaultTransactions";
import {
  buildCsv,
  downloadFile,
  formatCurrency,
  getFilteredTransactions,
  getInsights,
  getMonthlyAggregates,
  getSpendingByCategory,
  getSummary
} from "./utils/finance";
import SummaryCards from "./components/SummaryCards";
import TrendChart from "./components/TrendChart";
import CategoryChart from "./components/CategoryChart";
import TransactionsTable from "./components/TransactionsTable";
import InsightsSection from "./components/InsightsSection";
import TransactionModal from "./components/TransactionModal";

const STORAGE_KEY = "finance_dashboard_react_tailwind_v1";

const categoryPalette = [
  "#0d8a77",
  "#f39a2d",
  "#4f86f7",
  "#d04a37",
  "#18a0b6",
  "#6d8f1f",
  "#cd5d9d",
  "#2f62a1"
];

const defaultFilters = {
  search: "",
  type: "all",
  category: "all",
  sortBy: "dateDesc"
};

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function App() {
  const [role, setRole] = useState("viewer");
  const [theme, setTheme] = useState("light");
  const [filters, setFilters] = useState(defaultFilters);
  const [transactions, setTransactions] = useState(defaultTransactions);
  const [hydrated, setHydrated] = useState(false);
  const [modalState, setModalState] = useState({
    open: false,
    mode: "create",
    transaction: null
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.role === "admin" || parsed.role === "viewer") {
          setRole(parsed.role);
        }
        if (parsed.theme === "light" || parsed.theme === "dark") {
          setTheme(parsed.theme);
        }
        if (parsed.filters && typeof parsed.filters === "object") {
          setFilters((prev) => ({ ...prev, ...parsed.filters }));
        }
        if (Array.isArray(parsed.transactions)) {
          setTransactions(parsed.transactions);
        }
      }
    } catch (_error) {
      setTransactions(defaultTransactions);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        role,
        theme,
        filters,
        transactions
      })
    );
  }, [hydrated, role, theme, filters, transactions]);

  const categories = useMemo(
    () => [...new Set(transactions.map((tx) => tx.category))].sort((a, b) => a.localeCompare(b)),
    [transactions]
  );

  useEffect(() => {
    if (filters.category !== "all" && !categories.includes(filters.category)) {
      setFilters((prev) => ({ ...prev, category: "all" }));
    }
  }, [categories, filters.category]);

  const filteredTransactions = useMemo(
    () => getFilteredTransactions(transactions, filters),
    [transactions, filters]
  );

  const summary = useMemo(() => getSummary(filteredTransactions), [filteredTransactions]);
  const monthlyData = useMemo(() => getMonthlyAggregates(filteredTransactions), [filteredTransactions]);
  const spendingByCategory = useMemo(() => getSpendingByCategory(filteredTransactions), [filteredTransactions]);
  const insights = useMemo(() => getInsights(filteredTransactions), [filteredTransactions]);

  const isAdmin = role === "admin";

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleOpenCreate() {
    if (!isAdmin) {
      return;
    }
    setModalState({ open: true, mode: "create", transaction: null });
  }

  function handleOpenEdit(transaction) {
    if (!isAdmin) {
      return;
    }
    setModalState({ open: true, mode: "edit", transaction });
  }

  function handleDelete(id) {
    if (!isAdmin) {
      return;
    }
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }

  function handleSaveTransaction(payload) {
    if (modalState.mode === "edit" && modalState.transaction) {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === modalState.transaction.id ? { ...tx, ...payload } : tx))
      );
    } else {
      setTransactions((prev) => [...prev, { id: createId(), ...payload }]);
    }

    setModalState({ open: false, mode: "create", transaction: null });
  }

  function closeModal() {
    setModalState({ open: false, mode: "create", transaction: null });
  }

  function handleExportCsv() {
    downloadFile("transactions.csv", buildCsv(filteredTransactions), "text/csv;charset=utf-8");
  }

  function handleExportJson() {
    downloadFile(
      "transactions.json",
      JSON.stringify(filteredTransactions, null, 2),
      "application/json;charset=utf-8"
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-16 top-8 h-56 w-56 rounded-full bg-emerald-300/35 blur-3xl dark:bg-emerald-500/20" />
        <div className="absolute -right-14 bottom-10 h-64 w-64 rounded-full bg-sky-300/35 blur-3xl dark:bg-sky-500/20" />
      </div>

      <div className="relative mx-auto w-[min(1180px,95vw)] py-7 sm:py-10">
        <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Personal Finance
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/70">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Role</span>
              <select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-900"
              >
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
          </div>
        </header>

        <main className="grid grid-cols-12 gap-4">
          <section className="col-span-12 animate-fade-up rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/70">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold">Overview</h2>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                {isAdmin ? "Admin Mode" : "Viewer Mode"}
              </span>
            </div>

            <SummaryCards summary={summary} formatCurrency={formatCurrency} />
          </section>

          <section
            className="col-span-12 animate-fade-up rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/70 lg:col-span-8"
            style={{ animationDelay: "70ms" }}
          >
            <div className="mb-3">
              <h2 className="font-display text-lg font-semibold">Balance Trend</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Monthly net flow (income minus expenses)
              </p>
            </div>

            <TrendChart data={monthlyData} formatCurrency={formatCurrency} />
          </section>

          <section
            className="col-span-12 animate-fade-up rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/70 lg:col-span-4"
            style={{ animationDelay: "130ms" }}
          >
            <div className="mb-3">
              <h2 className="font-display text-lg font-semibold">Spending Mix</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Expense distribution by category</p>
            </div>

            <CategoryChart
              data={spendingByCategory}
              palette={categoryPalette}
              formatCurrency={formatCurrency}
            />
          </section>

          <section
            className="col-span-12 animate-fade-up rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/70"
            style={{ animationDelay: "170ms" }}
          >
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold">Transactions</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Search, filter, sort, and manage records
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  disabled={!isAdmin}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  Add Transaction
                </button>
              </div>
            </div>

            <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Search</span>
                <input
                  type="search"
                  value={filters.search}
                  onChange={(event) => handleFilterChange("search", event.target.value)}
                  placeholder="Search by category or note"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-900"
                />
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Type</span>
                <select
                  value={filters.type}
                  onChange={(event) => handleFilterChange("type", event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-900"
                >
                  <option value="all">All</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Category</span>
                <select
                  value={filters.category}
                  onChange={(event) => handleFilterChange("category", event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-900"
                >
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Sort</span>
                <select
                  value={filters.sortBy}
                  onChange={(event) => handleFilterChange("sortBy", event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-900"
                >
                  <option value="dateDesc">Date (newest)</option>
                  <option value="dateAsc">Date (oldest)</option>
                  <option value="amountDesc">Amount (high to low)</option>
                  <option value="amountAsc">Amount (low to high)</option>
                </select>
              </label>
            </div>

            <TransactionsTable
              rows={filteredTransactions}
              isAdmin={isAdmin}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              formatCurrency={formatCurrency}
            />
          </section>

          <section
            className="col-span-12 animate-fade-up rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-800/70"
            style={{ animationDelay: "220ms" }}
          >
            <div className="mb-3">
              <h2 className="font-display text-lg font-semibold">Insights</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Quick observations from your current dataset
              </p>
            </div>
            <InsightsSection insights={insights} />
          </section>
        </main>
      </div>

      <TransactionModal
        open={modalState.open}
        mode={modalState.mode}
        initialTransaction={modalState.transaction}
        onClose={closeModal}
        onSave={handleSaveTransaction}
      />
    </div>
  );
}
