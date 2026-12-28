"use client";

import { Button } from "@/shared/components";
import type { DuplicateCheckResponse, EnquirySummaryDto } from "../types";
import OtpVerifyField from "./OtpVerifyField";

export type DuplicateOtpPromptProps = {
  target: string;
  code: string;
  onCodeChange: (code: string) => void;
  sentTo: string;
  verified: boolean;
  sending: boolean;
  verifying: boolean;
  error: unknown;
  onSend: () => void;
  onVerify: () => void;
};

type Props = {
  result: DuplicateCheckResponse;
  usingExisting: boolean;
  onUseExisting: (existing: EnquirySummaryDto) => void;
  onKeepNew: () => void;
  otpPrompt?: DuplicateOtpPromptProps;
};

// Prompt shown when email + phone matches an existing enquiry or triggers shared-contact detection (FR-ENQ-02).
// Requires OTP proof before exposing saved personal details on an exact match.
export default function DuplicateMatchBanner({
  result,
  usingExisting,
  onUseExisting,
  onKeepNew,
  otpPrompt,
}: Props) {
  if (!result.exactMatch && !result.sharedContactDetected) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
        No existing enquiry found with these contact details. You can proceed with your submission.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 shadow-sm">
      {result.exactMatch && result.existingDetails ? (
        <div>
          <p className="font-semibold">
            We found an earlier enquiry ({result.existingDetails.refNo}) with the same email and phone number
          </p>
          <p className="mt-1 text-xs text-amber-900">
            Name on record: {result.existingDetails.title} {result.existingDetails.firstName}{" "}
            {result.existingDetails.lastName}
            {result.existingDetails.programme ? ` · Programme: ${result.existingDetails.programme}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => result.existingDetails && onUseExisting(result.existingDetails)}
            >
              {usingExisting ? "✓ Using existing details" : "Use existing details"}
            </Button>
            <Button type="button" variant="secondary" onClick={onKeepNew}>
              Keep my new details
            </Button>
          </div>
        </div>
      ) : result.exactMatch ? (
        <div className="space-y-3">
          <div>
            <p className="font-semibold">Existing enquiry found for these contact details</p>
            <p className="mt-1 text-xs text-amber-900">
              For your privacy, verify your email address with a one-time code to view and reuse your earlier enquiry
              details, or continue filling in new details below.
            </p>
          </div>
          {otpPrompt && (
            <OtpVerifyField
              label="Verify email to view saved details"
              target={otpPrompt.target}
              code={otpPrompt.code}
              onCodeChange={otpPrompt.onCodeChange}
              sentTo={otpPrompt.sentTo}
              verified={otpPrompt.verified}
              sending={otpPrompt.sending}
              verifying={otpPrompt.verifying}
              error={otpPrompt.error}
              onSend={otpPrompt.onSend}
              onVerify={otpPrompt.onVerify}
            />
          )}
        </div>
      ) : (
        <div>
          <p className="font-semibold">Shared contact details noticed</p>
          <p className="mt-1 text-xs text-amber-900">
            This email address or mobile number is already associated with another enquiry (for example a family member).
            You can continue submitting — our admissions team will keep the records appropriately reviewed.
          </p>
        </div>
      )}
    </div>
  );
}
