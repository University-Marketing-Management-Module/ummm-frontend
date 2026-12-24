"use client";
// SCREEN: counsellor workload and reassign. API: /workload, /assignments.
// TODO: move state into hooks/, replace CSS module with Tailwind and shared components.
import { useCallback, useEffect, useState } from "react";
import FadeIn from "../components/FadeIn";
import { enquiryLabel, useEnquiryOptions } from "../hooks/useEnquiryOptions";
import ReassignPanel from "../components/ReassignPanel";
import SignInCard from "../components/SignInCard";
import {
  EmptyState, ErrorBox, ListSkeleton, PageHeader, Toast, explainError, useToast,
  type FriendlyError,
} from "../components/Ui";
import { HTTP_UNAUTHORIZED } from "../constants";
import s from "../groups.module.css";
import { signOut } from "../session";
import { staffName } from "../utils";
import { getWorkload } from "../api";
import type { Workload } from "../types";

/** Shows who holds which enquiries and lets the manager move them. */
export default function WorkloadPage() {
  const [rows, setRows] = useState<Workload[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [refNo, setRefNo] = useState("");
  const { toast, show } = useToast();
  const options = useEnquiryOptions();
  const [open, setOpen] = useState<number | null>(null); // which counsellor is expanded
  const [find, setFind] = useState("");

  const load = useCallback(async () => {
    try {
      setRows(await getWorkload());
      setError(null);
      setNeedsSignIn(false);
    } catch (e) {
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

  useEffect(() => { load(); }, [load]);

  return (
    <div className={s.shell}>
      <div className={s.page}>
        <Toast toast={toast} />
        <PageHeader active="workload" title="Workload"
          subtitle="See who is handling each enquiry and move one when needed." />

        {needsSignIn ? <SignInCard onDone={load} /> : (
          <div className={s.layout}>
            <section className={s.listCol}>
              <ErrorBox error={error} />
              <input className={s.input} placeholder="Find an enquiry by name or number"
                value={find} onChange={(e) => setFind(e.target.value)} />
              {loading ? <ListSkeleton /> : rows.length === 0 ? (
                <EmptyState title="No counsellors yet" text="Add members to a counsellor group first." />
              ) : rows.map((r) => (
                <article key={r.staffId} className={s.card}>
                  <div className={s.cardTop}>
                    <h3 className={s.cardTitle}>{staffName(rows, r.staffId)}</h3>
                    <span className={`${s.badge} ${s.badgeBlue}`}>{r.assignedCount} assigned</span>
                  </div>
                  <button type="button" className={`${s.btn} ${s.btnSm}`}
                    onClick={() => setOpen(open === r.staffId ? null : r.staffId)}>
                    {open === r.staffId ? "Hide enquiries" : "Show enquiries"}
                  </button>
                  {(open === r.staffId || find) && (
                    <FadeIn>
                      <ul className="mt-2 max-h-64 overflow-y-auto">
                        {r.enquiries
                          .filter((q) => `${enquiryLabel(q.refNo, options)} ${q.refNo}`.toLowerCase().includes(find.toLowerCase()))
                          .map((q) => (
                            <li key={q.refNo}>
                              <button type="button" title={q.refNo} onClick={() => setRefNo(q.refNo)}
                                className={`flex w-full justify-between rounded px-3 py-2 text-left text-sm transition ${
                                  refNo === q.refNo ? "bg-blue-100 font-medium" : "hover:bg-gray-100"}`}>
                                <span>{enquiryLabel(q.refNo, options)}</span>
                                <span className="text-gray-400">{new Date(q.assignedAt).toLocaleDateString()}</span>
                              </button>
                            </li>
                          ))}
                      </ul>
                    </FadeIn>
                  )}
                </article>
              ))}
            </section>

            <ReassignPanel rows={rows} refNo={refNo} onRefNoChange={setRefNo}
              onSaved={(message) => { show(message); load(); }} />
          </div>
        )}
      </div>
    </div>
  );
}