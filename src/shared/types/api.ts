// Error shape returned by every backend endpoint (DEV01 GlobalExceptionHandler).
export interface ApiError {
  status: number;
  code: string;
  message: string;
  fields?: Record<string, string> | null;
}

// Standard list response of the backend (com.ummm.shared.response.PageResponse).
// page is 0-based, like the backend.
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
}

// Who is logged in. STAFF use the staff area, APPLICANT the applicant area.
export type UserType = "STAFF" | "APPLICANT";

// POST /auth/login response.
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  userType: UserType;
  roles: string[];
}