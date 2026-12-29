import { describe, expect, it } from "vitest";
import { MESSAGES } from "./constants";
import { landingPath, validateLogin } from "./utils";

describe("login validation", () => {
  it("accepts a normal email and a password", () => {
    expect(validateLogin({ email: "admin@ummm.test", password: "x" })).toEqual({});
  });
  it("requires an email and a password", () => {
    expect(validateLogin({ email: "  ", password: "" })).toEqual({
      email: MESSAGES.emailRequired,
      password: MESSAGES.passwordRequired,
    });
  });
  it("rejects an email without a domain", () => {
    expect(validateLogin({ email: "admin@ummm", password: "x" }).email).toBe(MESSAGES.emailInvalid);
  });
});

describe("landing page", () => {
  it("sends staff to the staff area", () => {
    expect(landingPath("STAFF")).toBe("/staff");
  });
  it("sends applicants to the applicant area", () => {
    expect(landingPath("APPLICANT")).toBe("/applicant");
  });
});