import { api, buildQuery } from "@/shared/lib/api-client";
import type {
  DuplicateCheckRequest,
  DuplicateCheckResponse,
  EnquiryCreateRequest,
  EnquiryCreateResponse,
  EnquiryStatusRequest,
  EnquiryStatusResponse,
  OtpSendRequest,
  OtpVerifyRequest,
  OtpVerifyResponse,
  SourcesResponse,
  StaffEnquiryCreateRequest,
  StartApplicationResponse,
} from "./types";

// Loads allowed enquiry sources, events, and optional ?cmp= campaign from Dev4's public /api/v1/sources endpoint.
export function getSources(cmp?: string): Promise<SourcesResponse> {
  return api<SourcesResponse>(`/sources${buildQuery({ cmp: cmp?.trim() })}`, { auth: false });
}

// Sends a one-time verification code through Dev1's public /api/v1/otp/send endpoint.
export function sendOtp(request: OtpSendRequest): Promise<void> {
  return api<void>("/otp/send", {
    method: "POST",
    body: JSON.stringify(request),
    auth: false,
  });
}

// Verifies an OTP code and returns a signed otpToken from Dev1's /api/v1/otp/verify endpoint.
export function verifyOtp(request: OtpVerifyRequest): Promise<OtpVerifyResponse> {
  return api<OtpVerifyResponse>("/otp/verify", {
    method: "POST",
    body: JSON.stringify(request),
    auth: false,
  });
}

// Checks for an existing enquiry matching email + phone; passes optional otpToken to unlock personal details (FR-ENQ-02).
export function checkDuplicateEnquiry(request: DuplicateCheckRequest): Promise<DuplicateCheckResponse> {
  return api<DuplicateCheckResponse>("/enquiries/duplicate-check", {
    method: "POST",
    body: JSON.stringify(request),
    otpToken: request.otpToken,
    auth: false,
  });
}

// Submits a public enquiry with consent and verified email/phone OTP tokens (FR-ENQ-03 to FR-ENQ-08).
export function submitEnquiry(request: EnquiryCreateRequest): Promise<EnquiryCreateResponse> {
  return api<EnquiryCreateResponse>("/enquiries", {
    method: "POST",
    body: JSON.stringify(request),
    auth: false,
  });
}

// Submits a staff-entered enquiry (walk-in, phone, or event) with the signed-in staff JWT (FR-ENQ-06, FR-RTE-09).
export function submitStaffEnquiry(request: StaffEnquiryCreateRequest): Promise<EnquiryCreateResponse> {
  return api<EnquiryCreateResponse>("/enquiries/staff", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

// Checks enquiry status using refNo + OTP token without requiring login (FR-ENQ-09).
export function checkEnquiryStatus(request: EnquiryStatusRequest): Promise<EnquiryStatusResponse> {
  return api<EnquiryStatusResponse>("/enquiries/status", {
    method: "POST",
    body: JSON.stringify(request),
    otpToken: request.otpToken,
    auth: false,
  });
}

// Starts the full application flow from an existing enquiry using refNo + OTP (FR-PORT-04, FR-RTE-08).
export function startApplicationFromEnquiry(refNo: string, otpToken: string): Promise<StartApplicationResponse> {
  return api<StartApplicationResponse>(`/enquiries/${encodeURIComponent(refNo)}/start-application`, {
    method: "POST",
    otpToken,
    auth: false,
  });
}
