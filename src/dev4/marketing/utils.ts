// Form checks and formatting of the marketing module. No network calls here.
import { MESSAGES } from "./constants";
import type {
    Campaign,
    CampaignForm,
    CampaignRequest,
    EventForm,
    EventRequest,
    MarketingEvent,
    MetricForm,
    MetricRequest,
} from "./types";

// "  " -> null, otherwise the trimmed text.
export function emptyToNull(text: string): string | null {
    const value = text.trim();
    return value === "" ? null : value;
}

// Today as yyyy-MM-dd in the computer's own time zone.
export function todayIso(now: Date = new Date()): string {
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

// ---------- Campaigns ----------

export const emptyCampaignForm = (): CampaignForm => ({
    code: "",
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    active: true,
});

export function toCampaignForm(c: Campaign): CampaignForm {
    return {
        code: c.code,
        name: c.name,
        description: c.description ?? "",
        startDate: c.startDate ?? "",
        endDate: c.endDate ?? "",
        active: c.active,
    };
}

// Returns the first problem as a message, or null when the form can be sent.
export function campaignProblem(form: CampaignForm, creating: boolean): string | null {
    if (creating && form.code.trim() === "") return MESSAGES.codeRequired;
    if (form.name.trim() === "") return MESSAGES.nameRequired;
    if (form.startDate && form.endDate && form.endDate < form.startDate) return MESSAGES.endBeforeStart;
    return null;
}

// The code is sent only when creating (it cannot be changed afterwards).
export function toCampaignRequest(form: CampaignForm, creating: boolean): CampaignRequest {
    const request: CampaignRequest = {
        name: form.name.trim(),
        description: emptyToNull(form.description),
        startDate: emptyToNull(form.startDate),
        endDate: emptyToNull(form.endDate),
        active: form.active,
    };
    if (creating) request.code = form.code.trim();
    return request;
}

// ---------- Events ----------

export const emptyEventForm = (): EventForm => ({
    name: "",
    eventDate: "",
    location: "",
    description: "",
    programmeCodes: "",
});

export function toEventForm(e: MarketingEvent): EventForm {
    return {
        name: e.name,
        eventDate: e.eventDate,
        location: e.location ?? "",
        description: e.description ?? "",
        programmeCodes: e.programmeCodes.join(", "),
    };
}

// "CS-BSC, SE-BENG ,, CS-BSC" -> ["CS-BSC", "SE-BENG"]
export function parseProgrammeCodes(text: string): string[] {
    const result: string[] = [];
    for (const part of text.split(",")) {
        const code = part.trim();
        if (code !== "" && !result.some((c) => c.toLowerCase() === code.toLowerCase())) result.push(code);
    }
    return result;
}

export function eventProblem(form: EventForm): string | null {
    if (form.name.trim() === "") return MESSAGES.nameRequired;
    if (form.eventDate === "") return MESSAGES.dateRequired;
    return null;
}

export function toEventRequest(form: EventForm): EventRequest {
    return {
        name: form.name.trim(),
        eventDate: form.eventDate,
        location: emptyToNull(form.location),
        description: emptyToNull(form.description),
        programmeCodes: parseProgrammeCodes(form.programmeCodes),
    };
}

// ---------- Spend and revenue ----------

export const emptyMetricForm = (today: string = todayIso()): MetricForm => ({
    recordedOn: today,
    spend: "",
    revenue: "",
    note: "",
});

// An empty box is allowed (it means 0). Otherwise: a number of 0 or more with at most 2 decimals.
export function isMoney(text: string): boolean {
    const value = text.trim();
    return value === "" || /^\d{1,10}(\.\d{1,2})?$/.test(value);
}

export function metricProblem(form: MetricForm): string | null {
    if (form.recordedOn === "") return MESSAGES.dateRequired;
    if (!isMoney(form.spend) || !isMoney(form.revenue)) return MESSAGES.moneyInvalid;
    return null;
}

export function toMetricRequest(form: MetricForm): MetricRequest {
    const number = (text: string) => (text.trim() === "" ? null : Number(text.trim()));
    return {
        recordedOn: form.recordedOn,
        spend: number(form.spend),
        revenue: number(form.revenue),
        note: emptyToNull(form.note),
    };
}

// ---------- Showing numbers ----------

const dash = "-";

export function formatMoney(value: number | null | undefined): string {
    if (value === null || value === undefined) return dash;
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercent(value: number | null | undefined): string {
    if (value === null || value === undefined) return dash;
    return `${value.toFixed(2)}%`;
}

export function formatCount(value: number | null | undefined): string {
    return value === null || value === undefined ? dash : String(value);
}

export function formatDateRange(start: string | null, end: string | null): string {
    if (!start && !end) return dash;
    return `${start ?? "?"} to ${end ?? "?"}`;
}

// The backend sends the time of registration as an ISO time; show the date part.
export function formatDay(iso: string): string {
    return iso.slice(0, 10);
}