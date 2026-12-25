"use client";

import { useAsync } from "@/shared/hooks/useAsync";
import { getCourseFullDetails, searchCourses } from "../api";
import type { CourseDetail, CourseFullDetails } from "../types";

// Loads live programmes from the IIT catalog endpoint (FR-PORT-01, FR-PORT-02).
export function useCourses(query?: string) {
  return useAsync<CourseDetail[]>(() => searchCourses(query), [query ?? ""]);
}

// Loads a single programme together with its documents, fees, payment options, and intakes.
export function useCourseDetails(id: string) {
  return useAsync<CourseFullDetails>(() => getCourseFullDetails(id), [id]);
}
