import { FEE_TYPE_LABELS, STUDY_MODE_LABELS } from "./constants";
import type { CourseDetail } from "./types";

// Filters live programmes by level, branch, and free-text query (FR-PORT-02).
export function filterCourses(
  courses: CourseDetail[],
  options: { level?: string; branch?: string; query?: string },
): CourseDetail[] {
  const level = options.level?.trim().toLowerCase() ?? "";
  const branch = options.branch?.trim().toLowerCase() ?? "";
  const query = options.query?.trim().toLowerCase() ?? "";

  return courses.filter((course) => {
    if (level && !course.level.toLowerCase().includes(level)) return false;
    if (branch && !course.branches.some((b) => b.toLowerCase() === branch)) return false;
    if (query) {
      const haystack = [course.id, course.code, course.name, course.faculty, course.level, course.summary]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

// Extracts sorted unique campus/branch names from the loaded programme list.
export function extractBranches(courses: CourseDetail[]): string[] {
  const set = new Set<string>();
  for (const course of courses) {
    for (const branch of course.branches) {
      if (branch.trim()) set.add(branch.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

// Formats a fee amount with currency code for clear display (FR-PAY-04).
export function formatFeeAmount(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currency} ${formatted}`;
}

// Converts an internal study mode code (e.g. FULL_TIME) to a readable label.
export function formatStudyMode(mode: string): string {
  return STUDY_MODE_LABELS[mode] ?? mode.replace(/_/g, " ");
}

// Converts an internal fee type code (e.g. REGISTRATION_FEE) to a readable label.
export function formatFeeType(feeType: string): string {
  return FEE_TYPE_LABELS[feeType] ?? feeType.replace(/_/g, " ");
}

// Formats an ISO date string (YYYY-MM-DD) into a friendly display date.
export function formatIntakeDate(dateText: string): string {
  const parsed = new Date(`${dateText}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateText;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
