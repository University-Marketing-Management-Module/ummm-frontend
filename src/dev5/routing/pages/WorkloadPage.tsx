"use client";
// Screen showing how many enquiries each counsellor holds, with a form to reassign them.
import { useCallback, useEffect, useState } from "react";
import FadeIn from "../components/FadeIn";
import ReassignPanel from "../components/ReassignPanel";
import SignInCard from "../components/SignInCard";
import UnassignedPanel from "../components/UnassignedPanel";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  StatusPill,
  Toast,
  explainError,
  useToast,
  type FriendlyError,
} from "../components/Ui";
import { HTTP_UNAUTHORIZED } from "../constants";
import { useEnquiryOptions, enquiryLabel } from "../hooks/useEnquiryOptions";
import { getWorkload } from "../api";
import { signOut } from "../session";
import type { Workload } from "../types";
import { staffName } from "../utils";

export default function WorkloadPage() {
  const [rows, setRows] = useState<Workload[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [refNo, setRefNo] = useState(""); // Enquiry currently selected for reassignment
  const { toast, show, dismiss } = useToast();
  const options = useEnquiryOptions();
  const [open, setOpen] = useState<number | null>(null); // Which counsellor card is expanded
  const [find, setFind] = useState(""); // Search text for finding an enquiry

  // Fetch workload data for all counsellors
  const load = useCallback(async () => {
    try {
      setRows(await getWorkload());
      setError(null);
      setNeedsSignIn(false);
    } catch (e) {
      // If login expired, clear the token and show the sign-in box
      if ((e as { status?: number }).status === HTTP_UNAUTHORIZED) {
        signOut();
        setNeedsSignIn(true);
      } else {
        setError(explainError(e));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data once when the page opens
  useEffect(() => {
    void load();
  }, [load]);

  // Add up assigned enquiries across all counsellors for the top stat box
  const totalAssigned = rows.reduce((sum, r) => sum + r.assignedCount, 0);

  return (
    <div className="space-y-6 pb-16">
      <Toast toast={toast} onDismiss={dismiss} />

      <PageHeader
        active="workload"
        title="Workload"
        subtitle="See who is handling each enquiry and move enquiries between counsellors."
        summary={
          !needsSignIn && !loading && !error ? (
            <>
              <HeaderStat label="Counsellors" value={rows.length} />
              <HeaderStat label="Assigned" value={totalAssigned} tone="brand" />
            </>
          ) : undefined
        }
      />

      {needsSignIn ? (
        <SignInCard onDone={load} />
      ) : (
        // Keep the reassignment form readable by stacking both panels until wide desktop screens.
        <div className="grid items-start gap-6 xl:grid-cols-5">
          {/* Left side: counsellor cards and their assigned enquiries */}
          <section className="space-y-3 xl:col-span-3">
            <ErrorBox error={error} onClose={() => setError(null)} />

            <div>
              <h2 className="text-sm font-bold text-gray-900">Counsellor assignments</h2>
              <p className="mt-1 text-xs text-gray-500">Select an enquiry to prepare a reassignment.</p>
            </div>
            <div>
              <label htmlFor="workload-search" className="sr-only">Search assigned enquiries</label>
              <input
                id="workload-search"
                type="text"
                placeholder="Search assigned enquiries by name or reference…"
                value={find}
                onChange={(e) => setFind(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
              />
            </div>

            {loading ? (
              <ListSkeleton count={4} />
            ) : rows.length === 0 ? (
              <EmptyState title="No counsellors yet" text="Add staff members to a counsellor group first." />
            ) : (
              <div className="space-y-3">
                {rows.map((r, idx) => {
                  // Auto-expand cards while the user is typing in the search box
                  const expanded = open === r.staffId || Boolean(find.trim());
                  const matches = r.enquiries.filter((q) =>
                    `${enquiryLabel(q.refNo, options)} ${q.refNo}`
                      .toLowerCase()
                      .includes(find.trim().toLowerCase()),
                  );

                  return (
                    <FadeIn key={r.staffId} delayMs={idx * 30}>
                      <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-base font-bold text-gray-900">{staffName(rows, r.staffId)}</h3>
                            <p className="text-xs text-gray-500">
                              {r.currentEnquiryCount} open · {r.memberRole.replace(/_/g, " ").toLowerCase()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusPill tone={r.assignedCount > 0 ? "brand" : "gray"}>
                              {r.assignedCount} assigned
                            </StatusPill>
                            <button
                              type="button"
                              onClick={() => setOpen(open === r.staffId ? null : r.staffId)}
                              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 active:scale-[0.98]"
                            >
                              {expanded ? "Hide" : "View"}
                            </button>
                          </div>
                        </div>

                        {/* Expandable enquiry list; clicking an item selects it in the right panel */}
                        {expanded && (
                          <FadeIn className="mt-4 border-t border-gray-100 pt-3">
                            {matches.length === 0 ? (
                              <p className="text-xs text-gray-500">No matching enquiries assigned.</p>
                            ) : (
                              <ul className="space-y-1.5">
                                {matches.map((q) => {
                                  const selected = refNo === q.refNo;
                                  return (
                                    <li key={q.refNo}>
                                      {/* Brand highlight marks the enquiry selected for reassignment. */}
                                      <button
                                        type="button"
                                        title={q.refNo}
                                        onClick={() => setRefNo(q.refNo)}
                                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all duration-150 ${
                                          selected
                                            ? "border-brand bg-brand-light font-semibold text-brand ring-2 ring-brand-light"
                                            : "border-transparent bg-gray-50/70 text-gray-800 hover:border-gray-200 hover:bg-gray-100"
                                        }`}
                                      >
                                        <span className="truncate">{enquiryLabel(q.refNo, options)}</span>
                                        <span className="shrink-0 text-gray-400">
                                          {new Date(q.assignedAt).toLocaleDateString()}
                                        </span>
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </FadeIn>
                        )}
                      </article>
                    </FadeIn>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right side: waiting list, then the form to assign or move the selected enquiry */}
          <div className="space-y-4 xl:col-span-2">
            <UnassignedPanel refresh={rows} onPick={setRefNo} />
            <ReassignPanel
              rows={rows}
              refNo={refNo}
              onRefNoChange={setRefNo}
              onSaved={(message) => {
                show(message);
                void load(); // Refresh counts and the waiting list after saving
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}