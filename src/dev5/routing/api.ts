// All Dev5 routing backend calls.
import { PAGE_SIZE, TOKEN_KEY } from "./constants";
import { filterParams } from "./utils";
import { MOCK_COURSES, MOCK_STAFF } from "./mock";
import { authApi as api } from "./session";
import type {
  CounsellorGroup, CounsellorGroupInput, CourseGroup, CourseGroupInput, CourseRef, StaffUser,
  Flag, FlagDecision, FlagPage, FlagStatus, HistoryEntry, Workload,
  EnquiryFilters, ManagerEnquiryPage, RejectionInput,
} from "./types";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";

/** Turns {message, fields} errors from the API into one readable line. */
export function errMsg(e: unknown): string {
  const x = e as { message?: string; fields?: Record<string, string> };
  const fields = x?.fields && Object.keys(x.fields).length ? " (" + Object.values(x.fields).join(", ") + ")" : "";
  return (x?.message ?? "Something went wrong") + fields;
}

/** All courses from the university catalogue: Dev2's GET /courses (live from IIT). */
export async function fetchCatalogue(): Promise<CourseRef[]> {
  if (USE_MOCK) return MOCK_COURSES;
  const raw: any = await api<any>("/courses");
  const list: any[] = Array.isArray(raw) ? raw : raw?.content ?? [];
  return list.map((c) => ({
    courseId: String(c.id ?? c.courseId),
    courseCode: c.code ?? c.courseCode ?? "",
    courseName: c.name ?? c.courseName ?? c.title ?? "",
  }));
}

/** All staff accounts: Dev1's GET /admin/staff. */
export async function fetchStaff(): Promise<StaffUser[]> {
  if (USE_MOCK) return MOCK_STAFF;
  const raw: any = await api<any>("/admin/staff");
  const list: any[] = Array.isArray(raw) ? raw : raw?.content ?? [];
  return list.map((s) => ({
    id: Number(s.id),
    name: s.fullName ?? s.name ?? s.username ?? s.email ?? `Staff ${s.id}`,
    email: s.email,
  }));
}

// ----- course groups (our endpoints) -----
export const listCourseGroups = () => api<CourseGroup[]>("/course-groups");
export const createCourseGroup = (b: CourseGroupInput) => api<CourseGroup>("/course-groups", { method: "POST", body: JSON.stringify(b) });
export const updateCourseGroup = (id: number, b: CourseGroupInput) => api<CourseGroup>(`/course-groups/${id}`, { method: "PUT", body: JSON.stringify(b) });
export const deleteCourseGroup = (id: number) => api<void>(`/course-groups/${id}`, { method: "DELETE" });

// ----- counsellor groups (our endpoints) -----
export const listCounsellorGroups = () => api<CounsellorGroup[]>("/counsellor-groups");
export const createCounsellorGroup = (b: CounsellorGroupInput) => api<CounsellorGroup>("/counsellor-groups", { method: "POST", body: JSON.stringify(b) });
export const updateCounsellorGroup = (id: number, b: CounsellorGroupInput) => api<CounsellorGroup>(`/counsellor-groups/${id}`, { method: "PUT", body: JSON.stringify(b) });

// ----- workload -----
export const getWorkload = () => api<Workload[]>("/workload");

export const getHistory = (refNo: string) =>
  api<HistoryEntry[]>(`/assignments/${encodeURIComponent(refNo)}/history`);

export const reassign = (refNo: string, counsellorId: number, reason: string) =>
  api<void>(`/assignments/${encodeURIComponent(refNo)}`, {
    method: "PUT",
    body: JSON.stringify({ counsellorId, reason }),
  });

// ----- flags -----
export const listFlags = (status: FlagStatus, page: number) =>
  api<FlagPage>(`/flags?status=${status}&page=${page}&size=${PAGE_SIZE}`);

export const reviewFlag = (id: number, decision: FlagDecision, note: string) =>
  api<Flag>(`/flags/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ decision, note: note.trim() || null }),
  });

// ----- manager enquiry list -----
export function listManagerEnquiries(filters: EnquiryFilters, page: number) {
  const query = filterParams(filters);
  query.set("page", String(page));
  query.set("size", String(PAGE_SIZE));
  return api<ManagerEnquiryPage>(`/manager/enquiries?${query}`);
}

// api() can only read JSON, so this file download has to use fetch itself.
export async function exportEnquiriesCsv(filters: EnquiryFilters): Promise<Blob> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";
  const res = await fetch(`${base}/manager/enquiries/export.csv?${filterParams(filters)}`, {
    headers: { Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY) ?? ""}` },
  });
  if (!res.ok) throw { status: res.status, message: "Could not export the list." };
  return res.blob();
}

// ----- rejection -----
export const rejectRecord = (input: RejectionInput) =>
  api<void>("/rejections", { method: "POST", body: JSON.stringify(input) });