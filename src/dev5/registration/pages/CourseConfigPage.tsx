"use client";
// SCREEN: course configuration. API: /course-config, /course-config/iit-status
import { useState } from "react";
import { Button } from "@/shared/components";
import { fetchCatalogue } from "@/dev5/routing/api";
import FadeIn from "@/dev5/routing/components/FadeIn";
import SignInCard from "@/dev5/routing/components/SignInCard";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  StatusBanner,
  StatusPill,
  Toast,
  useToast,
} from "@/dev5/routing/components/Ui";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { useSubmit } from "@/dev5/routing/hooks/useSubmit";
import { authApi } from "@/dev5/routing/session";

interface Config {
  courseId: string;
  courseName: string;
  overrides: object;
  lastUpdated: string;
}
interface IitStatus {
  showBanner: boolean;
  reason: string | null;
}

const load = () =>
  Promise.all([
    authApi<Config[]>("/course-config"),
    authApi<IitStatus>("/course-config/iit-status"),
    fetchCatalogue(),
  ]);

/** Course configuration screen for managing per-course JSON overrides with live validation. */
export default function CourseConfigPage() {
  const { data, loading, needsSignIn, error, reload } = useProtectedData(load);
  const save = useSubmit();
  const { toast, show, dismiss } = useToast();
  const [courseId, setCourseId] = useState("");
  const [text, setText] = useState("{}");
  const [configs, status, courses] = data ?? [[], null, []];

  let parsed: object | null = null;
  let jsonState: "empty" | "valid" | "invalid" = "empty";
  let jsonError = "";
  try {
    const value = JSON.parse(text);
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (Object.keys(value).length > 0) {
        parsed = value;
        jsonState = "valid";
      } else {
        jsonState = "empty";
      }
    } else {
      jsonState = "invalid";
      jsonError = "Overrides must be a JSON object (e.g. { \"fee\": 1000 }).";
    }
  } catch (err) {
    jsonState = "invalid";
    jsonError = err instanceof Error ? err.message : "Invalid JSON syntax.";
  }

  function pick(id: string) {
    setCourseId(id);
    setText(JSON.stringify(configs.find((c) => c.courseId === id)?.overrides ?? {}, null, 2));
  }

  function formatJson() {
    try {
      setText(JSON.stringify(JSON.parse(text), null, 2));
    } catch {
      /* keep current text so user can fix syntax */
    }
  }

  const submit = () =>
    save.run(async () => {
      const courseName = courses.find((c) => c.courseId === courseId)?.courseName ?? courseId;
      await authApi(`/course-config/${encodeURIComponent(courseId)}`, {
        method: "PUT",
        body: JSON.stringify({ overrides: parsed }),
      });
      show(`Overrides saved for ${courseName}`);
      reload();
    });

  return (
    <div className="space-y-6 pb-16">
      <Toast toast={toast} onDismiss={dismiss} />

      <PageHeader
        active="config"
        title="Course Config"
        subtitle="Manage local override settings for programmes synced from the university catalogue."
        summary={
          !needsSignIn && !loading && !error ? (
            <>
              <HeaderStat label="Configured" value={configs.length} tone="indigo" />
              <HeaderStat
                label="IIT Service"
                value={status?.showBanner ? "Degraded" : "Healthy"}
                tone={status?.showBanner ? "amber" : "green"}
              />
            </>
          ) : undefined
        }
      />

      {needsSignIn || save.needsSignIn ? (
        <SignInCard onDone={() => { save.signedIn(); reload(); }} />
      ) : (
        <FadeIn className="space-y-6">
          {status?.showBanner && (
            <StatusBanner tone="warning" title="IIT course service issue detected">
              The live course service reported a recent failure: {status.reason ?? "Unknown reason"}. Saved overrides remain active.
            </StatusBanner>
          )}

          <ErrorBox error={error} />
          <ErrorBox error={save.error} />

          {loading ? (
            <ListSkeleton count={3} />
          ) : (
            <div className="grid gap-6 lg:grid-cols-5">
              {/* Left: existing configured courses */}
              <section className="space-y-3 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-gray-900">Saved Overrides</h2>
                  <StatusPill tone="indigo">{configs.length} courses</StatusPill>
                </div>

                {configs.length === 0 ? (
                  <EmptyState
                    title="No overrides yet"
                    text="Choose a course on the right to add your first override setting."
                  />
                ) : (
                  <ul className="space-y-2.5">
                    {configs.map((c) => {
                      const active = courseId === c.courseId;
                      return (
                        <li key={c.courseId}>
                          <button
                            type="button"
                            onClick={() => pick(c.courseId)}
                            className={`w-full rounded-xl border p-4 text-left shadow-sm transition-all duration-200 ${
                              active
                                ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200"
                                : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-gray-900">{c.courseName}</p>
                              {active && <StatusPill tone="indigo">Editing</StatusPill>}
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                              Updated {new Date(c.lastUpdated).toLocaleString()}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Right: override editor */}
              <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-7 lg:col-span-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                      Override Editor
                    </span>
                    <h2 className="mt-0.5 text-lg font-bold text-gray-900">Edit Course Overrides</h2>
                  </div>
                  <StatusPill
                    tone={jsonState === "valid" ? "green" : jsonState === "invalid" ? "red" : "amber"}
                    dot
                  >
                    {jsonState === "valid"
                      ? "Valid JSON"
                      : jsonState === "invalid"
                        ? "Invalid JSON"
                        : "Add at least 1 key"}
                  </StatusPill>
                </div>

                <div className="mt-5 space-y-4">
                  <label className="block text-xs font-semibold text-gray-700">
                    Programme
                    <select
                      aria-label="Course"
                      value={courseId}
                      onChange={(e) => pick(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-gray-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    >
                      <option value="">Choose a course…</option>
                      {courses.map((c) => (
                        <option key={c.courseId} value={c.courseId}>
                          {c.courseName}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label htmlFor="course-overrides" className="text-xs font-semibold text-gray-700">
                        Overrides (JSON)
                      </label>
                      <button
                        type="button"
                        onClick={formatJson}
                        disabled={jsonState === "invalid"}
                        className="text-xs font-semibold text-indigo-700 transition hover:underline disabled:opacity-40"
                      >
                        Format JSON
                      </button>
                    </div>
                    <textarea
                      id="course-overrides"
                      aria-label="Overrides (JSON)"
                      rows={10}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className={`w-full rounded-xl border p-3.5 font-mono text-sm transition focus:outline-none focus:ring-2 ${
                        jsonState === "invalid"
                          ? "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200"
                          : "border-gray-300 bg-slate-50/60 focus:border-indigo-500 focus:bg-white focus:ring-indigo-200"
                      }`}
                    />
                    {jsonError && <p className="mt-1.5 text-xs font-medium text-red-600">{jsonError}</p>}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-500">
                    {!courseId
                      ? "Select a programme to enable saving."
                      : !parsed
                        ? "Enter a valid non-empty JSON object."
                        : "Ready to save changes."}
                  </p>
                  <Button
                    type="button"
                    onClick={() => void submit()}
                    loading={save.saving}
                    disabled={!courseId || !parsed}
                    className="rounded-lg px-5 py-2 text-sm font-semibold transition active:scale-[0.98]"
                  >
                    Save Overrides
                  </Button>
                </div>
              </section>
            </div>
          )}
        </FadeIn>
      )}
    </div>
  );
}