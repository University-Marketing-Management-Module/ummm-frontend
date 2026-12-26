"use client";
import { useCallback, useState } from "react";
import FadeIn from "../../routing/components/FadeIn";
import SignInCard from "../../routing/components/SignInCard";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  PaginationBar,
} from "../../routing/components/Ui";
import { useProtectedData } from "../../routing/hooks/useProtectedData";
import { pageCount } from "../../routing/paging";
import { searchAuditLogs } from "../api";
import AuditFilterForm from "../components/AuditFilterForm";
import AuditTable from "../components/AuditTable";
import { AUDIT_PAGE_SIZE, EMPTY_FILTERS } from "../constants";

/**
 * AuditLogPage — Searchable read-only history of admissions actions.
 *
 
 * - Keeping `filters` and `page` in a single `query` object prevents double API calls
 *   (changing filters resets `page: 0` in a single atomic state update).
 * - `useCallback` stabilizes `loader` so `useProtectedData` only re-fetches when `query` changes.
 * - Handles all 4 states cleanly: unauthenticated (`SignInCard`), loading (`ListSkeleton`),
 *   error (`ErrorBox`), empty (`EmptyState`), and success (`AuditTable`).
 */
export default function AuditLogPage() {
  const [query, setQuery] = useState({ filters: EMPTY_FILTERS, page: 0 });
  const loader = useCallback(() => searchAuditLogs(query.filters, query.page), [query]);
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);
  const pages = pageCount(data?.totalElements ?? 0, AUDIT_PAGE_SIZE);

  // Updates only the page index while preserving active filters
  const goTo = (page: number) => setQuery((q) => ({ ...q, page }));

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        active="audit"
        title="Audit Log"
        subtitle="Track who changed what, and when, across admissions workflows."
        summary={
          !needsSignIn && !loading && !error ? (
            <HeaderStat label="Entries" value={data?.totalElements ?? 0} tone="indigo" />
          ) : undefined
        }
      />

      {needsSignIn ? (
        <SignInCard onDone={reload} />
      ) : (
        <div className="space-y-5">
          {/* Submitting new filters always resets back to page 0 */}
          <AuditFilterForm onSearch={(filters) => setQuery({ filters, page: 0 })} />

          <ErrorBox error={error} />

          {loading ? (
            <ListSkeleton count={4} />
          ) : !error && (data?.content.length ? (
            <FadeIn>
              <AuditTable entries={data.content} />
            </FadeIn>
          ) : (
            <EmptyState
              title="No audit entries found"
              text="Try widening the date range or clearing some filters."
            />
          ))}

          {/* Shared pagination bar renders automatically only when pages > 1 */}
          <PaginationBar
            page={query.page}
            pages={pages}
            total={data?.totalElements}
            onChange={goTo}
          />
        </div>
      )}
    </div>
  );
}