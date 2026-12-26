"use client";
// SCREEN: Registration Department. PAY-06.
// API: GET /registration (list), PATCH /registration/{applicationId} (update)
import { useCallback, useState } from "react";
import { Button, ErrorMessage, Spinner, Table, TextInput, type Column } from "@/shared/components";
import FadeIn from "@/dev5/routing/components/FadeIn";
import SignInCard from "@/dev5/routing/components/SignInCard";
import { PageHeader } from "@/dev5/routing/components/Ui";
import { PAGE_SIZE } from "@/dev5/routing/constants";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { useSubmit } from "@/dev5/routing/hooks/useSubmit";
import { pageCount } from "@/dev5/routing/paging";
import { authApi } from "@/dev5/routing/session";

// One registration, as the backend sends it
interface Row {
  applicationId: number; refNo: string; physicalDocsVerified: boolean;
  iitId: string | null; partnerId: string | null;
}

export default function RegistrationPage() {
  const [page, setPage] = useState(0); // first page is 0

  // Reloads only when the page number changes
  const loader = useCallback(
    () => authApi<{ content: Row[]; totalElements: number }>(`/registration?page=${page}&size=${PAGE_SIZE}`),
    [page],
  );
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);
  const save = useSubmit();

  const [edit, setEdit] = useState<Row | null>(null); // the row in the edit form
  const pages = pageCount(data?.totalElements ?? 0, PAGE_SIZE);
  // An IIT ID can't be changed once saved, so lock the box
  const iitLocked = !!data?.content.find((r) => r.applicationId === edit?.applicationId)?.iitId;

  // Send the edited values, close the form and refresh the list
  const submit = (row: Row) => save.run(async () => {
    await authApi(`/registration/${row.applicationId}`, {
      method: "PATCH",
      body: JSON.stringify({
        physicalDocsVerified: row.physicalDocsVerified, iitId: row.iitId, partnerId: row.partnerId,
      }),
    });
    setEdit(null);
    reload();
  });

  // Table columns; "-" means not entered yet
  const columns: Column<Row>[] = [
    { header: "Reference", render: (r) => r.refNo },
    { header: "Documents", render: (r) => (r.physicalDocsVerified ? "✓ Verified" : "Pending") },
    { header: "IIT ID", render: (r) => r.iitId ?? "-" },
    { header: "Partner ID", render: (r) => r.partnerId ?? "-" },
    { header: "", render: (r) => <Button variant="secondary" onClick={() => setEdit(r)}>Edit</Button> },
  ];

  return (
    <div>
      <PageHeader active="registration" title="Registration" subtitle="Verify documents and record student IDs." />

      {/* Ask to sign in if loading or saving found an expired session */}
      {needsSignIn || save.needsSignIn ? <SignInCard onDone={() => { save.signedIn(); reload(); }} /> : (
        <>
          <ErrorMessage error={error} />
          <ErrorMessage error={save.error} />

          {/* Edit form; the key replays the fade for each new row */}
          {edit && (
            <FadeIn key={edit.applicationId}>
              <form onSubmit={(e) => { e.preventDefault(); submit(edit); }}
                className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="mb-3 font-semibold">{edit.refNo}</p>
                <label className="mb-3 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={edit.physicalDocsVerified}
                    onChange={(e) => setEdit({ ...edit, physicalDocsVerified: e.target.checked })} />
                  Physical documents verified
                </label>
                <TextInput label="IIT ID" maxLength={50} disabled={iitLocked} value={edit.iitId ?? ""}
                  onChange={(e) => setEdit({ ...edit, iitId: e.target.value })} />
                <TextInput label="Partner ID" maxLength={50} value={edit.partnerId ?? ""}
                  onChange={(e) => setEdit({ ...edit, partnerId: e.target.value })} />
                <div className="flex gap-2">
                  <Button type="submit" loading={save.saving}>Save</Button>
                  <Button type="button" variant="secondary" onClick={() => setEdit(null)}>Cancel</Button>
                </div>
              </form>
            </FadeIn>
          )}

          {/* Spinner while loading, then the list */}
          {loading ? <Spinner /> : !error && (
            <Table columns={columns} rows={data?.content ?? []} rowKey={(r) => String(r.applicationId)}
              empty="No registrations yet." />
          )}

          {/* Paging, only when needed */}
          {pages > 1 && (
            <div className="mt-4 flex items-center gap-3 text-sm">
              <Button variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
              <span>Page {page + 1} of {pages}</span>
              <Button variant="secondary" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}