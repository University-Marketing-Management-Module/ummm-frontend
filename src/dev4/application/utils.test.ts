import { describe, expect, it } from "vitest";
import {
  checkFile,
  describeStatus,
  emptyDetails,
  fieldErrors,
  formatFileSize,
  isUnder18,
  readStartParams,
  submitProblem,
  toDetailsForm,
  toDetailsRequest,
  matchCourse,
  openIntakeOptions,
  prettyLabel,
  withCurrent,
  formatDay,
  readApplicationId,
} from "./utils";
import { UPLOAD_STATUS } from "./constants";
import type { ApplicationDetails, CourseSummary } from "./types";

const params = (query: string) => new URLSearchParams(query);

const details = (over: Partial<ApplicationDetails> = {}): ApplicationDetails => ({
  applicationId: 1,
  refNo: "ENQ-1",
  status: "DRAFT",
  documentStatus: "NOT_STARTED",
  address: null,
  country: null,
  branch: null,
  programme: null,
  intake: null,
  studyMode: null,
  detailsLocked: false,
  missingDetails: [],
  ...over,
});

describe("readStartParams", () => {
  it("reads a link token", () => {
    expect(readStartParams(params("refNo=ENQ-1&linkToken=abc"))).toEqual({ refNo: "ENQ-1", tokens: { linkToken: "abc" } });
  });
  it("reads an otp token", () => {
    expect(readStartParams(params("refNo=ENQ-1&otpToken=xyz"))).toEqual({ refNo: "ENQ-1", tokens: { otpToken: "xyz" } });
  });
  it("needs a reference number", () => {
    expect(readStartParams(params("linkToken=abc"))).toBeNull();
  });
  it("needs exactly one token", () => {
    expect(readStartParams(params("refNo=ENQ-1"))).toBeNull();
    expect(readStartParams(params("refNo=ENQ-1&linkToken=a&otpToken=b"))).toBeNull();
  });
});

describe("checkFile", () => {
  it("accepts pdf, jpg and png in any case", () => {
    expect(checkFile({ name: "id.PDF", size: 100 })).toBeNull();
    expect(checkFile({ name: "photo.jpeg", size: 100 })).toBeNull();
    expect(checkFile({ name: "scan.png", size: 100 })).toBeNull();
  });
  it("refuses other types, empty files and files over 10 MB", () => {
    expect(checkFile({ name: "virus.exe", size: 100 })).not.toBeNull();
    expect(checkFile({ name: "noextension", size: 100 })).not.toBeNull();
    expect(checkFile({ name: "a.pdf", size: 0 })).not.toBeNull();
    expect(checkFile({ name: "a.pdf", size: 10 * 1024 * 1024 + 1 })).not.toBeNull();
    expect(checkFile({ name: "a.pdf", size: 10 * 1024 * 1024 })).toBeNull();
  });
});

describe("formatFileSize", () => {
  it("shows bytes, KB and MB", () => {
    expect(formatFileSize(null)).toBe("");
    expect(formatFileSize(500)).toBe("500 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(3 * 1024 * 1024)).toBe("3.0 MB");
  });
});

describe("isUnder18", () => {
  it("is false only for the adult age group", () => {
    expect(isUnder18("18_OR_OVER")).toBe(false);
    expect(isUnder18("UNDER_18")).toBe(true);
    expect(isUnder18(null)).toBe(true);
  });
});

describe("details form", () => {
  it("starts empty", () => {
    expect(emptyDetails().address).toBe("");
  });
  it("fills the programme from the enquiry only when it is empty", () => {
    expect(toDetailsForm(details(), "BSc IT").programme).toBe("BSc IT");
    expect(toDetailsForm(details({ programme: "BSc CS" }), "BSc IT").programme).toBe("BSc CS");
    expect(toDetailsForm(details(), null).programme).toBe("");
  });
  it("sends a blank field as null and trims the rest", () => {
    const request = toDetailsRequest({ ...emptyDetails(), address: "  12 Main St ", country: "   " });
    expect(request.address).toBe("12 Main St");
    expect(request.country).toBeNull();
  });
});

describe("submitProblem", () => {
  const ready = { missingDetails: [], detailsConfirmed: true, privacyAccepted: true, under18: false, guardianConsent: false };
  it("is null when everything is ready", () => {
    expect(submitProblem(ready)).toBeNull();
  });
  it("names the missing details first", () => {
    expect(submitProblem({ ...ready, missingDetails: ["address", "intake"] })).toContain("address, intake");
  });
  it("needs both confirmations", () => {
    expect(submitProblem({ ...ready, detailsConfirmed: false })).not.toBeNull();
    expect(submitProblem({ ...ready, privacyAccepted: false })).not.toBeNull();
  });
  it("needs guardian consent under 18 only", () => {
    expect(submitProblem({ ...ready, under18: true })).not.toBeNull();
    expect(submitProblem({ ...ready, under18: true, guardianConsent: true })).toBeNull();
  });
});

describe("describeStatus", () => {
  it("uses the label table, shows unknown statuses as they are, and a dash for null", () => {
    expect(describeStatus(UPLOAD_STATUS, "UPLOADED").label).toBe("Uploaded");
    expect(describeStatus(UPLOAD_STATUS, "SOMETHING_NEW")).toEqual({ label: "SOMETHING_NEW", tone: "gray" });
    expect(describeStatus(UPLOAD_STATUS, null).label).toBe("-");
  });
});

describe("fieldErrors", () => {
  it("keeps only messages of known detail fields", () => {
    expect(fieldErrors({ fields: { address: "Address is too long", other: "x" } })).toEqual({ address: "Address is too long" });
  });
  it("is empty for other errors", () => {
    expect(fieldErrors(null)).toEqual({});
    expect(fieldErrors("text")).toEqual({});
    expect(fieldErrors({ fields: null })).toEqual({});
  });
});

describe("course choices", () => {
  const courses: CourseSummary[] = [
    { id: "CS-BSC", code: "CS-BSC", name: "BSc (Hons) Computer Science", studyModes: ["FULL_TIME"], branches: ["Colombo"] },
    { id: "AI-MSC", code: "AI-MSC", name: "MSc Artificial Intelligence", studyModes: [], branches: [] },
  ];
  it("matches the programme of the enquiry by id, code or name, ignoring case", () => {
    expect(matchCourse(courses, "cs-bsc")?.id).toBe("CS-BSC");
    expect(matchCourse(courses, " msc artificial intelligence ")?.id).toBe("AI-MSC");
  });
  it("matches nothing for unknown or empty text", () => {
    expect(matchCourse(courses, "BSc Magic")).toBeNull();
    expect(matchCourse(courses, null)).toBeNull();
    expect(matchCourse(courses, "  ")).toBeNull();
  });
  it("makes readable labels", () => {
    expect(prettyLabel("FULL_TIME")).toBe("Full time");
    expect(prettyLabel("PART_TIME")).toBe("Part time");
  });
  it("keeps a saved value that is not in the choices", () => {
    const options = [{ value: "A", label: "A" }];
    expect(withCurrent(options, "A")).toEqual(options);
    expect(withCurrent(options, "")).toEqual(options);
    expect(withCurrent(options, "Old text")).toEqual([...options, { value: "Old text", label: "Old text" }]);
  });
  it("offers only open intakes, saved by their label", () => {
    const intakes = [
      { id: "2027-JAN", label: "January 2027", open: true },
      { id: "2026-SEP", label: "September 2026", open: false },
    ];
    expect(openIntakeOptions(intakes)).toEqual([{ value: "January 2027", label: "January 2027" }]);
  });
});

describe("staff application list helpers", () => {
  it("reads the application id from the address", () => {
    expect(readApplicationId("?id=12")).toBe(12);
    expect(readApplicationId("")).toBeNull();
    expect(readApplicationId("?id=abc")).toBeNull();
    expect(readApplicationId("?id=0")).toBeNull();
    expect(readApplicationId("?id=-4")).toBeNull();
    expect(readApplicationId("?id=1.5")).toBeNull();
  });
  it("shows the day of a time", () => {
    expect(formatDay("2027-02-03T10:15:00Z")).toBe("2027-02-03");
    expect(formatDay(null)).toBe("-");
  });
});