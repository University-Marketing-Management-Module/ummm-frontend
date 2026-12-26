import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS } from "./constants";
import { buildQuery, validateFilters } from "./utils";

describe("audit filters", () => {
  it("leaves out empty filters", () => {
    expect(buildQuery({ ...EMPTY_FILTERS, actor: "  " }, 0, 20)).toBe("page=0&size=20");
  });
  it("trims text", () => {
    expect(buildQuery({ ...EMPTY_FILTERS, refNo: " ENQ-1 " }, 0, 20)).toContain("refNo=ENQ-1");
  });
  it("rejects a reversed date range", () => {
    const filters = { ...EMPTY_FILTERS, fromDate: "2026-12-02", toDate: "2026-12-01" };
    expect(validateFilters(filters)).not.toBe("");
  });
});