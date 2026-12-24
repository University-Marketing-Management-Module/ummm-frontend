import type { CourseRef, StaffUser } from "./types";

/** Sample data used only when NEXT_PUBLIC_USE_MOCK_DATA=true (before Dev2/Dev1 endpoints exist). */
export const MOCK_COURSES: CourseRef[] = [
  { courseId: "C1", courseCode: "CS101", courseName: "BSc Computer Science" },
  { courseId: "C2", courseCode: "SE102", courseName: "BSc Software Engineering" },
  { courseId: "C3", courseCode: "BM201", courseName: "BSc Business Management" },
  { courseId: "C4", courseCode: "EE301", courseName: "BEng Electrical Engineering" },
  { courseId: "C5", courseCode: "DS105", courseName: "BSc Data Science" },
];

export const MOCK_STAFF: StaffUser[] = [
  { id: 101, name: "Nimal Perera", email: "nimal@uni.lk" },
  { id: 102, name: "Kamal Silva", email: "kamal@uni.lk" },
  { id: 103, name: "Sunil Fernando", email: "sunil@uni.lk" },
  { id: 104, name: "Marketing Manager", email: "manager@uni.lk" },
];