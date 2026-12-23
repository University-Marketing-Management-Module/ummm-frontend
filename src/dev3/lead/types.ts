export type Lead = Record<string, unknown>;

export interface LeadFilters {
  mine?: boolean;
  stage?: string;
  priority?: string;
  year?: number;
  intake?: string;
}

export interface FollowUp {
  type: string;
  time: string;
  outcome: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
}
