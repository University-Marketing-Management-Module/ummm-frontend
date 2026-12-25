"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Button, Select, Spinner, TextInput } from "@/shared/components";
import CourseCard from "../components/CourseCard";
import FloatingCounsellorButton from "../components/FloatingCounsellorButton";
import LevelSelectorCards from "../components/LevelSelectorCards";
import { PORTAL_MESSAGES } from "../constants";
import { useCourses } from "../hooks/useCatalog";
import { extractBranches, filterCourses } from "../utils";

function CoursesPageInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [level, setLevel] = useState(searchParams.get("level") ?? "");
  const [branch, setBranch] = useState("");

  const { data: courses, loading, error, reload } = useCourses();

  const branches = useMemo(() => extractBranches(courses ?? []), [courses]);
  const filtered = useMemo(
    () => filterCourses(courses ?? [], { level, branch, query }),
    [courses, level, branch, query],
  );

  function resetFilters() {
    setQuery("");
    setLevel("");
    setBranch("");
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Programme Catalogue
        </span>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Find the right programme for you</h1>
        <p className="mt-1 text-sm text-gray-500">
          All programme details, fees, documents, and intakes are fetched live. {PORTAL_MESSAGES.requirementsNote}
        </p>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Step 1: What would you like to study?
          </p>
          <LevelSelectorCards selected={level} onSelect={setLevel} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <TextInput
              label="Search by keyword"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. Computer Science, Data Science, AI..."
            />
          </div>
          <Select
            label="Campus / branch"
            value={branch}
            onChange={(event) => setBranch(event.target.value)}
            placeholder="All campuses"
            options={branches.map((b) => ({ value: b, label: b }))}
          />
        </div>

        {(query || level || branch) && (
          <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-600">
            <span>
              Showing {filtered.length} of {(courses ?? []).length} programmes
            </span>
            <Button type="button" variant="secondary" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {loading && <Spinner text="Fetching live programmes..." />}

      {!loading && Boolean(error) && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900 shadow-sm">
          <h2 className="text-base font-semibold">{PORTAL_MESSAGES.catalogUnavailableTitle}</h2>
          <p className="mt-1">{PORTAL_MESSAGES.catalogUnavailableBody}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={reload}>
              Retry
            </Button>
            <Link
              href="/enquire?iitFallback=true"
              className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              Start Enquiry Manually
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600 shadow-sm">
          <p>{PORTAL_MESSAGES.noMatches}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Button type="button" variant="secondary" onClick={resetFilters}>
              Show all programmes
            </Button>
            <Link
              href="/enquire"
              className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              Enquire Anyway
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      <FloatingCounsellorButton />
    </div>
  );
}

// Live programme search and filtering screen wrapped in Suspense for Next.js search params (FR-PORT-01, FR-PORT-02).
export default function CoursesPage() {
  return (
    <Suspense fallback={<Spinner text="Loading programme catalogue..." />}>
      <CoursesPageInner />
    </Suspense>
  );
}
