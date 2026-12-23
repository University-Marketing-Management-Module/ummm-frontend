"use client";
import { useCallback, useState } from "react";
import SignInCard from "../../routing/components/SignInCard";
import { EmptyState, ErrorBox, ListSkeleton, PageHeader } from "../../routing/components/Ui";
import s from "../../routing/groups.module.css";
import { useProtectedData } from "../../routing/hooks/useProtectedData";
import { pageCount } from "../../routing/paging";
import { searchAuditLogs } from "../api";
import AuditFilterForm from "../components/AuditFilterForm";
import AuditTable from "../components/AuditTable";
import { AUDIT_PAGE_SIZE, EMPTY_FILTERS } from "../constants";

/** Searchable history of who changed what. */
export default function AuditLogPage() {
  const [query, setQuery] = useState({ filters: EMPTY_FILTERS, page: 0 });
  const loader = useCallback(() => searchAuditLogs(query.filters, query.page), [query]);
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);
  const pages = pageCount(data?.totalElements ?? 0, AUDIT_PAGE_SIZE);
  const goTo = (page: number) => setQuery((q) => ({ ...q, page }));

  return (
    <div className={s.shell}>
      <div className={s.page}>
        <PageHeader active="audit" title="Audit log" subtitle="See who changed what, and when." />

        {needsSignIn ? <SignInCard onDone={reload} /> : (
          <>
            <AuditFilterForm onSearch={(filters) => setQuery({ filters, page: 0 })} />
            <ErrorBox error={error} />
            {loading ? <ListSkeleton /> : !error && (data?.content.length
              ? <AuditTable entries={data.content} />
              : <EmptyState title="No entries" text="Try different filters." />)}

            {pages > 1 && (
              <div className={s.footer}>
                <button type="button" className={s.btn} disabled={query.page === 0}
                  onClick={() => goTo(query.page - 1)}>Previous</button>
                <span>Page {query.page + 1} of {pages}</span>
                <button type="button" className={s.btn} disabled={query.page + 1 >= pages}
                  onClick={() => goTo(query.page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}