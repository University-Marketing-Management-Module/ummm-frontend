export interface Message {
  id: number;
  to?: string;
  channel?: string;
  status?: "Sent" | "Pending" | "Failed";
  templateCode?: string;
  createdAt?: string;
}

export interface ChatbotSession {
  id: number;
  status?: string;
  handoverReason?: string;
  createdAt?: string;
}

export interface ChatbotMessage {
  content: string;
  sender?: string;
}

export interface ReminderRule {
  id?: number;
  name?: string;
  waitingPeriod?: number;
  enabled?: boolean;
}

export interface EngagementReport {
  [key: string]: unknown;
}

export interface ApplicantOverview {
  [key: string]: unknown;
}
