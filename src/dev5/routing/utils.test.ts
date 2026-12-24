import { describe, expect, it } from "vitest";
import { staffName, validateReassign } from "./utils";

describe("validateReassign", () => {
  it("requires a reason", () => {
    expect(validateReassign("ENQ-1", "2", "  ")).toBe("Give a reason for the change.");
  });
  it("accepts a complete form", () => {
    expect(validateReassign("ENQ-1", "2", "On leave")).toBe("");
  });
});

describe("staffName", () => {
  it("falls back to the id", () => {
    expect(staffName([], 7)).toBe("Staff 7");
  });
});