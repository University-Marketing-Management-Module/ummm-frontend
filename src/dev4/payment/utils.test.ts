import { describe, expect, it } from "vitest";
import { formatDay, formatMoney, groupPlans, totalFees } from "./utils";

describe("payment utils", () => {
  it("formats money with the currency", () => {
    expect(formatMoney(1234.5, "LKR")).toBe("LKR 1,234.50");
    expect(formatMoney(0, "LKR")).toBe("LKR 0.00");
  });

  it("adds fees of one currency without rounding errors", () => {
    const fees = [
      { feeType: "A", currency: "LKR", amount: 0.1, description: null },
      { feeType: "B", currency: "LKR", amount: 0.2, description: null },
    ];
    expect(totalFees(fees)).toEqual({ currency: "LKR", amount: 0.3 });
  });

  it("gives no total for no fees or mixed currencies", () => {
    expect(totalFees([])).toBeNull();
    const mixed = [
      { feeType: "A", currency: "LKR", amount: 1, description: null },
      { feeType: "B", currency: "USD", amount: 1, description: null },
    ];
    expect(totalFees(mixed)).toBeNull();
  });

  it("separates the full payment from instalment plans", () => {
    const plans = [
      { id: "FULL", name: "Full", installments: 1, scheduleSummary: "" },
      { id: "SEMESTER", name: "Semester", installments: 2, scheduleSummary: "" },
      { id: "MONTHLY", name: "Monthly", installments: 10, scheduleSummary: "" },
    ];
    const groups = groupPlans(plans);
    expect(groups.full.map((p) => p.id)).toEqual(["FULL"]);
    expect(groups.instalment.map((p) => p.id)).toEqual(["SEMESTER", "MONTHLY"]);
  });

  it("shows the day of a time", () => {
    expect(formatDay("2027-02-03T10:15:00Z")).toBe("2027-02-03");
    expect(formatDay(null)).toBe("-");
  });
});