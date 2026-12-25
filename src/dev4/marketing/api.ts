// Backend calls of the marketing module only. Screens reach them through hooks.
// All of these need a staff login (the api() wrapper adds the token by itself).
import { api } from "@/shared/lib/api-client";
import type {
    Campaign,
    CampaignRequest,
    EventRequest,
    MarketingDashboard,
    MarketingEvent,
    Metric,
    MetricKind,
    MetricRequest,
    Participant,
} from "./types";

const json = (method: string, body: unknown) => ({ method, body: JSON.stringify(body) });

// ---- Campaigns (CAMPAIGN_MANAGE) ----
export const getCampaigns = () => api<Campaign[]>("/campaigns");
export const createCampaign = (request: CampaignRequest) => api<Campaign>("/campaigns", json("POST", request));
export const updateCampaign = (id: number, request: CampaignRequest) =>
    api<Campaign>(`/campaigns/${id}`, json("PUT", request));

// ---- Events (EVENT_MANAGE) ----
export const getEvents = () => api<MarketingEvent[]>("/events");
export const createEvent = (request: EventRequest) => api<MarketingEvent>("/events", json("POST", request));
export const updateEvent = (id: number, request: EventRequest) =>
    api<MarketingEvent>(`/events/${id}`, json("PUT", request));

export const getParticipants = (eventId: number) => api<Participant[]>(`/events/${eventId}/participants`);
export const addParticipant = (eventId: number, refNo: string) =>
    api<Participant>(`/events/${eventId}/participants`, json("POST", { refNo }));
export const setAttendance = (eventId: number, refNo: string, attended: boolean) =>
    api<Participant>(`/events/${eventId}/participants/${encodeURIComponent(refNo)}`, json("PATCH", { attended }));

// ---- Spend and revenue of a campaign or an event ----
export const getMetrics = (kind: MetricKind, id: number) => api<Metric[]>(`/${kind}/${id}/metrics`);
export const addMetric = (kind: MetricKind, id: number, request: MetricRequest) =>
    api<Metric>(`/${kind}/${id}/metrics`, json("POST", request));

// ---- Dashboard (REPORT_VIEW) ----
export const getMarketingDashboard = () => api<MarketingDashboard>("/dashboard/marketing");