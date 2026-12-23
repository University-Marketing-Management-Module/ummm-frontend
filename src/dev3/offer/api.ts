import { api } from "../../shared/lib/api-client";
import type { Offer, OfferReviewItem, OfferTemplate } from "./types";

export const offerApi = {
  getReviewQueue(token?: string) {
    return api<OfferReviewItem[]>("/offers/review-queue", { token });
  },

  issueOffer(data: { applicationId: number; templateId: number }, token?: string) {
    return api<Offer>("/offers", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    });
  },

  getOffer(applicationId: number, token?: string) {
    return api<Offer>(`/offers/${applicationId}`, { token });
  },

  getTemplates(token?: string) {
    return api<OfferTemplate[]>("/offer-templates", { token });
  },

  createTemplate(data: OfferTemplate, token?: string) {
    return api<OfferTemplate>("/offer-templates", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    });
  },

  updateTemplate(id: number, data: Partial<OfferTemplate>, token?: string) {
    return api<OfferTemplate>(`/offer-templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      token,
    });
  },
};
