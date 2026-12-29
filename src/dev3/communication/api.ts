import { api, buildQuery } from "@/shared/lib/api-client";
import type { PageResponse } from "@/shared/types/api";
import { authApi } from "@/dev5/routing/session";
import type { ChatReply, EngagementReport, Message, ReminderRule, SendMessage } from "./types";

export const MESSAGE_PAGE_SIZE = 20;

// Staff calls use authApi (the staff sign-in used by the other staff pages). Chat calls are public.
export const communicationApi = {
  getMessages(status: string, referenceNumber: string, page: number) {
    return authApi<PageResponse<Message>>(
      "/messages" + buildQuery({ status, referenceNumber, page, size: MESSAGE_PAGE_SIZE }),
    );
  },

  sendMessage(data: SendMessage) {
    return authApi<Message>("/messages", { method: "POST", body: JSON.stringify(data) });
  },

  retryMessage(id: number) {
    return authApi<Message>(`/messages/${id}/retry`, { method: "POST" });
  },

  getReminderRules() {
    return authApi<ReminderRule[]>("/admin/reminder-rules");
  },

  updateReminderRules(rules: ReminderRule[]) {
    return authApi<ReminderRule[]>("/admin/reminder-rules", { method: "PUT", body: JSON.stringify(rules) });
  },

  getEngagementReport(from: string, to: string) {
    return authApi<EngagementReport>("/reports/engagement" + buildQuery({ from, to }));
  },

  startChat() {
    return api<ChatReply>("/chatbot/sessions", { method: "POST", auth: false });
  },

  sendChatMessage(sessionId: string, message: string) {
    return api<ChatReply>(`/chatbot/sessions/${sessionId}/messages`, {
      method: "POST",
      body: JSON.stringify({ message }),
      auth: false,
    });
  },
};
