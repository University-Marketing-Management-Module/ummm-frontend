import { describe, expect, it } from "vitest";
import { pageCount } from "./paging";

describe("pageCount", () => {
  it("is 1 for an empty list", () => expect(pageCount(0, 10)).toBe(1));
  it("rounds up", () => expect(pageCount(11, 10)).toBe(2));
});