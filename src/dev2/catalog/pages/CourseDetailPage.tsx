"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, ErrorMessage, Spinner } from "@/shared/components";
import FloatingCounsellorButton from "../components/FloatingCounsellorButton";
import { PORTAL_MESSAGES } from "../constants";
import { useCourseDetails } from "../hooks/useCatalog";
import { formatFeeAmount, formatFeeType, formatIntakeDate, formatStudyMode } from "../utils";

// Full live programme detail screen showing documents, fees, payment structures, and intakes (FR-PORT-02, FR-APP-07, FR-PAY-04).
export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const courseId = typeof params.id === "string" ? params.id : "";
  const { data, loading, error } = useCourseDetails(courseId);

  if (loading) {
    return <Spinner text="Loading live programme details..." />;
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <ErrorMessage error={error ?? "Programme not found."} />
        <div className="flex flex-wrap gap-3">
          <Link
            href="/courses"
            className="inline-flex rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            Back to Programmes
          </Link>
          <Link
            href="/enquire?iitFallback=true"
            className="inline-flex rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Enquire Without Selecting Programme
          </Link>
        </div>
      </div>
    );
  }

  const { course, documents, fees, paymentStructures, intakes } = data;
  const mandatoryDocs = documents.filter((d) => d.mandatory);
  const optionalDocs = documents.filter((d) => !d.mandatory);

  return (
    <div className="space-y-6 pb-16">
      <div className="text-xs text-gray-500">
        <Link href="/courses" className="hover:text-gray-800 hover:underline">
          Programmes
        </Link>{" "}
        / <span className="text-gray-800">{course.name}</span>
      </div>

      <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-indigo-500/30 px-3 py-0.5 text-xs font-semibold text-indigo-100">
            {course.level}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-medium text-slate-200">
            {course.code}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{course.name}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-300">{course.summary}</p>

        <div className="mt-5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-slate-400">Faculty</p>
            <p className="mt-0.5 font-semibold text-white">{course.faculty}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-slate-400">Duration</p>
            <p className="mt-0.5 font-semibold text-white">{course.duration}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-slate-400">Campuses</p>
            <p className="mt-0.5 font-semibold text-white">{course.branches.join(", ") || "TBC"}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {course.studyModes.map((mode) => (
            <span key={mode} className="rounded bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
              {formatStudyMode(mode)}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/enquire?courseId=${encodeURIComponent(course.id)}&path=KNOW_PROCESS`}
            className="inline-flex rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Start Enquiry
          </Link>
          <Link
            href={`/enquire?courseId=${encodeURIComponent(course.id)}&path=NEED_COUNSELLOR`}
            className="inline-flex rounded-lg border border-slate-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Ask a Counsellor
          </Link>
        </div>
      </section>

      <section className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-indigo-950">Entry Requirements (Guidance Only)</h2>
        <p className="mt-1 text-sm text-indigo-900">{course.entryRequirements}</p>
        <p className="mt-2 text-xs text-indigo-700">{PORTAL_MESSAGES.requirementsNote}</p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Required & Optional Documents</h2>
          <p className="mt-1 text-xs text-gray-500">
            Needed later during the full application — you do not upload documents to submit an enquiry.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-red-700">Mandatory</h3>
              <ul className="mt-2 space-y-2">
                {mandatoryDocs.map((doc) => (
                  <li key={doc.code} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-gray-900">{doc.name}</span>
                      <Badge tone="red">Required</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500">{doc.description}</p>
                  </li>
                ))}
              </ul>
            </div>

            {optionalDocs.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">Optional</h3>
                <ul className="mt-2 space-y-2">
                  {optionalDocs.map((doc) => (
                    <li key={doc.code} className="rounded-lg border border-gray-100 bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-900">{doc.name}</span>
                        <Badge tone="gray">Optional</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">{doc.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Fees</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="py-2 pr-3">Fee Type</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {fees.map((fee) => (
                    <tr key={`${fee.feeType}-${fee.description}`}>
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-gray-900">{formatFeeType(fee.feeType)}</p>
                        <p className="text-xs text-gray-500">{fee.description}</p>
                      </td>
                      <td className="whitespace-nowrap py-2.5 text-right font-semibold text-gray-900">
                        {formatFeeAmount(fee.amount, fee.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Payment Structures</h2>
            <ul className="mt-3 space-y-2">
              {paymentStructures.map((plan) => (
                <li key={plan.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-gray-900">{plan.name}</span>
                    <Badge tone="blue">
                      {plan.installments} {plan.installments === 1 ? "payment" : "installments"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">{plan.scheduleSummary}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Upcoming Intakes</h2>
            <ul className="mt-3 space-y-2">
              {intakes.map((intake) => (
                <li
                  key={intake.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{intake.label}</p>
                    <p className="text-xs text-gray-500">
                      Starts {formatIntakeDate(intake.startDate)} · Apply by{" "}
                      {formatIntakeDate(intake.applicationDeadline)}
                    </p>
                  </div>
                  <Badge tone={intake.open ? "green" : "gray"}>
                    {intake.open ? "Open" : "Closed"}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <FloatingCounsellorButton />
    </div>
  );
}
