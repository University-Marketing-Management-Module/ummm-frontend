"use client";

import { PROGRAMME_LEVELS, type ProgrammeLevelOption } from "../constants";

type Props = {
  selected: string;
  onSelect: (level: string) => void;
};

const activeStyles: Record<ProgrammeLevelOption["accent"], string> = {
  purple: "border-purple-500 bg-purple-50 ring-2 ring-purple-200",
  orange: "border-amber-500 bg-amber-50 ring-2 ring-amber-200",
  blue: "border-blue-600 bg-blue-50 ring-2 ring-blue-200",
  teal: "border-teal-600 bg-teal-50 ring-2 ring-teal-200",
};

const iconBgStyles: Record<ProgrammeLevelOption["accent"], string> = {
  purple: "bg-purple-100 text-purple-700",
  orange: "bg-amber-100 text-amber-700",
  blue: "bg-blue-100 text-blue-700",
  teal: "bg-teal-100 text-teal-700",
};

const iconGlyphs: Record<ProgrammeLevelOption["accent"], string> = {
  purple: "PG",
  orange: "FD",
  blue: "UG",
  teal: "PD",
};

// Selectable programme-level cards styled after the portal wizard mockup (FR-PORT-02).
export default function LevelSelectorCards({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {PROGRAMME_LEVELS.map((level) => {
        const isActive = selected === level.id;
        return (
          <button
            key={level.id}
            type="button"
            onClick={() => onSelect(isActive ? "" : level.id)}
            aria-pressed={isActive}
            className={`flex flex-col items-start rounded-xl border p-4 text-left shadow-sm transition ${
              isActive
                ? activeStyles[level.accent]
                : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
            }`}
          >
            <span
              className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold ${iconBgStyles[level.accent]}`}
            >
              {iconGlyphs[level.accent]}
            </span>
            <span className="text-sm font-semibold text-gray-900">{level.label}</span>
            <span className="mt-0.5 text-xs text-gray-500">{level.subtitle}</span>
          </button>
        );
      })}
    </div>
  );
}
