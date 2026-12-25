"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Spinner } from "@/shared/components";
import CourseCard from "../components/CourseCard";
import FloatingCounsellorButton from "../components/FloatingCounsellorButton";
import LevelSelectorCards from "../components/LevelSelectorCards";
import { FEATURED_COURSES_LIMIT, PORTAL_MESSAGES } from "../constants";
import { useCourses } from "../hooks/useCatalog";

// Public portal home page with hero search, two-path CTA cards, and live featured programmes (FR-PORT-01, FR-PORT-02).
export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { data: courses, loading, error } = useCourses();

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : "/courses");
  }

  function handleLevelSelect(level: string) {
    router.push(level ? `/courses?level=${encodeURIComponent(level)}` : "/courses");
  }

  const featured = (courses ?? []).slice(0, FEATURED_COURSES_LIMIT);

  return (
    <div className="space-y-10 pb-16">
      <section className="overflow-hidden rounded-2xl bg-slate-900 px-6 py-10 text-white shadow-md sm:px-10">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            University Admissions Portal
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Find your programme and begin your enquiry in minutes
          </h1>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">
            Explore live courses, fees, payment options, and intakes without creating an account.
            Already know your path or prefer guidance? Choose how you would like to start.
          </p>

          <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search programmes (e.g. Computer Science, Software Engineering)..."
              aria-label="Search programmes"
              className="flex-1 rounded-lg border border-slate-700 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <Button type="submit" className="rounded-lg px-6 py-2.5">
              Search Programmes
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
            <Link
              href="/start"
              className="rounded-lg bg-white px-4 py-2 font-semibold text-slate-900 hover:bg-slate-100"
            >
              Start Enquiry
            </Link>
            <Link
              href="/courses"
              className="rounded-lg border border-slate-600 px-4 py-2 text-white hover:bg-slate-800"
            >
              Browse All Programmes
            </Link>
            <Link
              href="/enquiries/status"
              className="rounded-lg border border-slate-600 px-4 py-2 text-white hover:bg-slate-800"
            >
              Check Enquiry Status
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-gray-900">How would you like to start?</h2>
            <p className="text-sm text-gray-500">Pick the path that suits you best — no login required.</p>
          </div>
          <Link href="/start" className="text-xs font-semibold text-indigo-700 hover:underline">
            View full entry options
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div>
              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                Fastest path
              </span>
              <h3 className="mt-3 text-lg font-bold text-gray-900">I know the process</h3>
              <p className="mt-1 text-sm text-gray-600">
                Choose your programme, verify your contact details via OTP, submit your enquiry, and proceed straight to your application when ready.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/enquire?path=KNOW_PROCESS"
                className="inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Start Self-Service Enquiry
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-indigo-200 bg-white p-6 shadow-sm">
            <div>
              <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                Guided support
              </span>
              <h3 className="mt-3 text-lg font-bold text-gray-900">I need a counsellor</h3>
              <p className="mt-1 text-sm text-gray-600">
                Unsure about entry requirements, fees, or which course fits you? A dedicated counsellor will be automatically assigned to contact you.
              </p>
            </div>
            <div className="mt-5">
              <Link
                href="/enquire?path=NEED_COUNSELLOR"
                className="inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Talk to a Counsellor
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Browse by study level</h2>
          <p className="text-sm text-gray-500">Select a level to filter programmes live from our catalogue.</p>
        </div>
        <LevelSelectorCards selected="" onSelect={handleLevelSelect} />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Featured programmes</h2>
            <p className="text-sm text-gray-500">Read live from the university catalogue.</p>
          </div>
          <Link href="/courses" className="text-xs font-semibold text-indigo-700 hover:underline">
            View all programmes
          </Link>
        </div>

        {loading && <Spinner text="Loading live programmes..." />}

        {!loading && Boolean(error) && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
            <p className="font-semibold">{PORTAL_MESSAGES.catalogUnavailableTitle}</p>
            <p className="mt-1 text-amber-800">{PORTAL_MESSAGES.catalogUnavailableBody}</p>
            <Link
              href="/enquire?path=NEED_COUNSELLOR"
              className="mt-3 inline-flex rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Enquire Manually
            </Link>
          </div>
        )}

        {!loading && !error && featured.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {featured.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <FloatingCounsellorButton />
    </div>
  );
}
