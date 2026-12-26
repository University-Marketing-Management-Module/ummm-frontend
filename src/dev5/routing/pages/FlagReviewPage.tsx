"use client";
// Screen for reviewing enquiries that share the same phone number or email.
import { useCallback, useState } from "react";
import FadeIn from "../components/FadeIn";
import FlagCard from "../components/FlagCard";
import SignInCard from "../components/SignInCard";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  PaginationBar,
  Toast,
  explainError,
  useToast,
} from "../components/Ui";
import { FLAG_STATUS_LABELS, PAGE_SIZE } from "../constants";
import { listFlags, reviewFlag } from "../api";
import { useProtectedData } from "../hooks/useProtectedData";
import { pageCount } from "../paging";
import type { Flag, FlagDecision, FlagStatus } from "../types";

export default function FlagReviewPage() {
  // Currently selected filter tab and page number
  const [status, setStatus] = useState<FlagStatus>("OPEN");
  const [page, setPage] = useState(0);

  // Load flags whenever the tab or page changes
  const loader = useCallback(() => listFlags(status, page), [status, page]);
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);
  const { toast, show, dismiss } = useToast();

  // Save the staff decision and refresh the list
  async function decide(flag: Flag, decision: FlagDecision, note: string) {
    try {
      await reviewFlag(flag.id, decision, note);
      show(`${flag.refNo}: ${FLAG_STATUS_LABELS[decision].toLowerCase()}`);
      // Move back a page if we just removed the last card on this page
      if (page > 0 && data?.content.length === 1) setPage(page - 1);
      else await reload();
    } catch (e) {
      show(explainError(e).message, "error");
      await reload();
    }
  }

  const pages = pageCount(data?.totalElements ?? 0, PAGE_SIZE);

  return (
    <div className="space-y-6 pb-16">
      <Toast toast={toast} onDismiss={dismiss} />

      {/* Top banner with nav bar and count for the current tab */}
      <PageHeader
        active="flags"
        title="Flag Review"
        subtitle="Review enquiries that share contact details and decide whether to link or keep them separate."
        summary={
          !needsSignIn && !loading && !error ? (
            <HeaderStat
              label={FLAG_STATUS_LABELS[status]}
              value={data?.totalElements ?? 0}
              tone={status === "OPEN" && (data?.totalElements ?? 0) > 0 ? "brand" : "green"}
            />
          ) : undefined
        }
      />

      {needsSignIn ? (
        <SignInCard onDone={reload} />
      ) : (
        <div className="space-y-5">
          {/* Status filter tabs */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-gray-200 bg-white p-1.5 shadow-sm">
            {(Object.keys(FLAG_STATUS_LABELS) as FlagStatus[]).map((key) => {
              const active = status === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setStatus(key);
                    setPage(0); // Go back to the first page on tab switch
                  }}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-1 active:scale-[0.98] ${
                    active
                      ? "bg-brand text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {FLAG_STATUS_LABELS[key]}
                </button>
              );
            })}
          </div>

          <ErrorBox error={error} />

          {/* Loading placeholders, empty message, or list of flag cards */}
          {loading ? (
            <ListSkeleton count={3} />
          ) : !data?.content.length ? (
            !error && (
              <EmptyState
                title={`No ${FLAG_STATUS_LABELS[status].toLowerCase()} flags`}
                text="Shared-contact flags matching this status will appear here."
              />
            )
          ) : (
            <div className="space-y-3">
              {data.content.map((flag, idx) => (
                // Small delay so each card fades in one after another
                <FadeIn key={flag.id} delayMs={idx * 40}>
                  <FlagCard flag={flag} onDecide={decide} />
                </FadeIn>
              ))}
            </div>
          )}

          {/* Page buttons (hidden when there is only 1 page) */}
          <PaginationBar page={page} pages={pages} total={data?.totalElements} onChange={setPage} />
        </div>
      )}
    </div>
  );
}