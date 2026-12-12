"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Cropper from "react-easy-crop";
import { Camera, Trash2, X } from "lucide-react";

import { compressPhoto } from "@/utils/memberPhoto";

function PhotoViewer({ name, src, onClose }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // don't also close the popup behind
      onClose();
    }

    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo of ${name || "member"}`}
      // Portal clicks still bubble to the card in React, so stop them here
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[200] flex cursor-default items-center justify-center bg-black/80 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white"
      >
        <div className="flex items-center justify-between gap-3 p-3">
          <p className="truncate text-sm font-bold text-[#17211A]">{name}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo"
            className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
        <Image
          src={src}
          alt={name || "Member"}
          width={400}
          height={400}
          unoptimized
          className="aspect-square h-auto w-full object-cover"
        />
      </div>
    </div>,
    document.body,
  );
}

export function MemberAvatar({ name, src, className = "h-14 w-14" }) {
  const [open, setOpen] = useState(false);

  // A span, not a button: the mobile card already wraps this in a button
  function openViewer(e) {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EEF4E8] font-bold text-[#52772D] ${className}`}
    >
      {src ? (
        <span
          role="button"
          tabIndex={0}
          aria-label={`View photo of ${name || "member"}`}
          onClick={openViewer}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") openViewer(e);
          }}
          className="block h-full w-full cursor-zoom-in"
        >
          <Image
            src={src}
            alt={name || "Member"}
            width={96}
            height={96}
            unoptimized
            className="h-full w-full object-cover"
          />
        </span>
      ) : (
        name?.trim().charAt(0).toUpperCase() || "M"
      )}

      {open && src && (
        <PhotoViewer name={name} src={src} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

function CropDialog({ file, onCancel, onDone }) {
  const [url, setUrl] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  async function handleDone() {
    setBusy(true);
    setError("");

    try {
      onDone(await compressPhoto(file, area));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Adjust photo"
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white"
      >
        <p className="p-4 text-sm font-bold text-[#17211A]">
          Drag to move, pinch or slide to zoom
        </p>

        <div className="relative h-72 w-full bg-black">
          {url && (
            <Cropper
              image={url}
              crop={crop}
              zoom={zoom}
              aspect={1}
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
              mediaProps={{
                onError: () =>
                  setError(
                    "This image can't be read. Please choose a JPG or PNG.",
                  ),
              }}
            />
          )}
        </div>

        <div className="space-y-3 p-4">
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            className="w-full accent-[#719A43]"
          />

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="flex-1 cursor-pointer rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDone}
              disabled={busy || !area}
              className="flex-1 cursor-pointer rounded-xl bg-[#17211A] py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Saving..." : "Use photo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhotoField({ name, value, onChange, currentUrl, disabled }) {
  const [preview, setPreview] = useState(null);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    if (!value) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const src = value === undefined ? currentUrl : preview;

  function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (file) setPicked(file);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4">
        <MemberAvatar name={name} src={src} className="h-24 w-24 text-2xl" />

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#DCE4DE] px-3 py-2.5 text-sm font-semibold text-[#526157] hover:bg-[#F8FAF8]">
          <Camera size={16} />
          {src ? "Change photo" : "Add photo (optional)"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            disabled={disabled}
            className="sr-only"
          />
        </label>

        {src && (
          <button
            type="button"
            onClick={() => onChange(currentUrl ? null : undefined)}
            disabled={disabled}
            aria-label="Remove photo"
            className="cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {picked && (
        <CropDialog
          file={picked}
          onCancel={() => setPicked(null)}
          onDone={(blob) => {
            onChange(blob);
            setPicked(null);
          }}
        />
      )}
    </div>
  );
}