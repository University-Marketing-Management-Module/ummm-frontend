"use client";

import { Checkbox, TextInput } from "@/shared/components";
import { GUARDIAN_RELATIONSHIPS } from "../constants";
import type { EnquiryFormValues, FieldErrors, GuardianRelationship } from "../types";

type Props = {
  values: EnquiryFormValues;
  errors: FieldErrors;
  onChange: <K extends keyof EnquiryFormValues>(field: K, value: EnquiryFormValues[K]) => void;
};

// Under-18 and parent-submitted guardian section styled after row 4 of the design mockup (FR-ENQ-07).
export default function GuardianSection({ values, errors, onChange }: Props) {
  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 shadow-sm">
      <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
        <span className="font-semibold">Why we ask this:</span> Because the prospective student is under 18 (or a parent/guardian is submitting), we record a primary parent or legal guardian contact and consent.
      </div>

      <p className="text-sm font-semibold text-gray-900">Who is the primary parent or guardian?</p>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {GUARDIAN_RELATIONSHIPS.map((rel) => {
          const active = values.relationship === rel.value;
          return (
            <button
              key={rel.value}
              type="button"
              onClick={() => onChange("relationship", rel.value as GuardianRelationship)}
              aria-pressed={active}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-indigo-600 bg-white ring-2 ring-indigo-200"
                  : "border-gray-200 bg-white/80 hover:border-gray-300"
              }`}
            >
              <p className="text-sm font-semibold text-gray-900">{rel.label}</p>
              <p className="text-xs text-gray-500">{rel.hint}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          label="Guardian full name *"
          value={values.guardianName}
          onChange={(event) => onChange("guardianName", event.target.value)}
          placeholder="e.g. Saman Perera"
          error={errors.guardianName}
        />
        <TextInput
          label="Guardian mobile number *"
          value={values.guardianPhone}
          onChange={(event) => onChange("guardianPhone", event.target.value)}
          placeholder="e.g. +94771234567"
          error={errors.guardianPhone}
        />
      </div>

      <TextInput
        label="Guardian email address (optional)"
        type="email"
        value={values.guardianEmail}
        onChange={(event) => onChange("guardianEmail", event.target.value)}
        placeholder="guardian@example.com"
        error={errors.guardianEmail}
      />

      <Checkbox
        label="I confirm parent / legal guardian consent for the university to contact regarding this under-18 enquiry."
        checked={values.guardianConsent}
        onChange={(event) => onChange("guardianConsent", event.target.checked)}
        error={errors.guardianConsent}
      />
    </div>
  );
}
