import {
  X,
  Dumbbell,
  Plus,
  RefreshCw,
  CalendarDays,
  Pencil,
  CalendarCog,
} from "lucide-react";
import {
  today,
  addDays,
  daysLeft,
  formatDate,
  getStatus,
} from "@/utils/memberUtils";
import ImportMembersModal from "./ImportMembersModal";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { MemberAvatar, PhotoField } from "./MemberPhoto";

const inputClass =
  "w-full min-w-0 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#8BC34A] focus:ring-2 focus:ring-[#8BC34A]/15 transition placeholder:text-gray-400 bg-[#FAFBFA] focus:bg-white";
const dateInputClass = `${inputClass} max-w-full`;
const namePattern = "[\\p{L}\\p{M} .'-]{2,80}";
const amountPattern = "(?:[0-9]+(?:\\.[0-9]{0,2})?|\\.[0-9]{1,2})";

function sanitizeName(value) {
  return value.replace(/[^\p{L}\p{M} .'-]/gu, "").slice(0, 80);
}

function sanitizeAmount(value) {
  const [whole, ...fraction] = value.replace(/[^\d.]/g, "").split(".");
  return fraction.length
    ? `${whole || "0"}.${fraction.join("").slice(0, 2)}`
    : whole;
}

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#101810]/55 p-3 backdrop-blur-sm sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Fixed Header */}
        <div className="flex shrink-0 items-start justify-between border-b border-gray-100 bg-gradient-to-r from-[#F1F7E9] to-white p-4 sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5F0D9] text-[#52772D]">
              <Dumbbell size={20} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#17211A]">{title}</h2>

              <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-xl p-2 text-gray-500 transition hover:bg-white"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form Container */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

function ModalBody({ children }) {
  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-2 min-w-0">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      {children}
    </div>
  );
}

function StatusBadge({ expiry }) {
  const status = getStatus(expiry);

  const styles = {
    Active: "bg-[#EEF6E7] text-[#56852E]",
    Expiring: "bg-orange-50 text-orange-700",
    Expired: "bg-red-50 text-red-700",
    "No Plan": "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function SectionTitle({ children }) {
  return (
    <p className="text-[11px] uppercase tracking-wider font-bold text-[#719A43] mb-4">
      {children}
    </p>
  );
}

function FormError({ children }) {
  if (!children) return null;

  return (
    <p className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-sm">
      {children}
    </p>
  );
}

function ModalButtons({
  onCancel,
  saving,
  disabled,
  submitText,
  loadingText,
  icon: Icon,
}) {
  return (
    <div className="flex shrink-0 gap-3 border-t border-gray-100 bg-[#FAFBFA] p-4 sm:px-6">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="flex-1 cursor-pointer rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={saving || disabled}
        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#17211A] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#304B32] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon size={16} className="shrink-0" />

        {saving ? loadingText : submitText}
      </button>
    </div>
  );
}

function PlanExpiry({ baseDate, duration }) {
  return (
    <div className="mt-3 p-4 bg-[#F3F8ED] border border-[#E4EED9] rounded-xl flex justify-between items-center">
      <div>
        <p className="text-xs text-gray-500">Membership expiry</p>

        <p className="text-sm font-bold text-[#17211A] mt-1">
          {formatDate(addDays(baseDate, duration))}
        </p>
      </div>

      <div className="w-10 h-10 rounded-xl bg-white text-[#719A43] flex items-center justify-center">
        <CalendarDays size={20} />
      </div>
    </div>
  );
}

function AddMemberModal({ onClose, plans, saving, error, form, handlers }) {
  const selectedPlan = plans.find((p) => String(p.id) === String(form.planId));

  return (
    <Modal
      title="Add new member"
      subtitle="Register a member and record their first payment."
      onClose={onClose}
    >
      <form
        onSubmit={handlers.addMember}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ModalBody>
          <div>
            <SectionTitle>Member information</SectionTitle>

            <div className="space-y-4">
              <PhotoField
                name={form.name}
                value={form.photo}
                onChange={form.setPhoto}
                disabled={saving}
              />
              <Field label="Full name">
                <input
                  value={form.name}
                  onChange={(e) => form.setName(sanitizeName(e.target.value))}
                  placeholder="Enter member name"
                  className={inputClass}
                  pattern={namePattern}
                  maxLength={80}
                  title="Use 2 to 80 letters, spaces, apostrophes, periods, or hyphens."
                  required
                />
              </Field>

              <Field label="Phone number">
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={(e) =>
                    form.setPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Please enter a valid 10-digit mobile number"
                  className={inputClass}
                  required
                />
              </Field>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <SectionTitle>Membership details</SectionTitle>

            <Field label="Select membership plan">
              <select
                value={form.planId}
                onChange={(e) => handlers.onPlanChange(e.target.value)}
                className={inputClass}
                required
              >
                <option value="">Choose a plan</option>

                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} · {plan.duration_days} days · ₹{plan.price}
                  </option>
                ))}
              </select>
            </Field>

            <div className="mt-4">
              <Field label="Joining date">
                <DatePicker
                  selected={
                    form.joinDate ? new Date(`${form.joinDate}T00:00:00`) : null
                  }
                  onChange={(date) => {
                    if (!date) {
                      form.setJoinDate("");
                      return;
                    }

                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");

                    form.setJoinDate(`${year}-${month}-${day}`);
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  maxDate={new Date(`${today()}T00:00:00`)}
                  className={`${dateInputClass} min-h-12`}
                  wrapperClassName="w-full"
                  disabled={saving}
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  required
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Payment date">
                <DatePicker
                  selected={
                    form.paymentDate
                      ? new Date(`${form.paymentDate}T00:00:00`)
                      : null
                  }
                  onChange={(date) => {
                    if (!date) {
                      form.setPaymentDate("");
                      return;
                    }

                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");

                    form.setPaymentDate(`${year}-${month}-${day}`);
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  maxDate={new Date(`${today()}T00:00:00`)}
                  className={`${dateInputClass} min-h-12`}
                  wrapperClassName="w-full"
                  disabled={saving}
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  required
                />
              </Field>
            </div>

            {selectedPlan && form.joinDate && (
              <PlanExpiry
                baseDate={form.joinDate}
                duration={selectedPlan.duration_days}
              />
            )}
          </div>

          <div className="border-t border-gray-100 pt-5">
            <SectionTitle>03 · First payment</SectionTitle>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Amount (₹)">
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.amount}
                  onChange={(e) =>
                    form.setAmount(sanitizeAmount(e.target.value))
                  }
                  placeholder="Amount"
                  className={inputClass}
                  pattern={amountPattern}
                  title="Enter a non-negative amount with up to 2 decimal places."
                  required
                />
              </Field>

              <Field label="Payment method">
                <select
                  value={form.mode}
                  onChange={(e) => form.setMode(e.target.value)}
                  className={inputClass}
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="other">Other</option>
                </select>
              </Field>
            </div>
          </div>

          <FormError>{error}</FormError>
        </ModalBody>

        <ModalButtons
          onCancel={onClose}
          saving={saving}
          disabled={!plans.length}
          submitText="Add member"
          loadingText="Saving..."
          icon={Plus}
        />
      </form>
    </Modal>
  );
}

function RenewMemberModal({
  member,
  onClose,
  plans,
  saving,
  error,
  form,
  handlers,
}) {
  const selectedPlan = plans.find((p) => String(p.id) === String(form.rPlanId));

  const baseDate = member.expiry_date || form.rPaymentDate;

  const {
    overdueDays,
    graceDays,
    chargeableDays,
    lateFeeRate,
    feeType,
    lateFee,
  } = form.renewalCharges;

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <Modal
      title="Renew membership"
      subtitle={`Update the membership for ${member.name}.`}
      onClose={() => {
        if (!saving) onClose();
      }}
    >
      <form
        onSubmit={handlers.renew}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ModalBody>
          {/* Member Information */}
          <div className="rounded-2xl border border-gray-100 bg-[#F7F9F7] p-4">
            <div className="flex items-center gap-3">
              <MemberAvatar
                name={member.name}
                src={member.photoUrl}
                className="h-11 w-11 text-sm"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-gray-900">
                  {member.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">{member.phone}</p>
              </div>

              <StatusBadge expiry={member.expiry_date} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-200 pt-3">
              <div>
                <p className="text-xs text-gray-500">Joining date</p>

                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {formatDate(member.join_date)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-500">Current plan</p>

                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {member.plans?.name || "No plan"}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Schedule */}
          <div>
            <SectionTitle>Payment schedule</SectionTitle>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Payment due date">
                <input
                  type="text"
                  value={
                    member.expiry_date
                      ? member.expiry_date.split("-").reverse().join("/")
                      : ""
                  }
                  className={`${dateInputClass} !bg-gray-100 cursor-default`}
                  placeholder="DD/MM/YYYY"
                  readOnly
                />
              </Field>

              <Field label="Payment date">
                <DatePicker
                  selected={
                    form.rPaymentDate
                      ? new Date(`${form.rPaymentDate}T00:00:00`)
                      : null
                  }
                  onChange={(date) => {
                    if (!date) {
                      form.setRPaymentDate("");
                      return;
                    }

                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");

                    form.setRPaymentDate(`${year}-${month}-${day}`);
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  minDate={
                    member.join_date
                      ? new Date(`${member.join_date}T00:00:00`)
                      : undefined
                  }
                  maxDate={new Date(`${today()}T00:00:00`)}
                  className={dateInputClass}
                  wrapperClassName="w-full"
                  disabled={saving}
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  required
                />
              </Field>
            </div>
          </div>

          {/* Late Fee Details */}
          {overdueDays > 0 && (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-800">
                  <CalendarDays size={17} />

                  <p className="text-sm font-semibold">Late payment</p>
                </div>

                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                  {overdueDays} days overdue
                </span>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-amber-700">Payment delay</span>

                  <span className="font-medium text-gray-800">
                    {overdueDays} days
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-amber-700">Grace period</span>

                  <span className="font-medium text-gray-800">
                    {graceDays} days
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-amber-700">Chargeable days</span>

                  <span className="font-medium text-gray-800">
                    {chargeableDays} days
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-amber-700">Late fee rate</span>

                  <span className="font-medium text-gray-800">
                    ₹{formatAmount(lateFeeRate)}
                    {feeType === "daily" ? " / day" : " (Fixed)"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-amber-200 pt-3">
                <span className="text-sm font-semibold text-amber-800">
                  Applicable late fee
                </span>

                <span className="font-bold text-amber-800">
                  ₹{formatAmount(lateFee)}
                </span>
              </div>

              {lateFee === 0 && (
                <p className="text-xs text-amber-700">
                  {lateFeeRate === 0
                    ? "Late fee charges are disabled."
                    : "Payment is within the grace period."}
                </p>
              )}

              {lateFee > 0 && (
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-amber-200 bg-white/60 p-3">
                  <input
                    type="checkbox"
                    checked={form.rWaiveLateFee}
                    onChange={(e) => form.setRWaiveLateFee(e.target.checked)}
                    disabled={saving}
                    className="mt-0.5 h-4 w-4 accent-[#719A43]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-amber-800">
                      Waive late fee
                    </p>

                    <p className="mt-1 text-xs text-amber-700">
                      Renew without collecting the late fee.
                    </p>
                  </div>
                </label>
              )}
            </div>
          )}

          {/* Membership Details */}
          <div className="border-t border-gray-100 pt-5">
            <SectionTitle>Membership details</SectionTitle>

            <Field label="Membership plan">
              <select
                value={form.rPlanId}
                onChange={(e) => handlers.onRenewPlanChange(e.target.value)}
                className={inputClass}
                disabled={saving}
                required
              >
                <option value="">Select membership plan</option>

                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} · {plan.duration_days} days · ₹{plan.price}
                  </option>
                ))}
              </select>
            </Field>

            {/* Membership Period */}
            {selectedPlan && baseDate && (
              <div className="mt-4 rounded-xl border border-[#E4EED9] bg-[#F3F8ED] p-4">
                <div className="mb-3 flex items-center gap-2 text-[#52772D]">
                  <CalendarDays size={17} />

                  <p className="text-sm font-semibold">
                    Renewed membership period
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Start date</p>

                    <p className="mt-1 text-sm font-bold text-[#17211A]">
                      {formatDate(baseDate)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500">New expiry date</p>

                    <p className="mt-1 text-sm font-bold text-[#17211A]">
                      {formatDate(
                        addDays(baseDate, selectedPlan.duration_days),
                      )}
                    </p>
                  </div>
                </div>

                <p className="mt-3 border-t border-[#E4EED9] pt-3 text-xs leading-relaxed text-[#52772D]">
                  Membership continues from the previous expiry date. Late
                  payments do not extend the membership period.
                </p>
              </div>
            )}
          </div>

          {/* Payment Details */}
          <div className="border-t border-gray-100 pt-5">
            <SectionTitle>Payment details</SectionTitle>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Membership fee (₹)">
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.rAmount}
                  onChange={(e) =>
                    form.setRAmount(sanitizeAmount(e.target.value))
                  }
                  className={inputClass}
                  pattern={amountPattern}
                  title="Enter a non-negative amount with up to 2 decimal places."
                  disabled={saving}
                  required
                />
              </Field>

              <Field label="Payment method">
                <select
                  value={form.rMode}
                  onChange={(e) => form.setRMode(e.target.value)}
                  className={inputClass}
                  disabled={saving}
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="other">Other</option>
                </select>
              </Field>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="space-y-3 rounded-xl border border-gray-200 bg-[#FAFBFA] p-4">
            <p className="text-sm font-semibold text-gray-800">
              Payment summary
            </p>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Membership fee</span>

              <span className="font-medium text-gray-800">
                ₹{formatAmount(form.rAmount)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Late fee</span>

              <span className="font-medium text-gray-800">
                ₹{formatAmount(lateFee)}
              </span>
            </div>

            {form.rWaiveLateFee && lateFee > 0 && (
              <div className="flex justify-between text-sm text-green-700">
                <span>Late fee waived</span>

                <span className="font-medium">− ₹{formatAmount(lateFee)}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <div>
                <p className="text-sm font-bold text-[#17211A]">
                  Total payable
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Including applicable late fee
                </p>
              </div>

              <span className="text-xl font-bold text-[#17211A]">
                ₹{formatAmount(form.renewalTotal)}
              </span>
            </div>
          </div>

          <FormError>{error}</FormError>
        </ModalBody>

        <ModalButtons
          onCancel={onClose}
          saving={saving}
          disabled={
            !selectedPlan ||
            !form.rPaymentDate ||
            !Number.isFinite(form.renewalTotal) ||
            form.rAmount === "" ||
            Number(form.rAmount) < 0
          }
          submitText="Confirm renewal"
          loadingText="Processing..."
          icon={RefreshCw}
        />
      </form>
    </Modal>
  );
}
function EditMemberModal({ member, onClose, saving, error, form, handlers }) {
  return (
    <Modal
      title="Edit member"
      subtitle={`Update personal information for ${member.name}.`}
      onClose={() => {
        if (!saving) onClose();
      }}
    >
      <form
        onSubmit={handlers.updateMember}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ModalBody>
          <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-[#F7F9F7] p-4">
            <MemberAvatar
              name={member.name}
              src={member.photoUrl}
              className="h-11 w-11 text-sm"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-gray-900">{member.name}</p>

              <p className="mt-1 text-xs text-gray-500">
                {member.plans?.name || "No plan"}
              </p>
            </div>

            <StatusBadge expiry={member.expiry_date} />
          </div>

          <div>
            <SectionTitle>Member information</SectionTitle>

            <div className="space-y-4">
              <PhotoField
  name={form.editName}
  value={form.photo}
  onChange={form.setPhoto}
  currentUrl={member.photoUrl}
  disabled={saving}
/>
              <Field label="Full name">
                <input
                  value={form.editName}
                  onChange={(e) =>
                    form.setEditName(sanitizeName(e.target.value))
                  }
                  placeholder="Enter member name"
                  className={inputClass}
                  pattern={namePattern}
                  maxLength={80}
                  title="Use 2 to 80 letters, spaces, apostrophes, periods, or hyphens."
                  disabled={saving}
                  required
                />
              </Field>

              <Field label="Phone number">
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.editPhone}
                  onChange={(e) =>
                    form.setEditPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Please enter a valid 10-digit mobile number"
                  className={inputClass}
                  disabled={saving}
                  required
                />
              </Field>

              <Field label="Joining date">
                <DatePicker
                  selected={
                    form.editJoinDate
                      ? new Date(`${form.editJoinDate}T00:00:00`)
                      : null
                  }
                  onChange={(date) => {
                    if (!date) {
                      form.setEditJoinDate("");
                      return;
                    }

                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");

                    form.setEditJoinDate(`${year}-${month}-${day}`);
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  maxDate={new Date(`${today()}T00:00:00`)}
                  className={dateInputClass}
                  wrapperClassName="w-full"
                  disabled={saving}
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  required
                />
              </Field>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4EED9] bg-[#F3F8ED] p-3">
            <p className="text-xs leading-relaxed text-[#52772D]">
              Changes to personal information will not affect membership expiry,
              plans or payment history.
            </p>
          </div>

          <FormError>{error}</FormError>
        </ModalBody>

        <ModalButtons
          onCancel={onClose}
          saving={saving}
          submitText="Save changes"
          loadingText="Saving..."
          icon={Pencil}
        />
      </form>
    </Modal>
  );
}

function AdjustMembershipModal({
  member,
  plans,
  onClose,
  saving,
  error,
  form,
  handlers,
}) {
  return (
    <Modal
      title="Adjust membership"
      subtitle={`Modify membership details for ${member.name}.`}
      onClose={() => {
        if (!saving) onClose();
      }}
    >
      <form
        onSubmit={handlers.adjustMembership}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <ModalBody>
          {/* Member information */}
          <div className="bg-[#F7F9F7] border border-gray-100 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <MemberAvatar
                name={member.name}
                src={member.photoUrl}
                className="h-11 w-11 text-sm"
              />

              <div className="min-w-0 flex-1">
                <p className="font-bold text-gray-900 truncate">
                  {member.name}
                </p>

                <p className="text-xs text-gray-500 mt-1">{member.phone}</p>
              </div>

              <StatusBadge expiry={member.expiry_date} />
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
              <div>
                <p className="text-xs text-gray-500">Current plan</p>

                <p className="text-sm font-semibold text-gray-800 mt-1">
                  {member.plans?.name || "No plan"}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-500">Current expiry</p>

                <p className="text-sm font-semibold text-gray-800 mt-1">
                  {formatDate(member.expiry_date)}
                </p>
              </div>
            </div>
          </div>

          {/* Membership form */}
          <div>
            <SectionTitle>Membership adjustment</SectionTitle>

            <div className="space-y-4">
              <Field label="Membership plan">
                <select
                  value={form.adjustPlanId}
                  onChange={(e) => form.setAdjustPlanId(e.target.value)}
                  className={inputClass}
                  disabled={saving}
                  required
                >
                  <option value="">Select membership plan</option>

                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} · {plan.duration_days} days
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Membership expiry date">
                <DatePicker
                  selected={
                    form.adjustExpiryDate
                      ? new Date(`${form.adjustExpiryDate}T00:00:00`)
                      : null
                  }
                  onChange={(date) => {
                    if (!date) {
                      form.setAdjustExpiryDate("");
                      return;
                    }

                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");

                    form.setAdjustExpiryDate(`${year}-${month}-${day}`);
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  minDate={
                    member.join_date
                      ? new Date(`${member.join_date}T00:00:00`)
                      : undefined
                  }
                  className={dateInputClass}
                  wrapperClassName="w-full"
                  disabled={saving}
                  showMonthDropdown
                  showYearDropdown
                  dropdownMode="select"
                  required
                />
              </Field>
            </div>
          </div>

          {/* Updated membership preview */}
          {form.adjustExpiryDate && (
            <div className="flex items-center justify-between rounded-xl border border-[#E4EED9] bg-[#F3F8ED] p-4">
              <div>
                <p className="text-xs text-gray-500">
                  Updated membership status
                </p>

                <p className="text-sm font-bold text-[#17211A] mt-1">
                  {formatDate(form.adjustExpiryDate)}
                </p>
              </div>

              <StatusBadge expiry={form.adjustExpiryDate} />
            </div>
          )}

          {/* Important information */}
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
            <p className="text-sm font-semibold text-orange-800">
              No payment will be recorded
            </p>

            <p className="mt-1 text-xs leading-relaxed text-orange-700">
              This action only updates membership details. To record a new
              payment, use the Renew membership option instead.
            </p>
          </div>

          <FormError>{error}</FormError>
        </ModalBody>

        <ModalButtons
          onCancel={onClose}
          saving={saving}
          disabled={!plans.length}
          submitText="Save"
          loadingText="Saving..."
          icon={CalendarCog}
        />
      </form>
    </Modal>
  );
}

export default function MemberModals({
  readOnly = false,
  showAdd,
  setShowAdd,
  showImport,
  setShowImport,
  existingMembers,
  onImportMembers,
  renewMember,
  setRenewMember,
  editingMember,
  setEditingMember,
  plans,
  saving,
  error,
  renewError,
  editError,
  form,
  handlers,
  adjustingMember,
  setAdjustingMember,
  adjustError,
}) {
  return (
    <>
      {showAdd && !readOnly && (
        <AddMemberModal
          onClose={() => {
            setShowAdd(false);
            handlers.resetAddForm();
          }}
          plans={plans}
          saving={saving}
          error={error}
          form={form}
          handlers={handlers}
        />
      )}

      {showImport && !readOnly && (
        <ImportMembersModal
          onClose={() => setShowImport(false)}
          plans={plans}
          existingMembers={existingMembers}
          onImport={onImportMembers}
          saving={saving}
        />
      )}

      {renewMember && !readOnly && (
        <RenewMemberModal
          member={renewMember}
          onClose={() => setRenewMember(null)}
          plans={plans}
          saving={saving}
          error={renewError}
          form={form}
          handlers={handlers}
        />
      )}

      {editingMember && !readOnly && (
        <EditMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
          saving={saving}
          error={editError}
          form={form}
          handlers={handlers}
        />
      )}

      {adjustingMember && !readOnly && (
        <AdjustMembershipModal
          member={adjustingMember}
          plans={plans}
          onClose={() => setAdjustingMember(null)}
          saving={saving}
          error={adjustError}
          form={form}
          handlers={handlers}
        />
      )}
    </>
  );
}
