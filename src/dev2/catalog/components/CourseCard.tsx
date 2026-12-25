import Link from "next/link";
import { Badge } from "@/shared/components";
import type { CourseDetail } from "../types";
import { formatStudyMode } from "../utils";

type Props = {
  course: CourseDetail;
  selected?: boolean;
  onSelect?: (course: CourseDetail) => void;
};

// Reusable programme card used on the home portal, catalogue search, and enquiry wizard.
export default function CourseCard({ course, selected, onSelect }: Props) {
  const modeTags = course.studyModes.map((mode) => (
    <Badge key={mode} tone="blue">{formatStudyMode(mode)}</Badge>
  ));

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(course)}
        aria-pressed={Boolean(selected)}
        className={`flex w-full flex-col rounded-xl border p-5 text-left shadow-sm transition ${
          selected
            ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200"
            : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="gray">{course.level}</Badge>
          {selected && <Badge tone="green">Selected</Badge>}
        </div>
        <h3 className="mt-2 text-base font-semibold text-gray-900">{course.name}</h3>
        <p className="mt-1 text-xs text-gray-500">
          {course.faculty} · {course.duration}
        </p>
        <p className="mt-2 line-clamp-2 text-sm text-gray-600">{course.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{modeTags}</div>
      </button>
    );
  }

  return (
    <article className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="gray">{course.level}</Badge>
        <span className="text-xs font-medium text-gray-400">{course.code}</span>
      </div>
      <h3 className="mt-2 text-lg font-semibold text-gray-900">{course.name}</h3>
      <p className="mt-1 text-xs text-gray-500">
        {course.faculty} · {course.duration}
      </p>
      <p className="mt-2 flex-1 text-sm text-gray-600">{course.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">{modeTags}</div>
      {course.branches.length > 0 && (
        <p className="mt-2 text-xs text-gray-500">Campuses: {course.branches.join(", ")}</p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
        <Link
          href={`/courses/${encodeURIComponent(course.id)}`}
          className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50"
        >
          View Details
        </Link>
        <Link
          href={`/enquire?courseId=${encodeURIComponent(course.id)}`}
          className="inline-flex items-center rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
        >
          Start Enquiry
        </Link>
      </div>
    </article>
  );
}
