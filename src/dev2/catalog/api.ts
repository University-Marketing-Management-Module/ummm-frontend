import { api, buildQuery } from "@/shared/lib/api-client";
import type {
  CourseDetail,
  CourseDocument,
  CourseFee,
  CourseFullDetails,
  CourseIntake,
  PaymentStructure,
} from "./types";

// Fetches live programmes from IIT via GET /api/v1/courses.
export function searchCourses(query?: string): Promise<CourseDetail[]> {
  return api<CourseDetail[]>(`/courses${buildQuery({ q: query?.trim() })}`, { auth: false });
}

// Fetches one programme detail via GET /api/v1/courses/{id}.
export function getCourse(id: string): Promise<CourseDetail> {
  return api<CourseDetail>(`/courses/${encodeURIComponent(id)}`, { auth: false });
}

// Fetches mandatory and optional document requirements for a programme.
export function getCourseDocuments(id: string): Promise<CourseDocument[]> {
  return api<CourseDocument[]>(`/courses/${encodeURIComponent(id)}/documents`, { auth: false });
}

// Fetches fee breakdown items for a programme.
export function getCourseFees(id: string): Promise<CourseFee[]> {
  return api<CourseFee[]>(`/courses/${encodeURIComponent(id)}/fees`, { auth: false });
}

// Fetches payment structure options for a programme.
export function getCoursePaymentStructures(id: string): Promise<PaymentStructure[]> {
  return api<PaymentStructure[]>(`/courses/${encodeURIComponent(id)}/payment-structures`, { auth: false });
}

// Fetches intake dates and deadlines for a programme.
export function getCourseIntakes(id: string): Promise<CourseIntake[]> {
  return api<CourseIntake[]>(`/courses/${encodeURIComponent(id)}/intakes`, { auth: false });
}

// Loads a programme together with its documents, fees, payment options, and intakes in parallel.
export async function getCourseFullDetails(id: string): Promise<CourseFullDetails> {
  const [course, documents, fees, paymentStructures, intakes] = await Promise.all([
    getCourse(id),
    getCourseDocuments(id),
    getCourseFees(id),
    getCoursePaymentStructures(id),
    getCourseIntakes(id),
  ]);
  return { course, documents, fees, paymentStructures, intakes };
}
