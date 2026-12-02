export interface OfferTemplate {
  id: number;
  name: string;
  content?: string;
}

export interface Offer {
  applicationId: number;
  templateId?: number;
  status?: string;
  [key: string]: unknown;
}

export interface OfferReviewItem {
  applicationId: number;
  [key: string]: unknown;
}
