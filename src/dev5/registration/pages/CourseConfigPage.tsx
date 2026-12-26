"use client";
// SCREEN: course configuration. API: /course-config, /course-config/iit-status
import { useState } from "react";
import { Button, ErrorMessage, Spinner } from "@/shared/components";
import { fetchCatalogue } from "@/dev5/routing/api";
import FadeIn from "@/dev5/routing/components/FadeIn";
import SignInCard from "@/dev5/routing/components/SignInCard";
import { PageHeader } from "@/dev5/routing/components/Ui";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { useSubmit } from "@/dev5/routing/hooks/useSubmit";
import { authApi } from "@/dev5/routing/session";

interface Config { courseId: string; courseName: string; overrides: object; lastUpdated: string }
interface IitStatus { showBanner: boolean; reason: string | null }

// Load everything together (outside the component, so it stays stable)
const load = () => Promise.all([
  authApi<Config[]>("/course-config"),
  authApi<IitStatus>("/course-config/iit-status"),
  fetchCatalogue(),
]);

export default function CourseConfigPage() {
  const { data, loading, needsSignIn, error, reload } = useProtectedData(load);
  const save = useSubmit();
  const [courseId, setCourseId] = useState("");
  const [text, setText] = useState("{}");
  const [configs, status, courses] = data ?? [[], null, []];

  // Save is allowed only for a JSON object with at least one setting
  let parsed: object | null = null;
  try {
    const value = JSON.parse(text);
    if (value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length) parsed = value;
  } catch { /* still typing */ }

  // Show the saved settings for the chosen course
  function pick(id: string) {
    setCourseId(id);
    setText(JSON.stringify(configs.find((c) => c.courseId === id)?.overrides ?? {}, null, 2));
  }
  const submit = () => save.run(async () => {
    await authApi(`/course-config/${encodeURIComponent(courseId)}`, {
      method: "PUT", body: JSON.stringify({ overrides: parsed }),
    });
    reload();
  });

  return (
    <div>
      <PageHeader active="config" title="Course Config" subtitle="Override settings for a course." />
      {needsSignIn || save.needsSignIn ? <SignInCard onDone={() => { save.signedIn(); reload(); }} /> : (
        <FadeIn>
          <div className="mx-auto max-w-2xl">
            {status?.showBanner && (
              <p role="alert" className="mb-4 rounded bg-yellow-50 p-3 text-sm text-yellow-800">
                The IIT course service failed recently: {status.reason}
              </p>
            )}
            <ErrorMessage error={error} />
            <ErrorMessage error={save.error} />
            {loading ? <Spinner /> : (
              <>
                <select aria-label="Course" value={courseId} onChange={(e) => pick(e.target.value)}
                  className="mb-3 w-full rounded border border-gray-300 px-3 py-2 text-sm">
                  <option value="">Choose a course</option>
                  {courses.map((c) => <option key={c.courseId} value={c.courseId}>{c.courseName}</option>)}
                </select>
                <textarea aria-label="Overrides (JSON)" rows={8} value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="mb-3 w-full rounded border border-gray-300 p-3 font-mono text-sm focus:ring-2" />
                <Button onClick={submit} loading={save.saving} disabled={!courseId || !parsed}>Save</Button>
                {/* Courses that already have overrides */}
                <ul className="mt-6 space-y-2">
                  {configs.map((c) => (
                    <li key={c.courseId}>
                      <button onClick={() => pick(c.courseId)}
                        className="w-full rounded-lg border border-gray-200 p-3 text-left text-sm transition hover:shadow-md">
                        <strong>{c.courseName}</strong> · updated {new Date(c.lastUpdated).toLocaleString()}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </FadeIn>
      )}
    </div>
  );
}