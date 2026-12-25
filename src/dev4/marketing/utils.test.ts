import { describe, expect, it } from "vitest";
import {
  campaignProblem,
  emptyCampaignForm,
  emptyMetricForm,
  eventProblem,
  formatCount,
  formatDateRange,
  formatMoney,
  formatPercent,
  isMoney,
  metricProblem,
  parseProgrammeCodes,
  todayIso,
  toCampaignRequest,
  toEventRequest,
  toMetricRequest,
} from "./utils";

describe("campaign form", () => {
  it("needs a code only when creating", () => {
    const form = { ...emptyCampaignForm(), name: "Open day" };
    expect(campaignProblem(form, true)).toMatch(/tracking code/);
    expect(campaignProblem(form, false)).toBeNull();
  });
  it("needs a name", () => {
    expect(campaignProblem({ ...emptyCampaignForm(), code: "OPEN-DAY" }, true)).toMatch(/name/);
  });
  it("rejects an end date before the start date", () => {
    const form = { ...emptyCampaignForm(), code: "A1", name: "X", startDate: "2027-02-01", endDate: "2027-01-01" };
    expect(campaignProblem(form, true)).toMatch(/end date/);
  });
  it("sends the code only when creating and empty boxes as null", () => {
    const form = { ...emptyCampaignForm(), code: " OPEN-DAY-2027 ", name: " Open day ", startDate: "2027-01-05" };
    expect(toCampaignRequest(form, true)).toEqual({
      code: "OPEN-DAY-2027",
      name: "Open day",
      description: null,
      startDate: "2027-01-05",
      endDate: null,
      active: true,
    });
    expect(toCampaignRequest(form, false)).not.toHaveProperty("code");
  });
});

describe("event form", () => {
  const base = { name: "Fair", eventDate: "2027-03-01", location: "", description: "", programmeCodes: "" };
  it("needs a name and a date", () => {
    expect(eventProblem({ ...base, name: "" })).toMatch(/name/);
    expect(eventProblem({ ...base, eventDate: "" })).toMatch(/date/);
    expect(eventProblem(base)).toBeNull();
  });
  it("splits programme codes, trims and removes duplicates", () => {
    expect(parseProgrammeCodes("CS-BSC, SE-BENG ,, cs-bsc")).toEqual(["CS-BSC", "SE-BENG"]);
    expect(parseProgrammeCodes("")).toEqual([]);
  });
  it("builds the request", () => {
    const request = toEventRequest({ ...base, name: " Fair ", location: " ", programmeCodes: "CS-BSC" });
    expect(request).toEqual({ name: "Fair", eventDate: "2027-03-01", location: null, description: null, programmeCodes: ["CS-BSC"] });
  });
});

describe("spend and revenue form", () => {
  it("accepts empty boxes and up to 2 decimals", () => {
    expect(isMoney("")).toBe(true);
    expect(isMoney("1000")).toBe(true);
    expect(isMoney("1000.5")).toBe(true);
    expect(isMoney("1000.55")).toBe(true);
  });
  it("rejects negative, text and too many decimals", () => {
    expect(isMoney("-5")).toBe(false);
    expect(isMoney("abc")).toBe(false);
    expect(isMoney("1.234")).toBe(false);
    expect(isMoney("1,000")).toBe(false);
  });
  it("needs a date and valid money", () => {
    expect(metricProblem({ ...emptyMetricForm("2027-01-01"), spend: "x" })).toMatch(/0 or more/);
    expect(metricProblem({ ...emptyMetricForm("2027-01-01"), recordedOn: "" })).toMatch(/date/);
    expect(metricProblem(emptyMetricForm("2027-01-01"))).toBeNull();
  });
  it("sends empty money as null and the rest as numbers", () => {
    expect(toMetricRequest({ recordedOn: "2027-01-01", spend: "1000", revenue: "", note: "  " })).toEqual({
      recordedOn: "2027-01-01",
      spend: 1000,
      revenue: null,
      note: null,
    });
  });
  it("writes today as yyyy-MM-dd", () => {
    expect(todayIso(new Date(2027, 0, 5))).toBe("2027-01-05");
  });
});

describe("showing numbers", () => {
  it("shows - for a missing value", () => {
    expect(formatMoney(null)).toBe("-");
    expect(formatPercent(null)).toBe("-");
    expect(formatCount(null)).toBe("-");
  });
  it("formats money, percent and counts", () => {
    expect(formatMoney(1000)).toBe("1,000.00");
    expect(formatMoney(0)).toBe("0.00");
    expect(formatPercent(50)).toBe("50.00%");
    expect(formatPercent(-12.5)).toBe("-12.50%");
    expect(formatCount(0)).toBe("0");
  });
  it("shows a date range", () => {
    expect(formatDateRange(null, null)).toBe("-");
    expect(formatDateRange("2027-01-01", null)).toBe("2027-01-01 to ?");
  });
});