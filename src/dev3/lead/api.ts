import { api } from "../../shared/lib/api-client";
import type { FollowUp, Lead, LeadFilters, PageResponse } from "./types";

export const leadApi = {
  getLeads(filters: LeadFilters = {}, token?: string) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) params.set(key, String(value));
    });

    const query = params.toString();
    return api<PageResponse<Lead>>(`/leads${query ? `?${query}` : ""}`, { token });
  },

  getLead(id: number, token?: string) {
    return api<Lead>(`/leads/${id}`, { token });
  },

  updateLead(id: number, data: Partial<Lead>, token?: string) {
    return api<Lead>(`/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
      token,
    });
  },

  getFollowUps(id: number, token?: string) {
    return api<FollowUp[]>(`/leads/${id}/follow-ups`, { token });
  },

  createFollowUp(id: number, followUp: FollowUp, token?: string) {
    return api<FollowUp>(`/leads/${id}/follow-ups`, {
      method: "POST",
      body: JSON.stringify(followUp),
      token,
    });
  },
};
