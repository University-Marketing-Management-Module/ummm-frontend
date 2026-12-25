// Live IIT programme data shapes matching ummm-backend dev2/catalog/dto records (API_CONTRACT.md).
export type CourseDetail = {
  id: string;
  code: string;
  name: string;
  level: string;
  faculty: string;
  duration: string;
  studyModes: string[];
  branches: string[];
  summary: string;
  entryRequirements: string;
};

export type CourseDocument = {
  code: string;
  name: string;
  mandatory: boolean;
  description: string;
};

export type CourseFee = {
  feeType: string;
  currency: string;
  amount: number;
  description: string;
};

export type PaymentStructure = {
  id: string;
  name: string;
  installments: number;
  scheduleSummary: string;
};

export type CourseIntake = {
  id: string;
  label: string;
  year: number;
  startDate: string;
  applicationDeadline: string;
  open: boolean;
};

export type CourseFullDetails = {
  course: CourseDetail;
  documents: CourseDocument[];
  fees: CourseFee[];
  paymentStructures: PaymentStructure[];
  intakes: CourseIntake[];
};
