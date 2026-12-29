// Shapes match the backend DTOs in com.ummm.dev3.communication.dto.
export interface Message {
  id: number;
  messageId: string;
  recipient: string;
  subject: string | null;
  channel: string;
  status: "SENT" | "PENDING" | "FAILED";
  errorMessage: string | null;
  createdAt: string;
  sentAt: string | null;
}

export interface SendMessage {
  refNo: string;
  subject: string;
  messageBody: string;
}

export interface ReminderRule {
  code: string;
  waitingDays: number;
  enabled: boolean;
}

export interface EngagementReport {
  from: string;
  to: string;
  messagesSent: number;
  messagesFailed: number;
  deliveryRate: number;
  remindersSent: number;
  chatbotSessions: number;
  escalations: number;
}

export interface ChatReply {
  sessionId: string;
  reply: string;
  handedOver: boolean;
}
