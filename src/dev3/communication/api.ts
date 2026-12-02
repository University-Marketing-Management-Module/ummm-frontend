import { api } from "../../shared/lib/api-client";
import type {
  Message,
  ChatbotSession,
  ChatbotMessage,
  ReminderRule,
  EngagementReport,
  ApplicantOverview,
} from "./types";

export const communicationApi = {
  getMessages(token?: string) {
    return api<Message[]>("/messages", { token });
  },

  sendMessage(data: Record<string, unknown>, token?: string) {
    return api<Message>("/messages", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    });
  },

  retryMessage(id: number, token?: string) {
    return api<Message>(`/messages/${id}/retry`, {
      method: "POST",
      token,
    });
  },

  getReminderRules(token?: string) {
    return api<ReminderRule[]>("/admin/reminder-rules", { token });
  },

  updateReminderRules(data: ReminderRule[], token?: string) {
    return api<ReminderRule[]>("/admin/reminder-rules", {
      method: "PUT",
      body: JSON.stringify(data),
      token,
    });
  },

  getChatbotSessions(token?: string) {
    return api<ChatbotSession[]>("/chatbot/sessions", { token });
  },

  createChatbotSession(data: Record<string, unknown>) {
    return api<ChatbotSession>("/chatbot/sessions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  sendChatbotMessage(
    sessionId: number,
    data: ChatbotMessage,
  ) {
    return api<ChatbotMessage>(`/chatbot/sessions/${sessionId}/messages`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getEngagementReport(
    from: string,
    to: string,
    format: "json" | "xlsx" | "pdf" = "json",
    token?: string,
  ) {
    const params = new URLSearchParams({ from, to, format });
    return api<EngagementReport>(`/reports/engagement?${params}`, { token });
  },

  getApplicantOverview(token?: string) {
    return api<ApplicantOverview>("/me/overview", { token });
  },
};
