// Fixed values and display labels for the public portal and programme catalog (FR-PORT-01, FR-PORT-02).
export type ProgrammeLevelOption = {
  id: string;
  label: string;
  subtitle: string;
  accent: "purple" | "orange" | "blue" | "teal";
};

export const PROGRAMME_LEVELS: ProgrammeLevelOption[] = [
  { id: "Postgraduate", label: "Postgraduate", subtitle: "Master's and doctoral", accent: "purple" },
  { id: "Foundation", label: "Foundation", subtitle: "Pathway to a degree", accent: "orange" },
  { id: "Undergraduate", label: "Undergraduate", subtitle: "Bachelor's and diplomas", accent: "blue" },
  { id: "Professional", label: "Professional (PDU)", subtitle: "Short courses", accent: "teal" },
];

export const STUDY_MODE_LABELS: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  WEEKEND: "Weekend",
};

export const FEE_TYPE_LABELS: Record<string, string> = {
  REGISTRATION_FEE: "Registration Fee",
  TUITION_SEMESTER: "Tuition Fee (Per Semester)",
  TUITION_TOTAL: "Total Programme Tuition",
  EXAM_FEE: "Examination Fee",
  LAB_FEE: "Laboratory Fee",
};

export const FEATURED_COURSES_LIMIT = 4;

export const PORTAL_MESSAGES = {
  catalogUnavailableTitle: "Live programme catalogue is temporarily unavailable",
  catalogUnavailableBody:
    "You can still start an enquiry and enter your preferred programme manually. Our team will match it once the catalogue is back online.",
  noMatches: "No programmes matched your filters. Try another search or browse all levels.",
  requirementsNote:
    "Entry requirements are shown for guidance only and never stop you from submitting an enquiry.",
} as const;
