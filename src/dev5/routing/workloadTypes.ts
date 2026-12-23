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