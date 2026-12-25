"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Badge, Spinner } from "@/shared/components";
import { DELETION_NOTICE, STATUS_BADGE_TONES } from "../constants";
import { formatEnquiryStatus } from "../utils";

function ConfirmationInner() {
  const searchParams = useSearchParams();
  const refNo = searchParams.get("refNo") ?? "ENQ-PENDING";
  const status = searchParams.get("status") ?? "NEW";
  const pendingMatch = searchParams.get("pending") === "true";
  const entryPath = searchParams.get("path") ?? "";

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <section className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
          ✓
        </span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Enquiry Submitted Successfully</h1>
        <p className="mt-2 text-sm text-gray-600">
          Save your unique enquiry reference number below — you can track your enquiry or start an application anytime without an account.
        </p>

        <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Reference Number
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-slate-900">{refNo}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Badge tone={STATUS_BADGE_TONES[status] ?? "blue"}>{formatEnquiryStatus(status)}</Badge>
            {entryPath === "NEED_COUNSELLOR" && <Badge tone="blue">Counsellor Routing</Badge>}
          </div>
        </div>

        {pendingMatch && (
          <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-xs text-amber-900">
            <p className="font-semibold">Programme matching scheduled</p>
            <p className="mt-1">
              Your enquiry was recorded while the live course catalogue was unavailable (or with a manual programme note). Our admissions staff will match it to the official programme shortly.
            </p>
          </div>
        )}

        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-left text-xs text-blue-900">
          <p className="font-semibold">Data Retention Reminder</p>
          <p className="mt-1">{DELETION_NOTICE}</p>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/enquiries/status?refNo=${encodeURIComponent(refNo)}`}
            className="inline-flex rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Track Status / Start Application
          </Link>
          <Link
            href="/courses"
            className="inline-flex rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50"
          >
            Explore More Programmes
          </Link>
        </div>
      </section>
    </div>
  );
}

// Enquiry confirmation screen displaying unique refNo and next steps (FR-ENQ-05).
export default function EnquiryConfirmationPage() {
  return (
    <Suspense fallback={<Spinner text="Loading confirmation..." />}>
      <ConfirmationInner />
    </Suspense>
  );
}
