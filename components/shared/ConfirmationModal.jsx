"use client";

import { useEffect, useId } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  X,
  Loader2,
} from "lucide-react";

const VARIANTS = {
  danger: {
    Icon: AlertTriangle,
    iconClass: "bg-red-50 text-red-600",
    buttonClass: "bg-red-600 hover:bg-red-700",
  },
  success: {
    Icon: CheckCircle2,
    iconClass: "bg-[#EAF2E4] text-[#5B853A]",
    buttonClass: "bg-[#5B853A] hover:bg-[#4A7030]",
  },
};

export default function ConfirmationModal({
  open = false,
  title = "Confirm action",
  description = "Are you sure you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  onConfirm,
  onClose,
  children,
}) {
  const titleId = useId();
  const descriptionId = useId();

  const { Icon, iconClass, buttonClass } =
    VARIANTS[variant] || VARIANTS.danger;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={() => !loading && onClose?.()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={loading}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#E6ECE7] bg-white shadow-2xl"
      >
        {/* Modal Content */}
        <div className="overflow-y-auto p-6">
          {/* Header */}
          <div className="mb-5 flex items-start justify-between">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
            >
              <Icon size={24} />
            </div>

            <button
              type="button"
              aria-label="Close confirmation"
              disabled={loading}
              onClick={onClose}
              className="cursor-pointer rounded-lg p-2 text-[#829087] transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          {/* Title */}
          <h2
            id={titleId}
            className="text-xl font-bold tracking-tight text-[#17211A]"
          >
            {title}
          </h2>

          {/* Description */}
          <div
            id={descriptionId}
            className="mt-2 text-sm leading-relaxed text-[#647067]"
          >
            {description}
          </div>

          {/* Additional Content */}
          {children && (
            <div className="mt-4">{children}</div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 gap-3 border-t border-[#E6ECE7] bg-[#FAFBFA] p-5">
          <button
            type="button"
            autoFocus
            disabled={loading}
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl border border-[#E6ECE7] bg-white px-4 py-3 text-sm font-semibold text-[#435047] transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${buttonClass}`}
          >
            {loading ? (
              <>
                <Loader2
                  size={16}
                  className="shrink-0 animate-spin"
                />
                Processing...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}