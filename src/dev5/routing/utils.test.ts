import { describe, expect, it } from "vitest";
import { staffName, validateReassign } from "./utils";
import { validateYear } from "./utils";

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



describe("enquiry year filter", () => {
  it("allows empty or 4 digits only", () => {
    expect(validateYear("")).toBe("");
    expect(validateYear("2026")).toBe("");
    expect(validateYear("26")).not.toBe("");
  });
});