import { describe, expect, it } from "vitest";
import { OTP_PURPOSE } from "./constants";
import type { EnquiryFormValues } from "./types";
import {
  formatEnquiryStatus,
  formatSourceLabel,
  normalizePhone,
  normalizeSource,
  requiresGuardian,
  validateConsentAndOtpStep,
  validateDetailsStep,
  validateEntryPathStep,
  validateOtpCode,
} from "./utils";

function makeBaseForm(overrides: Partial<EnquiryFormValues> = {}): EnquiryFormValues {
  return {
    entryPath: "KNOW_PROCESS",
    submittedByParent: false,
    programmeId: "CS-BSC",
    programme: "BSc (Hons) Computer Science",
    intake: "September 2027",
    intakeYear: "2027",
    title: "Mr",
    firstName: "Kasun",
    middleName: "",
    lastName: "Perera",
    ageGroup: "18_OR_OVER",
    email: "kasun@example.com",
    phone: "+94771234567",
    preferredContactMethod: "EMAIL",
    source: "WEB",
    helpMessage: "Looking for September intake details.",
    campaignId: "",
    eventId: "",
    contactConsent: true,
    marketingConsent: false,
    duplicateOfRefNo: "",
    guardianName: "",
    relationship: "MOTHER",
    guardianPhone: "",
    guardianEmail: "",
    guardianConsent: false,
    ...overrides,
  };
}

describe("enquiry utils", () => {
  it("validates entry path selection", () => {
    expect(validateEntryPathStep({ entryPath: "" }).entryPath).toBeTruthy();
    expect(validateEntryPathStep({ entryPath: "NEED_COUNSELLOR" })).toEqual({});
  });

  it("validates adult enquiry form details without requiring guardian fields", () => {
    expect(validateDetailsStep(makeBaseForm())).toEqual({});
    expect(requiresGuardian({ ageGroup: "18_OR_OVER", submittedByParent: false })).toBe(false);
  });

  it("requires guardian fields and consent for UNDER_18 or parent-submitted enquiries", () => {
    const errors = validateDetailsStep(makeBaseForm({ ageGroup: "UNDER_18" }));
    expect(errors.guardianName).toBeTruthy();
    expect(errors.guardianPhone).toBeTruthy();
    expect(errors.guardianConsent).toBeTruthy();

    const validUnder18 = makeBaseForm({
      ageGroup: "UNDER_18",
      guardianName: "Saman Perera",
      guardianPhone: "+94779876543",
      guardianConsent: true,
    });
    expect(validateDetailsStep(validUnder18)).toEqual({});
  });

  it("requires both OTP tokens and contact consent before submitting", () => {
    const missing = validateConsentAndOtpStep({ contactConsent: false }, "", "");
    expect(missing.emailOtp).toBeTruthy();
    expect(missing.phoneOtp).toBeTruthy();
    expect(missing.contactConsent).toBeTruthy();
    expect(validateConsentAndOtpStep({ contactConsent: true }, "tok-1", "tok-2")).toEqual({});
  });

  it("validates OTP codes and formats sources/statuses", () => {
    expect(validateOtpCode("123456")).toBeNull();
    expect(validateOtpCode("12ab")).toBeTruthy();
    expect(normalizeSource("campaign")).toBe("CAMPAIGN");
    expect(normalizeSource("unknown")).toBe("WEB");
    expect(formatSourceLabel("SOCIAL_MEDIA")).toBe("Social Media");
    expect(formatEnquiryStatus("PENDING_PROGRAMME_MATCH")).toBe("Awaiting Programme Match");
  });

  it("matches backend Dev1 TokenPurposes constants", () => {
    expect(OTP_PURPOSE.enquiryVerify).toBe("ENQUIRY_SUBMIT");
    expect(OTP_PURPOSE.enquiryStatus).toBe("ENQUIRY_STATUS");
    expect(OTP_PURPOSE.startApplication).toBe("START_APPLICATION");
  });

  it("normalizes local and international Sri Lankan phone numbers to canonical +94 format", () => {
    expect(normalizePhone("0771234567")).toBe("+94771234567");
    expect(normalizePhone("077 123-4567")).toBe("+94771234567");
    expect(normalizePhone("94771234567")).toBe("+94771234567");
    expect(normalizePhone("0094771234567")).toBe("+94771234567");
    expect(normalizePhone("771234567")).toBe("+94771234567");
    expect(normalizePhone("+94 77 123 4567")).toBe("+94771234567");
  });
});
