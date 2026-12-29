"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import FloatingCounsellorButton from "@/dev2/catalog/components/FloatingCounsellorButton";
import { Badge, Button, ErrorMessage, Spinner, TextInput } from "@/shared/components";
import OtpVerifyField from "../components/OtpVerifyField";
import { OTP_PURPOSE, STATUS_BADGE_TONES } from "../constants";
import { useEnquiryActions } from "../hooks/useEnquiryActions";
import { useOtpChannel } from "../hooks/useOtpChannel";
import type { OtpChannel } from "../types";
import { formatEnquiryStatus, formatTimestamp } from "../utils";

function StatusTrackingInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [refNo, setRefNo] = useState(searchParams.get("refNo") ?? "");
  const [channel, setChannel] = useState<OtpChannel>("EMAIL");
  const [target, setTarget] = useState("");
  const [localError, setLocalError] = useState("");
  const [applicationUrl, setApplicationUrl] = useState("");

  const otp = useOtpChannel(channel, OTP_PURPOSE.enquiryStatus);
  const startAppOtp = useOtpChannel(channel, OTP_PURPOSE.startApplication);
  const [showStartOtp, setShowStartOtp] = useState(false);
  const {
    checkingStatus,
    statusResult,
    statusError,
    runStatusCheck,
    startingApp,
    startAppError,
    runStartApplication,
  } = useEnquiryActions();

  function handleChannelSwitch(next: OtpChannel) {
    setChannel(next);
    setTarget("");
    otp.reset();
    startAppOtp.reset();
    setShowStartOtp(false);
  }

  async function handleCheckStatus() {
    if (!refNo.trim()) {
      setLocalError("Enter your enquiry reference number (for example ENQ-1042).");
      return;
    }
    if (!otp.isVerifiedFor(target)) {
      setLocalError("Verify your email or mobile number with OTP first.");
      return;
    }
    setLocalError("");
    await runStatusCheck(refNo, otp.otpToken);
  }

  async function handleStartApplication() {
    if (!refNo.trim()) return;
    if (!startAppOtp.isVerifiedFor(target)) {
      setShowStartOtp(true);
      return;
    }
    const res = await runStartApplication(refNo, startAppOtp.otpToken);
    if (res?.applicationUrl) {
      setApplicationUrl(res.applicationUrl);
      if (res.applicationUrl.startsWith("/")) {
        router.push(res.applicationUrl);
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-16">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
          Self-Service Tracking
        </span>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">
          Track Enquiry Status or Start Application
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          No account needed — enter your enquiry reference number and verify your contact via one-time code.
        </p>

        <div className="mt-6 space-y-4">
          <TextInput
            label="Enquiry reference number *"
            value={refNo}
            onChange={(event) => setRefNo(event.target.value)}
            placeholder="e.g. ENQ-1042"
          />

          <div>
            <p className="mb-2 text-sm font-medium text-gray-900">Verify using *</p>
            <div className="grid grid-cols-2 gap-2 sm:w-80">
              {(["EMAIL", "SMS"] as OtpChannel[]).map((ch) => {
                const active = channel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => handleChannelSwitch(ch)}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {ch === "EMAIL" ? "Email OTP" : "Mobile SMS OTP"}
                  </button>
                );
              })}
            </div>
          </div>

          <TextInput
            label={channel === "EMAIL" ? "Registered email address *" : "Registered mobile number *"}
            type={channel === "EMAIL" ? "email" : "text"}
            value={target}
            onChange={(event) => {
              setTarget(event.target.value);
              otp.reset();
              startAppOtp.reset();
            }}
            placeholder={channel === "EMAIL" ? "you@example.com" : "+94771234567"}
          />

          <OtpVerifyField
            label={channel === "EMAIL" ? "Email OTP verification" : "Mobile SMS OTP verification"}
            target={target}
            code={otp.code}
            onCodeChange={otp.setCode}
            sentTo={otp.sentTo}
            verified={otp.isVerifiedFor(target)}
            sending={otp.sending}
            verifying={otp.verifying}
            error={otp.error}
            onSend={() => void otp.requestCode(target)}
            onVerify={() => void otp.confirmCode(target)}
          />

          {localError && <ErrorMessage error={localError} />}
          {Boolean(statusError) && <ErrorMessage error={statusError} />}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <Link href="/enquire" className="text-xs font-semibold text-indigo-700 hover:underline">
              Need to submit a new enquiry?
            </Link>
            <Button type="button" loading={checkingStatus} onClick={() => void handleCheckStatus()}>
              View Enquiry Status
            </Button>
          </div>
        </div>
      </div>

      {statusResult && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Enquiry Reference
              </p>
              <h2 className="font-mono text-xl font-bold text-gray-900">{statusResult.refNo}</h2>
            </div>
            <Badge tone={STATUS_BADGE_TONES[statusResult.status] ?? "blue"}>
              {formatEnquiryStatus(statusResult.status)}
            </Badge>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-gray-500">Programme</dt>
              <dd className="mt-0.5 font-medium text-gray-900">
                {statusResult.programme || "Pending programme selection"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Entry Path</dt>
              <dd className="mt-0.5 font-medium text-gray-900">
                {statusResult.entryPath === "KNOW_PROCESS"
                  ? "Self-Service (I know the process)"
                  : "Guided (I need a counsellor)"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Submitted</dt>
              <dd className="mt-0.5 text-gray-800">{formatTimestamp(statusResult.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-500">Last Updated</dt>
              <dd className="mt-0.5 text-gray-800">{formatTimestamp(statusResult.updatedAt)}</dd>
            </div>
          </dl>

          {showStartOtp && !startAppOtp.isVerifiedFor(target) && (
            <div className="mt-4 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
              <p className="text-xs font-semibold text-indigo-900">
                Confirm a one-time code to start your full application ({OTP_PURPOSE.startApplication})
              </p>
              <OtpVerifyField
                label={channel === "EMAIL" ? "Application email OTP" : "Application SMS OTP"}
                target={target}
                code={startAppOtp.code}
                onCodeChange={startAppOtp.setCode}
                sentTo={startAppOtp.sentTo}
                verified={startAppOtp.isVerifiedFor(target)}
                sending={startAppOtp.sending}
                verifying={startAppOtp.verifying}
                error={startAppOtp.error}
                onSend={() => void startAppOtp.requestCode(target)}
                onVerify={() => void startAppOtp.confirmCode(target)}
              />
            </div>
          )}

          {Boolean(startAppError) && (
            <div className="mt-4">
              <ErrorMessage error={startAppError} />
            </div>
          )}

          {applicationUrl && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              Application ready:{" "}
              <a href={applicationUrl} className="font-semibold underline">
                {applicationUrl}
              </a>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <p className="text-xs text-gray-500">
              Ready to proceed with your full online application?
            </p>
            <Button
              type="button"
              loading={startingApp}
              onClick={() => void handleStartApplication()}
            >
              {startAppOtp.isVerifiedFor(target) ? "Continue to Application →" : "Start Application →"}
            </Button>
          </div>
        </section>
      )}

      <FloatingCounsellorButton />
    </div>
  );
}

// Public status tracking and Start Application screen using refNo + OTP (FR-ENQ-09, FR-PORT-04).
export default function EnquiryStatusPage() {
  return (
    <Suspense fallback={<Spinner text="Loading status tracker..." />}>
      <StatusTrackingInner />
    </Suspense>
  );
}
