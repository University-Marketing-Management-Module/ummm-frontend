"use client";

import type { EntryPath } from "../types";

type Props = {
  value: EntryPath | "";
  onChange: (path: EntryPath) => void;
  error?: string;
};

// Two-choice entry path selector matching the "How would you like to start?" cards in the design mockup (FR-PORT-03).
export default function EntryPathCards({ value, onChange, error }: Props) {
  const knowSelected = value === "KNOW_PROCESS";
  const counsellorSelected = value === "NEED_COUNSELLOR";

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onChange("KNOW_PROCESS")}
          aria-pressed={knowSelected}
          className={`flex flex-col justify-between rounded-xl border p-6 text-left shadow-sm transition ${
            knowSelected
              ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-200"
              : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-800">
                01
              </span>
              {knowSelected && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  ✓ Selected
                </span>
              )}
            </div>
            <h3 className="mt-4 text-lg font-bold text-gray-900">Apply online now</h3>
            <p className="mt-0.5 text-xs font-semibold text-emerald-700">I know the process</p>
            <ul className="mt-3 space-y-1.5 text-xs text-gray-600">
              <li>• Select your preferred programme and intake</li>
              <li>• Verify your email and mobile number via OTP</li>
              <li>• Receive your reference number immediately to start applying</li>
            </ul>
          </div>
          <div className="mt-5">
            <span
              className={`inline-flex rounded-lg px-4 py-2 text-xs font-semibold ${
                knowSelected
                  ? "bg-emerald-600 text-white"
                  : "border border-emerald-600 text-emerald-700"
              }`}
            >
              {knowSelected ? "Selected" : "Choose Self-Service"}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChange("NEED_COUNSELLOR")}
          aria-pressed={counsellorSelected}
          className={`flex flex-col justify-between rounded-xl border p-6 text-left shadow-sm transition ${
            counsellorSelected
              ? "border-slate-900 bg-slate-50 ring-2 ring-slate-300"
              : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-800">
                02
              </span>
              {counsellorSelected && (
                <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                  ✓ Selected
                </span>
              )}
            </div>
            <h3 className="mt-4 text-lg font-bold text-gray-900">Talk to a counsellor first</h3>
            <p className="mt-0.5 text-xs font-semibold text-indigo-700">I need a counsellor</p>
            <ul className="mt-3 space-y-1.5 text-xs text-gray-600">
              <li>• Unsure about entry requirements, study modes, or fees</li>
              <li>• Automatically routed to a dedicated programme counsellor</li>
              <li>• No entry requirement ever blocks you from submitting an enquiry</li>
            </ul>
          </div>
          <div className="mt-5">
            <span
              className={`inline-flex rounded-lg px-4 py-2 text-xs font-semibold ${
                counsellorSelected
                  ? "bg-slate-900 text-white"
                  : "border border-slate-900 text-slate-900"
              }`}
            >
              {counsellorSelected ? "Selected" : "Talk to a Counsellor"}
            </span>
          </div>
        </button>
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
