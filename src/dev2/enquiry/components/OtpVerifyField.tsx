"use client";

import { Badge, Button, ErrorMessage } from "@/shared/components";
import { OTP_CODE_LENGTH } from "../constants";

type Props = {
  label: string;
  target: string;
  code: string;
  onCodeChange: (code: string) => void;
  sentTo: string;
  verified: boolean;
  sending: boolean;
  verifying: boolean;
  error: unknown;
  validationError?: string;
  onSend: () => void;
  onVerify: () => void;
};

// Inline OTP sender/verifier card displaying a green Verified pill when complete (FR-ENQ-04).
export default function OtpVerifyField({
  label,
  target,
  code,
  onCodeChange,
  sentTo,
  verified,
  sending,
  verifying,
  error,
  validationError,
  onSend,
  onVerify,
}: Props) {
  return (
    <div
      className={`rounded-xl border p-4 transition ${
        verified ? "border-emerald-300 bg-emerald-50/50" : "border-gray-200 bg-gray-50/60"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          <p className="text-xs text-gray-600">{target || "Not entered yet"}</p>
        </div>
        <div className="flex items-center gap-2">
          {verified ? (
            <Badge tone="green">✓ Verified</Badge>
          ) : (
            <Button
              type="button"
              variant="secondary"
              loading={sending}
              disabled={!target.trim()}
              onClick={onSend}
            >
              {sentTo ? "Resend code" : "Send code"}
            </Button>
          )}
        </div>
      </div>

      {!verified && sentTo && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            inputMode="numeric"
            maxLength={OTP_CODE_LENGTH}
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            placeholder={`Enter ${OTP_CODE_LENGTH}-digit code`}
            aria-label={`${label} OTP code`}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm tracking-widest sm:w-52"
          />
          <Button type="button" loading={verifying} onClick={onVerify}>
            Verify
          </Button>
          <span className="text-xs text-gray-500">Code sent to {sentTo}</span>
        </div>
      )}

      {Boolean(error) && (
        <div className="mt-3">
          <ErrorMessage error={error} />
        </div>
      )}
      {validationError && !verified && (
        <p className="mt-2 text-xs font-medium text-red-600">{validationError}</p>
      )}
    </div>
  );
}
