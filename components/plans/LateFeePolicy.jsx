"use client";

import { useState } from "react";
import {
  CalendarClock,
  Info,
  Save,
  AlertCircle,
  CheckCircle2,
  IndianRupee,
  CalendarDays,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const FEE_TYPES = [
  {
    value: "fixed",
    label: "Fixed amount",
    description: "One-time charge after the grace period.",
    Icon: IndianRupee,
  },
  {
    value: "daily",
    label: "Per day",
    description: "Charge for every day after the grace period.",
    Icon: CalendarDays,
  },
];

const inputClass =
  "w-full rounded-xl border border-[#E6ECE7] bg-[#FAFBFA] px-4 py-3 text-sm outline-none transition focus:border-[#8BC34A] focus:ring-2 focus:ring-[#8BC34A]/15 disabled:opacity-60";

export default function LateFeePolicy({ gym, onUpdate }) {
  const [lateFee, setLateFee] = useState(
    String(gym?.late_fee ?? 0)
  );

  const [graceDays, setGraceDays] = useState(
    String(gym?.grace_days ?? 0)
  );

  const [feeType, setFeeType] = useState(
    gym?.late_fee_type || "fixed"
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isDaily = feeType === "daily";
  const fee = Number(lateFee);
  const days = Number(graceDays);

  const isValid =
    lateFee.trim() !== "" &&
    graceDays.trim() !== "" &&
    Number.isFinite(fee) &&
    fee >= 0 &&
    fee <= 99999999.99 &&
    Number.isInteger(days) &&
    days >= 0 &&
    days <= 2147483647 &&
    ["fixed", "daily"].includes(feeType);

  const hasChanges =
    fee !== Number(gym?.late_fee ?? 0) ||
    days !== Number(gym?.grace_days ?? 0) ||
    feeType !== (gym?.late_fee_type || "fixed");

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  function calculateLateFee(overdueDays) {
    const chargeableDays = Math.max(
      0,
      overdueDays - days
    );

    if (chargeableDays === 0 || fee === 0) {
      return 0;
    }

    return isDaily ? chargeableDays * fee : fee;
  }

  function handleChange(setter, value) {
    setter(value);
    setError("");
    setSuccess("");
  }

  async function handleSave(e) {
    e.preventDefault();

    if (saving || !gym?.id || !hasChanges) return;

    setError("");
    setSuccess("");

    if (!isValid) {
      setError("Please enter valid late fee settings.");
      return;
    }

    setSaving(true);

    try {
      const { data, error: updateError } = await supabase
        .from("gyms")
        .update({
          late_fee: fee,
          grace_days: days,
          late_fee_type: feeType,
        })
        .eq("id", gym.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setLateFee(String(data.late_fee));
      setGraceDays(String(data.grace_days));
      setFeeType(data.late_fee_type);

      onUpdate?.(data);

      setSuccess("Late fee policy updated successfully.");
    } catch (err) {
      setError(
        err.message || "Unable to update late fee policy."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-10">
      {/* Section Header */}
      <div className="mb-5">
        <h2 className="text-xl font-bold tracking-tight">
          Late Fee Policy
        </h2>

        <p className="mt-1 text-sm text-[#829087]">
          Manage late payment charges across all membership plans.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white"
      >
        {/* Card Header */}
        <div className="flex items-center gap-3 border-b border-[#E6ECE7] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF2E4] text-[#5B853A]">
            <CalendarClock size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-[#17211A]">
              Late payment settings
            </h3>

            <p className="mt-1 text-xs text-[#829087]">
              Applicable to all membership plans.
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              fee > 0
                ? "bg-[#EAF2E4] text-[#5B853A]"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {fee > 0 ? "Enabled" : "Disabled"}
          </span>
        </div>

        {/* Form Body */}
        <div className="space-y-6 p-5 sm:p-6">
          {/* Late Fee Type */}
          <fieldset disabled={saving}>
            <legend className="mb-3 text-sm font-semibold text-[#435047]">
              Late fee type
            </legend>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FEE_TYPES.map(
                ({ value, label, description, Icon }) => {
                  const selected = feeType === value;

                  return (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        selected
                          ? "border-[#8BC34A] bg-[#F3F8ED]"
                          : "border-[#E6ECE7] bg-white hover:bg-[#FAFBFA]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="late_fee_type"
                        value={value}
                        checked={selected}
                        onChange={() =>
                          handleChange(setFeeType, value)
                        }
                        className="sr-only"
                      />

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          selected
                            ? "bg-[#E5F0D9] text-[#52772D]"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#17211A]">
                          {label}
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-[#829087]">
                          {description}
                        </p>
                      </div>

                      <div
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-[#719A43]"
                            : "border-gray-300"
                        }`}
                      >
                        {selected && (
                          <div className="h-2 w-2 rounded-full bg-[#719A43]" />
                        )}
                      </div>
                    </label>
                  );
                }
              )}
            </div>
          </fieldset>

          {/* Fee and Grace Period */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="late-fee"
                className="text-sm font-semibold text-[#435047]"
              >
                {isDaily
                  ? "Late fee per day (₹)"
                  : "Late fee amount (₹)"}
              </label>

              <input
                id="late-fee"
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                value={lateFee}
                onChange={(e) =>
                  handleChange(setLateFee, e.target.value)
                }
                className={inputClass}
                disabled={saving}
                required
              />

              <p className="text-xs text-[#829087]">
                Set to ₹0 to disable late payment charges.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="grace-days"
                className="text-sm font-semibold text-[#435047]"
              >
                Grace period (days)
              </label>

              <input
                id="grace-days"
                type="number"
                min="0"
                max="2147483647"
                step="1"
                value={graceDays}
                onChange={(e) =>
                  handleChange(setGraceDays, e.target.value)
                }
                className={inputClass}
                disabled={saving}
                required
              />

              <p className="text-xs text-[#829087]">
                Number of overdue days allowed without a late fee.
              </p>
            </div>
          </div>

          {/* Policy Information */}
          {isValid && (
            <div className="flex items-start gap-3 rounded-xl border border-[#E4EED9] bg-[#F3F8ED] p-4">
              <Info
                size={18}
                className="mt-0.5 shrink-0 text-[#668D43]"
              />

              <div>
                <p className="text-sm font-semibold text-[#52772D]">
                  How it works
                </p>

                <p className="mt-1 text-xs leading-relaxed text-[#647067]">
                  {fee === 0
                    ? "Late fee charges are disabled. Members will not be charged for delayed payments."
                    : isDaily
                      ? `Members will be charged ${formatCurrency(fee)} for every overdue day after the ${days}-day grace period.`
                      : `Members will be charged a one-time late fee of ${formatCurrency(fee)} after the ${days}-day grace period.`}
                </p>
              </div>
            </div>
          )}

          {/* Dynamic Calculation Preview */}
          {isValid && fee > 0 && (
            <div className="overflow-hidden rounded-xl border border-[#E6ECE7]">
              <div className="border-b border-[#E6ECE7] bg-[#FAFBFA] px-4 py-3">
                <p className="text-sm font-semibold text-[#435047]">
                  Late fee preview
                </p>

                <p className="mt-1 text-xs text-[#829087]">
                  Example charges based on payment delay.
                </p>
              </div>

              <div className="divide-y divide-[#E6ECE7]">
                {[days, days + 1, days + 3, days + 7].map(
                  (overdueDays) => {
                    const amount = calculateLateFee(overdueDays);

                    return (
                      <div
                        key={overdueDays}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                      >
                        <span className="text-[#647067]">
                          {overdueDays === 0
                            ? "On due date"
                            : `${overdueDays} ${
                                overdueDays === 1 ? "day" : "days"
                              } overdue`}
                        </span>

                        <span
                          className={`font-semibold ${
                            amount > 0
                              ? "text-amber-700"
                              : "text-[#5B853A]"
                          }`}
                        >
                          {formatCurrency(amount)}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={17} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 size={17} className="shrink-0" />
              {success}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E6ECE7] bg-[#FAFBFA] p-4 sm:flex-row sm:px-6">
          <p className="text-xs text-[#829087]">
            {hasChanges
              ? "You have unsaved changes."
              : "All changes are saved."}
          </p>

          <button
            type="submit"
            disabled={
              saving || !hasChanges || !isValid || !gym?.id
            }
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#17211A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#304B32] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Save size={16} />

            {saving ? "Saving..." : "Save policy"}
          </button>
        </div>
      </form>
    </section>
  );
}