"use client";

import { useEffect, useRef, useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ConfirmationModal from "../shared/ConfirmationModal";
import { useSubscriptionAccess } from "@/lib/subscriptionAccess";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const CATEGORIES = [
  "Rent",
  "Salaries",
  "Electricity",
  "Equipment",
  "Maintenance",
  "Marketing",
  "Supplies",
  "Other",
];
const MODES = ["Cash", "UPI", "Card", "Bank Transfer"];

const COLUMNS = "id, gym_id, amount, paid_on, category, paid_to, mode, note";
const VISIBLE_COUNT = 8;
const amountPattern = "(?:[0-9]+(?:\\.[0-9]{0,2})?|\\.[0-9]{1,2})";

const fmt = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

function sanitizeAmount(value) {
  const [whole, ...fraction] = value.replace(/[^\d.]/g, "").split(".");
  return fraction.length
    ? `${whole || "0"}.${fraction.join("").slice(0, 2)}`
    : whole;
}

function sanitizeExpenseText(value) {
  return value.replace(/[^\p{L}\p{M}\p{N} .,;:!?()'"&/+%#@₹-]/gu, "");
}

const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

const emptyForm = (today) => ({
  amount: "",
  paid_on: today,
  category: "Rent",
  paid_to: "",
  mode: "Cash",
  note: "",
});

export default function ExpenseManager({
  gymId,
  expenses,
  today,
  periodLabel,
  onAdded,
  onUpdated,
  onDeleted,
}) {
  const { readOnly } = useSubscriptionAccess();
  const [form, setForm] = useState(() => emptyForm(today));
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const formRef = useRef(null);

  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!readOnly) return;

    setEditingId(null);
    setExpenseToDelete(null);
  }, [readOnly]);

  const set = (key) => (e) => {
    const value =
      key === "amount"
        ? sanitizeAmount(e.target.value)
        : key === "paid_to" || key === "note"
          ? sanitizeExpenseText(e.target.value)
          : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  // Keep legacy values selectable when editing an old expense.
  const categoryOptions = CATEGORIES.includes(form.category)
    ? CATEGORIES
    : [form.category, ...CATEGORIES];
  const modeOptions = MODES.includes(form.mode) ? MODES : [form.mode, ...MODES];

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm(today));
    setError("");
  }

  function startEdit(expense) {
    if (readOnly) return;

    setEditingId(expense.id);
    setError("");
    setForm({
      amount: String(expense.amount ?? ""),
      paid_on: expense.paid_on || today,
      category: expense.category || "Other",
      paid_to: expense.paid_to || "",
      mode: expense.mode || "Cash",
      note: expense.note || "",
    });

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving || readOnly) return;

    setError("");

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    if (!form.paid_on) {
      setError("Choose a date.");
      return;
    }

    if (!gymId) {
      setError("Gym information is unavailable.");
      return;
    }

    const payload = {
      amount,
      paid_on: form.paid_on,
      category: form.category,
      paid_to: form.paid_to.trim() || null,
      mode: form.mode,
      note: form.note.trim() || null,
    };

    setSaving(true);

    try {
      if (editingId) {
        const { data, error: updateError } = await supabase
          .from("expenses")
          .update(payload)
          .eq("id", editingId)
          .eq("gym_id", gymId)
          .select(COLUMNS)
          .single();

        if (updateError) throw new Error(updateError.message);

        onUpdated?.(data);
        resetForm();
      } else {
        const { data, error: insertError } = await supabase
          .from("expenses")
          .insert({ gym_id: gymId, ...payload })
          .select(COLUMNS)
          .single();

        if (insertError) throw new Error(insertError.message);

        onAdded?.(data);
        setForm((f) => ({ ...f, amount: "", paid_to: "", note: "" }));
      }
    } catch (err) {
      setError(err.message || "Unable to save expense.");
    } finally {
      setSaving(false);
    }
  }

  function openDeleteConfirmation(expense) {
    if (readOnly) return;

    setDeleteError("");
    setExpenseToDelete(expense);
  }

  function closeDeleteConfirmation() {
    if (deleting) return;

    setExpenseToDelete(null);
    setDeleteError("");
  }

  async function handleDelete() {
    if (
      readOnly ||
      !gymId ||
      !expenseToDelete?.id ||
      deleting ||
      saving
    ) {
      return;
    }

    const id = expenseToDelete.id;

    setDeleting(true);
    setDeleteError("");

    try {
      const { error: delError } = await supabase
        .from("expenses")
        .delete()
        .eq("id", id)
        .eq("gym_id", gymId)
        .select("id")
        .single();

      if (delError) throw delError;

      if (editingId === id) resetForm();

      onDeleted?.(id);

      setExpenseToDelete(null);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete expense.");
    } finally {
      setDeleting(false);
    }
  }

  const input =
    "w-full min-w-0 border border-gray-200 text-gray-700 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#52772D]";

  const sorted = [...expenses].sort((a, b) => {
    const byDate = (b.paid_on || "").localeCompare(a.paid_on || "");
    return byDate !== 0 ? byDate : String(b.id).localeCompare(String(a.id));
  });

  const visible = showAll ? sorted : sorted.slice(0, VISIBLE_COUNT);

  return (
    <section className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        {!readOnly && (
          <div ref={formRef}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#17211A]">
                {editingId ? "Edit Expense" : "Add Expense"}
              </h3>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-gray-500 hover:text-red-600"
                >
                  <X size={14} />
                  Cancel edit
                </button>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <input
                type="text"
                inputMode="decimal"
                placeholder="Amount (₹)"
                aria-label="Amount"
                value={form.amount}
                onChange={set("amount")}
                pattern={amountPattern}
                title="Enter a non-negative amount with up to 2 decimal places."
                className={input}
              />
             <DatePicker
  selected={
    form.paid_on
      ? new Date(`${form.paid_on}T00:00:00`)
      : null
  }
  onChange={(date) => {
    let value = "";

    if (date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");

      value = `${year}-${month}-${day}`;
    }

    set("paid_on")({ target: { value } });
  }}
  dateFormat="dd/MM/yyyy"
  placeholderText="DD/MM/YYYY"
  maxDate={new Date(`${today}T00:00:00`)}
  ariaLabel="Date"
  className={`${input} max-w-full`}
  wrapperClassName="w-full"
  showMonthDropdown
  showYearDropdown
  dropdownMode="select"
/>

              <select
                aria-label="Category"
                value={form.category}
                onChange={set("category")}
                className={input}
              >
                {categoryOptions.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                aria-label="Paid via"
                value={form.mode}
                onChange={set("mode")}
                className={input}
              >
                {modeOptions.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>

              <input
                placeholder="Paid to (landlord, vendor, trainer...)"
                aria-label="Paid to"
                value={form.paid_to}
                onChange={set("paid_to")}
                className={`${input} sm:col-span-2`}
              />
              <input
                placeholder="Note (optional)"
                aria-label="Note"
                value={form.note}
                onChange={set("note")}
                className={`${input} sm:col-span-2`}
              />

              {error && (
                <p className="text-sm text-red-600 sm:col-span-2">{error}</p>
              )}

              <button
                type="submit"
                disabled={saving || !gymId}
                className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#17211A] text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 sm:col-span-2"
              >
                {editingId ? <Save size={15} /> : <Plus size={15} />}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save changes"
                    : "Add expense"}
              </button>
            </form>
          </div>
        )}

        {/* Recent list */}
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Expenses · {periodLabel}
            </p>
            <p className="text-xs text-gray-400">{sorted.length} total</p>
          </div>

          {sorted.length === 0 ? (
            <p className="text-sm text-gray-400 mt-4">
              No expenses in this period.
            </p>
          ) : (
            <>
              <ul className="mt-3 divide-y divide-gray-100">
                {visible.map((e) => (
                  <li
                    key={e.id}
                    className={`flex items-center gap-3 rounded-lg px-2 py-3 transition-colors ${
                      editingId === e.id ? "bg-[#F0F5EC]" : ""
                    }`}
                  >
                    {/* Expense details */}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#17211A]">
                        {e.category}
                      </p>

                      {e.paid_to && (
                        <p className="mt-0.5 truncate text-xs text-gray-600">
                          {e.paid_to}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(e.paid_on)} · {e.mode}
                      </p>

                      {e.note && (
                        <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                          {e.note}
                        </p>
                      )}

                      <p className="mt-1.5 text-sm font-bold text-red-600">
                        -{fmt(e.amount)}
                      </p>
                    </div>

                    {/* Edit action */}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => startEdit(e)}
                        disabled={saving}
                        aria-label="Edit expense"
                        className="flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-[#DCE8D4] bg-[#F0F5EC] text-[#52772D] transition active:scale-95 disabled:opacity-50"
                      >
                        <Pencil size={19} />
                      </button>
                    )}

                    {/* Delete action */}
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => openDeleteConfirmation(e)}
                        disabled={saving || deleting}
                        aria-label="Delete expense"
                        className="flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 transition active:scale-95 disabled:opacity-50"
                      >
                        <Trash2 size={19} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {sorted.length > VISIBLE_COUNT && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="mt-3 cursor-pointer text-xs font-semibold text-[#52772D] hover:underline"
                >
                  {showAll ? "Show fewer" : `Show all ${sorted.length}`}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmationModal
        open={Boolean(expenseToDelete) && !readOnly}
        variant="danger"
        title="Delete expense?"
        description="Are you sure you want to delete this expense? This action cannot be undone."
        confirmText="Delete expense"
        cancelText="Cancel"
        loading={deleting}
        onClose={closeDeleteConfirmation}
        onConfirm={handleDelete}
      >
        {expenseToDelete && (
          <div className="space-y-3 rounded-xl border border-gray-200 bg-[#FAFBFA] p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-gray-500">Category</span>

              <span className="text-right text-sm font-semibold text-[#17211A]">
                {expenseToDelete.category}
              </span>
            </div>

            {expenseToDelete.paid_to && (
              <div className="flex items-center justify-between gap-3">
                <span className="shrink-0 text-sm text-gray-500">Paid to</span>

                <span className="min-w-0 break-words text-right text-sm font-medium text-[#17211A]">
                  {expenseToDelete.paid_to}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-gray-500">Payment date</span>

              <span className="text-sm font-medium text-[#17211A]">
                {formatDate(expenseToDelete.paid_on)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-gray-500">Payment mode</span>

              <span className="text-sm font-medium text-[#17211A]">
                {expenseToDelete.mode}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="text-sm font-semibold text-gray-700">
                Expense amount
              </span>

              <span className="text-lg font-bold text-red-600">
                {fmt(expenseToDelete.amount)}
              </span>
            </div>
          </div>
        )}

        {deleteError && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {deleteError}
          </div>
        )}
      </ConfirmationModal>
    </section>
  );
}
