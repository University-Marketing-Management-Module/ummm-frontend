import type { FLAG_STATUS_LABELS, REJECTION_TYPES } from "./constants";

/** A course as stored in a group (copied from the catalogue). */
export interface CourseRef { courseId: string; courseCode?: string; courseName?: string }

export interface CourseGroup { id: number; name: string; active: boolean; courses: CourseRef[] }
export interface CourseGroupInput { name: string; active?: boolean; courses?: CourseRef[] }

export interface CourseGroupLink { id: number; name: string }
export type MemberRole = "COUNSELLOR" | "MARKETING_OFFICER";
export interface Member { id: number; staffId: number; displayName: string | null; memberRole: MemberRole; active: boolean; currentEnquiryCount: number }

export interface CounsellorGroup {
  id: number; name: string; active: boolean;
  courseGroups: CourseGroupLink[]; directCourses: CourseRef[]; members: Member[];
}
export interface MemberInput { staffId: number; displayName?: string; memberRole?: MemberRole }
export interface CounsellorGroupInput {
  name: string; active?: boolean;
  courseGroupIds?: number[]; directCourses?: CourseRef[]; members?: MemberInput[];
}

/** A staff account from Dev1's staff list. */
export interface StaffUser { id: number; name: string; email?: string }

// ----- workload -----
export interface AssignedEnquiry {
  refNo: string;
  assignmentType: "AUTOMATIC" | "MANUAL";
  assignedBy: string;
  assignedAt: string;
}

export interface Workload {
  staffId: number;
  displayName: string | null;
  memberRole: string;
  currentEnquiryCount: number;
  assignedCount: number;
  enquiries: AssignedEnquiry[];
}

export interface HistoryEntry {
  id: number;
  oldCounsellorId: number | null;
  newCounsellorId: number;
  changedBy: string;
  reason: string | null;
  createdAt: string;
}

// ----- flags -----
export type FlagStatus = keyof typeof FLAG_STATUS_LABELS;
export type FlagDecision = Exclude<FlagStatus, "OPEN">;

export interface Flag {
  id: number;
  refNo: string;
  otherRefNo: string;
  reason: string;
  status: FlagStatus;
  reviewedBy: string | null;
  createdAt: string;
}

export interface FlagPage {
  content: Flag[];
  totalElements: number;
}

// ----- manager enquiry list -----
export interface ManagerEnquiry {
  refNo: string; status: string; entryPath: string | null;
  programme: string | null; source: string | null;
  firstName: string; lastName: string | null;
}
export interface ManagerEnquiryPage { content: ManagerEnquiry[]; totalElements: number }
export interface EnquiryFilters {
  source: string; programme: string; entryPath: string;
  status: string; year: string; intake: string;
}

// ----- rejection -----
export type RejectionType = (typeof REJECTION_TYPES)[number]["value"];
export interface RejectionInput { entityType: RejectionType; refNo: string; reason: string }