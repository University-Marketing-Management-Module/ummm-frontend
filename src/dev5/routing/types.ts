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