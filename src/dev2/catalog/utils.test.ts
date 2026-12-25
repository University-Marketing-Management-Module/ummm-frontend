import { describe, expect, it } from "vitest";
import type { CourseDetail } from "./types";
import { extractBranches, filterCourses, formatFeeAmount, formatFeeType, formatStudyMode } from "./utils";

const sampleCourses: CourseDetail[] = [
  {
    id: "CS-BSC",
    code: "CS-BSC",
    name: "BSc (Hons) Computer Science",
    level: "Undergraduate",
    faculty: "School of Computing",
    duration: "4 years",
    studyModes: ["FULL_TIME", "PART_TIME"],
    branches: ["Colombo", "Kandy"],
    summary: "Core software and systems.",
    entryRequirements: "3 A/L passes",
  },
  {
    id: "AI-MSC",
    code: "AI-MSC",
    name: "MSc Artificial Intelligence",
    level: "Postgraduate",
    faculty: "School of Computing",
    duration: "2 years",
    studyModes: ["WEEKEND"],
    branches: ["Colombo"],
    summary: "Deep learning and NLP.",
    entryRequirements: "Bachelor's degree",
  },
];

describe("catalog utils", () => {
  it("filters courses by level, branch, and keyword", () => {
    expect(filterCourses(sampleCourses, { level: "Postgraduate" }).map((c) => c.id)).toEqual(["AI-MSC"]);
    expect(filterCourses(sampleCourses, { branch: "Kandy" }).map((c) => c.id)).toEqual(["CS-BSC"]);
    expect(filterCourses(sampleCourses, { query: "learning" }).map((c) => c.id)).toEqual(["AI-MSC"]);
  });

  it("extracts sorted unique branches", () => {
    expect(extractBranches(sampleCourses)).toEqual(["Colombo", "Kandy"]);
  });

  it("formats fees, study modes, and fee types cleanly", () => {
    expect(formatFeeAmount(50000, "LKR")).toBe("LKR 50,000.00");
    expect(formatStudyMode("FULL_TIME")).toBe("Full-time");
    expect(formatFeeType("REGISTRATION_FEE")).toBe("Registration Fee");
  });
});
