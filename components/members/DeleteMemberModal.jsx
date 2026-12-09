"use client";

import { Trash2, LoaderCircle, X } from "lucide-react";

export default function DeleteMemberModal({
  member,
  saving,
  error,
  onClose,
  onConfirm,
}) {
  if (!member) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center
        justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-member-title"
        className="w-full max-w-md rounded-2xl
          bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center
            justify-center rounded-xl bg-red-50 text-red-600">
            <Trash2 size={24} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="rounded-lg p-2 text-gray-400
              hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <h2
          id="delete-member-title"
          className="mt-4 text-xl font-bold text-[#17211A]"
        >
          Delete member?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Are you sure you want to delete{" "}
          <strong>{member.name}</strong> from your gym?
        </p>

        <div className="mt-4 rounded-xl border border-amber-100
          bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          This member will be removed from your members list.
          Previous payments will remain stored in the database.
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-50
              p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="min-h-12 flex-1 rounded-xl border
              border-gray-200 text-sm font-semibold
              text-gray-700 hover:bg-gray-50
              disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={saving}
            className="flex min-h-12 flex-1 items-center
              justify-center gap-2 rounded-xl bg-red-600
              text-sm font-semibold text-white
              hover:bg-red-700 disabled:opacity-50"
          >
            {saving ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete member"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}