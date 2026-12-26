"use client";
// SCREEN: Registration Department. PAY-06.
// API: GET /registration (list), PATCH /registration/{applicationId} (update)
import { useCallback, useState } from "react";
import { Button, TextInput } from "@/shared/components";
import FadeIn from "@/dev5/routing/components/FadeIn";
import SignInCard from "@/dev5/routing/components/SignInCard";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  PaginationBar,
  StatusBanner,
  StatusPill,
  Toast,
  useToast,
} from "@/dev5/routing/components/Ui";
import { PAGE_SIZE } from "@/dev5/routing/constants";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { useSubmit } from "@/dev5/routing/hooks/useSubmit";
import { pageCount } from "@/dev5/routing/paging";
import { authApi } from "@/dev5/routing/session";

interface Row {
  applicationId: number;
  refNo: string;
  physicalDocsVerified: boolean;
  iitId: string | null;
  partnerId: string | null;
}

/** Registration Department screen for verifying physical documents and recording student IDs. */
export default function RegistrationPage() {
  const [page, setPage] = useState(0);
  const { toast, show, dismiss } = useToast();
  const [lastSavedRef, setLastSavedRef] = useState<string | null>(null);

  const loader = useCallback(
    () => authApi<{ content: Row[]; totalElements: number }>(`/registration?page=${page}&size=${PAGE_SIZE}`),
    [page],
  );
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);
  const save = useSubmit();

  const [edit, setEdit] = useState<Row | null>(null);
  const rows = data?.content ?? [];
  const pages = pageCount(data?.totalElements ?? 0, PAGE_SIZE);
  const verifiedCount = rows.filter((r) => r.physicalDocsVerified).length;
  const pendingCount = rows.length - verifiedCount;
  const originalEdit = rows.find((r) => r.applicationId === edit?.applicationId);
  const iitLocked = Boolean(originalEdit?.iitId);

  const submit = (row: Row) =>
    save.run(async () => {
      await authApi(`/registration/${row.applicationId}`, {
        method: "PATCH",
        body: JSON.stringify({
          physicalDocsVerified: row.physicalDocsVerified,
          iitId: row.iitId,
          partnerId: row.partnerId,
        }),
      });
      setLastSavedRef(row.refNo);
      show(`Registration ${row.refNo} updated`);
      setEdit(null);
      reload();
    });

  return (
    <div className="space-y-6 pb-16">
      <Toast toast={toast} onDismiss={dismiss} />

      <PageHeader
        active="registration"
        eyebrow="Registration Department"
        title="Registration"
        subtitle="Verify physical documents and record student IIT and partner IDs."
        summary={
          !needsSignIn && !loading && !error ? (
            <>
              <HeaderStat label="Total" value={data?.totalElements ?? 0} />
              <HeaderStat label="Verified" value={verifiedCount} tone="green" />
              <HeaderStat label="Pending" value={pendingCount} tone={pendingCount > 0 ? "amber" : "neutral"} />
            </>
          ) : undefined
        }
      />

      {needsSignIn || save.needsSignIn ? (
        <SignInCard onDone={() => { save.signedIn(); reload(); }} />
      ) : (
        <>
          <ErrorBox error={error} />
          <ErrorBox error={save.error} />

          {lastSavedRef && !edit && (
            <FadeIn key={lastSavedRef}>
              <StatusBanner tone="success" title="Record saved" onClose={() => setLastSavedRef(null)}>
                Registration <span className="font-mono font-semibold">{lastSavedRef}</span> has been updated and refreshed.
              </StatusBanner>
            </FadeIn>
          )}

          {edit && (
            <FadeIn key={edit.applicationId}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submit(edit);
                }}
                className="rounded-2xl border border-indigo-300 bg-white p-6 shadow-sm ring-2 ring-indigo-100 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                      Editing Registration
                    </span>
                    <h2 className="mt-0.5 font-mono text-xl font-bold text-slate-900">{edit.refNo}</h2>
                  </div>
                  <StatusPill tone={edit.physicalDocsVerified ? "green" : "amber"} dot pulse={!edit.physicalDocsVerified}>
                    {edit.physicalDocsVerified ? "Documents Verified" : "Pending Verification"}
                  </StatusPill>
                </div>

                <div className="mt-5 space-y-5">
                  <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 transition-all ${
                    edit.physicalDocsVerified
                      ? "border-emerald-300 bg-emerald-50/70"
                      : "border-gray-200 bg-gray-50/70 hover:border-gray-300"
                  }`}>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Physical documents verified</p>
                      <p className="text-xs text-gray-500">
                        Confirm original certificates and identity documents have been checked.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={edit.physicalDocsVerified}
                      onChange={(e) => setEdit({ ...edit, physicalDocsVerified: e.target.checked })}
                      className="h-5 w-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <TextInput
                        label="IIT ID"
                        maxLength={50}
                        disabled={iitLocked}
                        value={edit.iitId ?? ""}
                        placeholder="e.g. IIT-2026-0042"
                        onChange={(e) => setEdit({ ...edit, iitId: e.target.value })}
                        className="rounded-lg font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-gray-100 disabled:text-gray-500"
                      />
                      {iitLocked && (
                        <p className="-mt-2 text-xs text-amber-700">
                          Locked — an IIT ID cannot be changed once saved.
                        </p>
                      )}
                    </div>
                    <TextInput
                      label="Partner ID"
                      maxLength={50}
                      value={edit.partnerId ?? ""}
                      placeholder="e.g. UoW-88210"
                      onChange={(e) => setEdit({ ...edit, partnerId: e.target.value })}
                      className="rounded-lg font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={save.saving}
                    onClick={() => setEdit(null)}
                    className="rounded-lg px-4 py-2 text-sm font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={save.saving}
                    className="rounded-lg px-5 py-2 text-sm font-semibold transition active:scale-[0.98]"
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </FadeIn>
          )}

          {loading ? (
            <ListSkeleton count={4} />
          ) : !error && rows.length === 0 ? (
            <EmptyState title="No registrations yet" text="Enrolled applicants ready for document verification will appear here." />
          ) : !error && (
            <FadeIn>
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Reference</th>
                        <th className="px-5 py-3 font-semibold">Document Status</th>
                        <th className="px-5 py-3 font-semibold">IIT ID</th>
                        <th className="px-5 py-3 font-semibold">Partner ID</th>
                        <th className="px-5 py-3 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {rows.map((r) => {
                        const isEditing = edit?.applicationId === r.applicationId;
                        const isSaved = lastSavedRef === r.refNo;
                        return (
                          <tr
                            key={r.applicationId}
                            className={`transition-colors duration-200 ${
                              isEditing
                                ? "bg-indigo-50/70"
                                : isSaved
                                  ? "bg-emerald-50/40"
                                  : "hover:bg-gray-50/80"
                            }`}
                          >
                            <td className="px-5 py-3.5 font-mono text-sm font-bold text-slate-900">
                              {r.refNo}
                            </td>
                            <td className="px-5 py-3.5">
                              <StatusPill
                                tone={r.physicalDocsVerified ? "green" : "amber"}
                                dot
                                pulse={!r.physicalDocsVerified}
                              >
                                {r.physicalDocsVerified ? "Verified" : "Pending"}
                              </StatusPill>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-gray-800">
                              {r.iitId ?? <span className="text-gray-400">Not assigned</span>}
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-gray-800">
                              {r.partnerId ?? <span className="text-gray-400">Not assigned</span>}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => setEdit({ ...r })}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                                  isEditing
                                    ? "bg-brand text-white hover:bg-brand-dark"
                                    : "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                                }`}
                              >
                                {isEditing ? "Editing…" : "Edit"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </FadeIn>
          )}

          <PaginationBar page={page} pages={pages} total={data?.totalElements} onChange={setPage} />
        </>
      )}
    </div>
  );
}