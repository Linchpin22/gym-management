"use client";

import {
  Dumbbell,
  BookOpen,
  Pen,
  Users,
  Monitor,
} from "lucide-react";

import "./GymLoader.css";

const items = [
  {
    Icon: Dumbbell,
    label: "Equipment",
    x: -120,
    y: -90,
    delay: 0,
  },
  {
    Icon: BookOpen,
    label: "Register",
    x: 120,
    y: -90,
    delay: 0.15,
  },
  {
    Icon: Pen,
    label: "Pen",
    x: -125,
    y: 55,
    delay: 0.3,
  },
  {
    Icon: Users,
    label: "Members",
    x: 125,
    y: 55,
    delay: 0.45,
  },
  {
    Icon: Monitor,
    label: "Software",
    x: 0,
    y: 125,
    delay: 0.6,
  },
];

export default function GymLoader() {
  return (
    <div
      role="status"
      aria-label="Loading Gym Hisaab"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#17211A]"
    >
      {/* Animation Area */}
      <div
        aria-hidden="true"
        className="relative h-[340px] w-[340px] max-w-full"
      >
        {/* Mobile Phone */}
        <div className="gym-loader-phone absolute left-1/2 top-1/2 z-10 h-[190px] w-[105px] -translate-x-1/2 -translate-y-1/2 rounded-[20px] border-2 border-[#8BC34A] bg-[#26382B] p-[6px]">

          {/* Mobile Screen */}
          <div className="relative h-full overflow-hidden rounded-[13px] bg-[#101913] p-2">

            {/* Camera */}
            <div className="mx-auto mb-3 h-1 w-7 rounded-full bg-[#71856B]" />

            {/* Dashboard */}
            <div className="gym-loader-dashboard">

              <div className="rounded bg-[#8BC34A] py-2 text-center text-[9px] font-bold text-[#17211A]">
                Gym Hisaab
              </div>

              {/* Statistics */}
              <div className="mt-2 grid grid-cols-2 gap-1">

                <div className="rounded bg-[#304B30] p-1">
                  <p className="text-[6px] text-[#B8D4AA]">
                    Members
                  </p>
                  <p className="text-xs font-bold text-white">
                    120
                  </p>
                </div>

                <div className="rounded bg-[#304B30] p-1">
                  <p className="text-[6px] text-[#B8D4AA]">
                    Fees
                  </p>
                  <p className="text-xs font-bold text-white">
                    45K
                  </p>
                </div>

              </div>

              {/* Revenue Chart */}
              <div className="mt-2 rounded bg-[#233526] p-1">
                <svg viewBox="0 0 70 45">
                  <path
                    d="M5 38 L15 28 L25 32 L40 12 L50 20 L65 5"
                    fill="none"
                    stroke="#8BC34A"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

            </div>

            {/* Mobile Bottom Bar */}
            <div className="absolute bottom-2 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-[#71856B]" />

          </div>
        </div>

        {/* Flying Objects */}
        {items.map(({ Icon, label, x, y, delay }) => (
          <div
            key={label}
            className="gym-loader-item absolute left-1/2 top-1/2 z-20 flex flex-col items-center gap-2"
            style={{
              "--item-x": `${x}px`,
              "--item-y": `${y}px`,
              "--item-delay": `${delay}s`,
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#8BC34A]/20 bg-[#26382B]">
              <Icon
                size={27}
                strokeWidth={1.8}
                className="text-[#8BC34A]"
              />
            </div>

            <span className="text-[10px] font-medium text-[#B8C8B4]">
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Branding */}
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-wide text-white">
          Gym <span className="text-[#8BC34A]">Hisaab</span>
        </h1>

        <p className="mt-3 text-[10px] font-medium tracking-[2px] text-[#A4B49E]">
          YOUR ENTIRE GYM. IN YOUR POCKET.
        </p>
      </div>

      {/* Loading Indicator */}
      <div className="mt-8 h-1 w-28 overflow-hidden rounded-full bg-[#354638]">
        <div className="gym-loader-progress h-full rounded-full bg-[#8BC34A]" />
      </div>

      <p className="mt-4 text-xs text-[#829087]">
        Getting things ready...
      </p>
    </div>
  );
}