// Data shapes of the marketing module (docs/API_CONTRACT.md). Dates are "yyyy-MM-dd" texts.
// Money and percentages come as numbers; null means "cannot be worked out yet" and is shown as "-".

export interface Campaign {
    id: number;
    code: string;
    name: string;
    description: string | null;
    startDate: string | null;
    endDate: string | null;
    active: boolean;
}

// code is sent only when creating. A campaign code cannot be changed later.
export interface CampaignRequest {
    code?: string;
    name: string;
    description: string | null;
    startDate: string | null;
    endDate: string | null;
    active?: boolean;
}

export interface MarketingEvent {
    id: number;
    name: string;
    eventDate: string;
    location: string | null;
    description: string | null;
    programmeCodes: string[];
    registeredCount: number;
    attendedCount: number;
}

export interface EventRequest {
    name: string;
    eventDate: string;
    location: string | null;
    description: string | null;
    programmeCodes: string[];
}

export interface Participant {
    refNo: string;
    attended: boolean;
    registeredAt: string;
}

export interface Metric {
    id: number;
    recordedOn: string;
    spend: number;
    revenue: number;
    note: string | null;
}

export interface MetricRequest {
    recordedOn: string;
    spend: number | null;
    revenue: number | null;
    note: string | null;
}

// Metrics belong to a campaign or to an event (the URL part of the backend).
export type MetricKind = "campaigns" | "events";

export interface CampaignRow {
    id: number;
    code: string;
    name: string;
    active: boolean;
    spend: number | null;
    revenue: number | null;
    roi: number | null;
    leads: number | null;
    costPerLead: number | null;
}

export interface EventRow {
    id: number;
    name: string;
    eventDate: string;
    spend: number | null;
    revenue: number | null;
    roi: number | null;
    registeredCount: number;
    attendedCount: number;
}

export interface MarketingDashboard {
    campaigns: CampaignRow[];
    events: EventRow[];
    leadsAreDemo: boolean;
}

// Text boxes of the forms (everything is text until it is sent).
export interface CampaignForm {
    code: string;
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    active: boolean;
}

export interface EventForm {
    name: string;
    eventDate: string;
    location: string;
    description: string;
    programmeCodes: string; // comma separated, for example "CS-BSC, SE-BENG"
}

export interface MetricForm {
    recordedOn: string;
    spend: string;
    revenue: string;
    note: string;
}