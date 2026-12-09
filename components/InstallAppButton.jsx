"use client";

import { Download } from "lucide-react";
import { usePWA } from "@/components/PWAProvider";

export default function InstallAppButton() {
  const { canInstall, installApp } = usePWA();

  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={installApp}
      className="flex w-full cursor-pointer items-center
        gap-3 rounded-xl bg-[#8BC34A]/10 px-3 py-3
        text-sm font-semibold text-[#8BC34A]
        transition-all hover:bg-[#8BC34A]/20"
    >
      <Download size={19} />
      Install App
    </button>
  );
}