"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import FloatingCounsellorButton from "@/dev2/catalog/components/FloatingCounsellorButton";
import { Button } from "@/shared/components";
import EntryPathCards from "../components/EntryPathCards";
import type { EntryPath } from "../types";

// Standalone entry-path chooser screen matching the top row of the portal mockup (FR-PORT-03, FR-PORT-04, FR-RTE-08).
export default function EntryPathPage() {
  const router = useRouter();
  const [path, setPath] = useState<EntryPath | "">("");
  const [error, setError] = useState("");

  function handleContinue() {
    if (!path) {
      setError("Please select one of the two options to continue.");
      return;
    }
    setError("");
    router.push(`/enquire?path=${path}`);
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Online Enquiry & Admissions
        </span>
        <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
          How would you like to start?
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Only two simple paths — no login required, and no entry requirement blocks you from submitting an enquiry.
        </p>

        <div className="mt-6">
          <EntryPathCards
            value={path}
            onChange={(next) => {
              setPath(next);
              setError("");
            }}
            error={error}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          <Link href="/courses" className="text-xs font-semibold text-gray-600 hover:text-gray-900 hover:underline">
            Browse programmes first
          </Link>
          <Button type="button" onClick={handleContinue}>
            Save & Continue →
          </Button>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-gray-900">
            Already submitted an enquiry?
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Use your reference number (e.g. ENQ-1042) and a one-time code to check your status or start your full application.
          </p>
        </div>
        <Link
          href="/enquiries/status"
          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50"
        >
          Track Status / Start Application
        </Link>
      </div>

      <FloatingCounsellorButton />
    </div>
  );
}
