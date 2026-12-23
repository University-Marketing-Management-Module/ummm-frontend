"use client";
// SCREEN: shared-contact review. API: /flags.
// TODO: move state into hooks/, replace CSS module with Tailwind and shared components.
import { useCallback, useState } from "react";
import FlagCard from "../components/FlagCard";
import SignInCard from "../components/SignInCard";
import {
  EmptyState, ErrorBox, ListSkeleton, PageHeader, Toast, explainError, useToast,
} from "../components/Ui";
import { FLAG_STATUS_LABELS, PAGE_SIZE } from "../constants";
import { listFlags, reviewFlag } from "../api";
import type { Flag, FlagDecision, FlagStatus } from "../types";
import s from "../groups.module.css";
import { pageCount } from "../paging";
import { useProtectedData } from "../hooks/useProtectedData";

/** Staff decide whether enquiries sharing contact details are the same person. */
export default function FlagReviewPage() {
  const [status, setStatus] = useState<FlagStatus>("OPEN");
  const [page, setPage] = useState(0);
  const loader = useCallback(() => listFlags(status, page), [status, page]);
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);
  const { toast, show } = useToast();

  async function decide(flag: Flag, decision: FlagDecision, note: string) {
    try {
      await reviewFlag(flag.id, decision, note);
      show(`${flag.refNo}: ${FLAG_STATUS_LABELS[decision].toLowerCase()}`);
      // if this was the only card on a later page, step back one page
      if (page > 0 && data?.content.length === 1) setPage(page - 1);
      else await reload();
    } catch (e) {
      show(explainError(e).message, "error");
      await reload();
    }
  }

  const pages = pageCount(data?.totalElements ?? 0, PAGE_SIZE);

  return (
    <div className={s.shell}>
      <div className={s.page}>
        <Toast toast={toast} />
        <PageHeader active="flags" title="Flag review"
          subtitle="Check enquiries that share contact details." />

        {needsSignIn ? <SignInCard onDone={reload} /> : (
          <>
            <div className={s.tabs}>
              {(Object.keys(FLAG_STATUS_LABELS) as FlagStatus[]).map((key) => (
                <button key={key} type="button"
                  className={`${s.btn} ${s.btnSm} ${status === key ? s.btnPrimary : ""}`}
                  onClick={() => { setStatus(key); setPage(0); }}>
                  {FLAG_STATUS_LABELS[key]}
                </button>
              ))}
            </div>

            <ErrorBox error={error} />
            {loading ? <ListSkeleton /> : !data?.content.length ? (
              !error && <EmptyState title="Nothing here" text="There are no flags with this status." />
            ) : (
              data.content.map((flag) => <FlagCard key={flag.id} flag={flag} onDecide={decide} />)
            )}

            {pages > 1 && (
              <div className={s.footer}>
                <button type="button" className={s.btn} disabled={page === 0}
                  onClick={() => setPage(page - 1)}>Previous</button>
                <span>Page {page + 1} of {pages}</span>
                <button type="button" className={s.btn} disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}