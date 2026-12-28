import { HELP_MESSAGE_MAX_LENGTH, OTP_CODE_LENGTH, SOURCE_LABELS, STATUS_LABELS } from "./constants";
import type { EnquiryFormValues, FieldErrors, SourceType } from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,20}$/;

// Normalizes phone numbers to canonical format (e.g. "077 123-4567" -> "+94771234567") matching backend PhoneNormalizer.
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (!digits) return trimmed;

  if (!hasPlus && digits.startsWith("00") && digits.length > 4) {
    return `+${digits.slice(2)}`;
  }
  if (!hasPlus && digits.length === 10 && digits.startsWith("0")) {
    return `+94${digits.slice(1)}`;
  }
  if (!hasPlus && digits.length === 11 && digits.startsWith("94")) {
    return `+${digits}`;
  }
  if (!hasPlus && digits.length === 9 && digits.startsWith("7")) {
    return `+94${digits}`;
  }
  return hasPlus ? `+${digits}` : digits;
}

// Checks whether an email address matches basic valid syntax.
export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

// Checks whether a phone number contains an acceptable international/local digit sequence.
export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value.trim());
}

// Returns true when guardian details and consent are required (FR-ENQ-07).
export function requiresGuardian(values: Pick<EnquiryFormValues, "ageGroup" | "submittedByParent">): boolean {
  return values.ageGroup === "UNDER_18" || values.submittedByParent;
}

// Validates Step 1 (entry path selection).
export function validateEntryPathStep(values: Pick<EnquiryFormValues, "entryPath">): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.entryPath) {
    errors.entryPath = "Please choose how you would like to start.";
  }
  return errors;
}

// Validates Step 3 (SRS 3.2 fields and optional/required Under-18 guardian details).
export function validateDetailsStep(values: EnquiryFormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.title.trim()) errors.title = "Title is required.";
  if (!values.firstName.trim()) errors.firstName = "First name is required.";
  if (!values.lastName.trim()) errors.lastName = "Last name is required.";
  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!isValidPhone(values.phone)) {
    errors.phone = "Enter a valid phone number.";
  }
  if (values.helpMessage.length > HELP_MESSAGE_MAX_LENGTH) {
    errors.helpMessage = `Help note must be ${HELP_MESSAGE_MAX_LENGTH} characters or fewer.`;
  }

  if (requiresGuardian(values)) {
    if (!values.guardianName.trim()) errors.guardianName = "Guardian name is required.";
    if (!values.guardianPhone.trim()) {
      errors.guardianPhone = "Guardian phone number is required.";
    } else if (!isValidPhone(values.guardianPhone)) {
      errors.guardianPhone = "Enter a valid guardian phone number.";
    }
    if (values.guardianEmail.trim() && !isValidEmail(values.guardianEmail)) {
      errors.guardianEmail = "Enter a valid guardian email address.";
    }
    if (!values.guardianConsent) {
      errors.guardianConsent = "Guardian consent is required for under-18 or parent-submitted enquiries.";
    }
  }

  return errors;
}

// Validates Step 4 (consent gate and both OTP verification tokens).
export function validateConsentAndOtpStep(
  values: Pick<EnquiryFormValues, "contactConsent">,
  emailOtpToken: string,
  phoneOtpToken: string,
): FieldErrors {
  const errors: FieldErrors = {};
  if (!emailOtpToken.trim()) errors.emailOtp = "Please verify your email address with OTP.";
  if (!phoneOtpToken.trim()) errors.phoneOtp = "Please verify your phone number with OTP.";
  if (!values.contactConsent) errors.contactConsent = "Contact consent is required before submitting.";
  return errors;
}

// Validates an OTP code input before calling /otp/verify.
export function validateOtpCode(code: string): string | null {
  const trimmed = code.trim();
  if (!trimmed) return "Enter the verification code.";
  if (!new RegExp(`^\\d{${OTP_CODE_LENGTH}}$`).test(trimmed)) {
    return `Enter the ${OTP_CODE_LENGTH}-digit verification code.`;
  }
  return null;
}

// Maps a source code (e.g. SOCIAL_MEDIA) to a friendly display label.
export function formatSourceLabel(source: string): string {
  return SOURCE_LABELS[source] ?? source.replace(/_/g, " ");
}

// Normalizes an unknown source string into a supported SourceType enum value.
export function normalizeSource(value: string | null | undefined): SourceType {
  const upper = (value ?? "").trim().toUpperCase();
  if (upper in SOURCE_LABELS) return upper as SourceType;
  return "WEB";
}

// Converts an enquiry status code into a readable label.
export function formatEnquiryStatus(status: string): string {
  return STATUS_LABELS[status] ?? status.replace(/_/g, " ");
}

// Formats an ISO timestamp for status tracking display.
export function formatTimestamp(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}
