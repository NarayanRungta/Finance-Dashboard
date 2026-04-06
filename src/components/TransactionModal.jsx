import { useEffect, useMemo, useState } from "react";
import { validateTransaction } from "../utils/finance";

const emptyForm = {
  date: "",
  type: "income",
  category: "",
  amount: "",
  note: ""
};

export default function TransactionModal({ open, mode, initialTransaction, onClose, onSave }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const title = useMemo(() => (mode === "edit" ? "Edit Transaction" : "Add Transaction"), [mode]);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === "edit" && initialTransaction) {
      setForm({
        date: initialTransaction.date,
        type: initialTransaction.type,
        category: initialTransaction.category,
        amount: String(initialTransaction.amount),
        note: initialTransaction.note || ""
      });
    } else {
      setForm({ ...emptyForm, date: new Date().toISOString().slice(0, 10) });
    }

    setError("");
  }, [open, mode, initialTransaction]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape" && open) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      date: form.date,
      type: form.type,
      category: form.category.trim(),
      amount: Number(form.amount),
      note: form.note.trim()
    };

    const validationError = validateTransaction(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSave(payload);
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 px-3" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h3 className="font-display text-xl font-semibold">{title}</h3>

        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Date</span>
              <input
                type="date"
                value={form.date}
                onChange={(event) => updateField("date", event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
                required
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Type</span>
              <select
                value={form.type}
                onChange={(event) => updateField("type", event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
                required
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Category</span>
              <input
                type="text"
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                placeholder="e.g. Groceries"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
                required
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Amount</span>
              <input
                type="number"
                value={form.amount}
                onChange={(event) => updateField("amount", event.target.value)}
                min="0.01"
                step="0.01"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
                required
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Note</span>
              <input
                type="text"
                value={form.note}
                onChange={(event) => updateField("note", event.target.value)}
                placeholder="Optional"
                maxLength={80}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-500/40 transition focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>
          </div>

          {error ? <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p> : null}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
