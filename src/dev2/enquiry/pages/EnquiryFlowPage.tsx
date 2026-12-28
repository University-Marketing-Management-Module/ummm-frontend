 "use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import CourseCard from "@/dev2/catalog/components/CourseCard";
import FloatingCounsellorButton from "@/dev2/catalog/components/FloatingCounsellorButton";
import LevelSelectorCards from "@/dev2/catalog/components/LevelSelectorCards";
import { PORTAL_MESSAGES } from "@/dev2/catalog/constants";
import { useCourses } from "@/dev2/catalog/hooks/useCatalog";
import { filterCourses } from "@/dev2/catalog/utils";
import {
  Badge,
  Button,
  Checkbox,
  ErrorMessage,
  Select,
  Spinner,
  Textarea,
  TextInput,
} from "@/shared/components";
import DuplicateMatchBanner from "../components/DuplicateMatchBanner";
import EntryPathCards from "../components/EntryPathCards";
import GuardianSection from "../components/GuardianSection";
import OtpVerifyField from "../components/OtpVerifyField";
import StepProgressBar from "../components/StepProgressBar";
import {
  DELETION_NOTICE,
  OTP_PURPOSE,
  TITLE_OPTIONS,
} from "../constants";
import { useEnquiryActions } from "../hooks/useEnquiryActions";
import { useEnquirySources } from "../hooks/useEnquirySources";
import { useOtpChannel } from "../hooks/useOtpChannel";
import type {
  AgeGroup,
  EnquiryCreateRequest,
  EnquiryFormValues,
  EnquirySummaryDto,
  EntryPath,
  FieldErrors,
  PreferredContactMethod,
} from "../types";
import {
  isValidEmail,
  isValidPhone,
  normalizePhone,
  normalizeSource,
  requiresGuardian,
  validateConsentAndOtpStep,
  validateDetailsStep,
  validateEntryPathStep,
} from "../utils";

function EnquiryFlowInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialPathParam = searchParams.get("path");
  const initialPath: EntryPath | "" =
    initialPathParam === "KNOW_PROCESS" || initialPathParam === "NEED_COUNSELLOR"
      ? initialPathParam
      : "";
  const preselectedCourseId = searchParams.get("courseId") ?? "";
  const campaignParam = searchParams.get("cmp") ?? "";
  const eventParam = searchParams.get("eventId") ?? "";
  const sourceParam = searchParams.get("source");
  const forcedFallback = searchParams.get("iitFallback") === "true";

  const [step, setStep] = useState<number>(initialPath ? 2 : 1);
  const [levelFilter, setLevelFilter] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [manualProgrammeMode, setManualProgrammeMode] = useState(forcedFallback);
  const [errors, setErrors] = useState<FieldErrors>({});

  const [values, setValues] = useState<EnquiryFormValues>({
    entryPath: initialPath,
    submittedByParent: false,
    programmeId: preselectedCourseId,
    programme: "",
    intake: "",
    intakeYear: "",
    title: "Mr",
    firstName: "",
    middleName: "",
    lastName: "",
    ageGroup: "18_OR_OVER",
    email: "",
    phone: "",
    preferredContactMethod: "EMAIL",
    source: campaignParam ? "CAMPAIGN" : normalizeSource(sourceParam),
    helpMessage: "",
    campaignId: campaignParam,
    eventId: eventParam,
    contactConsent: false,
    marketingConsent: false,
    duplicateOfRefNo: "",
    guardianName: "",
    relationship: "MOTHER",
    guardianPhone: "",
    guardianEmail: "",
    guardianConsent: false,
  });

  const { data: courses, loading: coursesLoading, error: coursesError } = useCourses();
  const { sources, matchedCampaign } = useEnquirySources(campaignParam || undefined);
  const emailOtp = useOtpChannel("EMAIL", OTP_PURPOSE.enquiryVerify);
  const phoneOtp = useOtpChannel("SMS", OTP_PURPOSE.enquiryVerify);
  const {
    checkingDuplicate,
    duplicateResult,
    duplicateError,
    runDuplicateCheck,
    clearDuplicate,
    submitting,
    submitError,
    serverFieldErrors,
    runSubmitEnquiry,
  } = useEnquiryActions();

  const iitUnavailable = forcedFallback || Boolean(coursesError);

  useEffect(() => {
    if (!matchedCampaign?.code) return;
    setValues((prev) =>
      prev.campaignId === matchedCampaign.code && prev.source === "CAMPAIGN"
        ? prev
        : { ...prev, campaignId: matchedCampaign.code, source: "CAMPAIGN" },
    );
  }, [matchedCampaign]);

  useEffect(() => {
    if (!preselectedCourseId || !courses) return;
    const found = courses.find((c) => c.id === preselectedCourseId);
    if (found && !values.programme) {
      setValues((prev) => ({ ...prev, programmeId: found.id, programme: found.name }));
    }
  }, [courses, preselectedCourseId, values.programme]);

  const filteredCourses = useMemo(
    () => filterCourses(courses ?? [], { level: levelFilter, query: courseSearch }),
    [courses, levelFilter, courseSearch],
  );

  function updateField<K extends keyof EnquiryFormValues>(field: K, value: EnquiryFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (field === "email") {
      emailOtp.reset();
      clearDuplicate();
    }
    if (field === "phone") {
      phoneOtp.reset();
      clearDuplicate();
    }
  }

  function handleNextFromStep1() {
    const stepErrors = validateEntryPathStep(values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep(2);
  }

  function handleNextFromStep2() {
    setErrors({});
    setStep(3);
  }

  function handleNextFromStep3() {
    const stepErrors = validateDetailsStep(values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep(4);
  }

  function handleUseExistingDetails(existing: EnquirySummaryDto) {
    setValues((prev) => ({
      ...prev,
      duplicateOfRefNo: existing.refNo,
      title: existing.title || prev.title,
      firstName: existing.firstName || prev.firstName,
      middleName: existing.middleName ?? "",
      lastName: existing.lastName || prev.lastName,
      ageGroup: existing.ageGroup === "UNDER_18" ? "UNDER_18" : "18_OR_OVER",
    }));
  }

  async function handleSubmit() {
    const stepErrors = validateConsentAndOtpStep(
      values,
      emailOtp.isVerifiedFor(values.email) ? emailOtp.otpToken : "",
      phoneOtp.isVerifiedFor(values.phone) ? phoneOtp.otpToken : "",
    );
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const parsedYear = values.intakeYear ? Number.parseInt(values.intakeYear, 10) : undefined;
    const parsedEventId = values.eventId ? Number.parseInt(values.eventId, 10) : undefined;
    const includeGuardian = requiresGuardian(values);

    const payload: EnquiryCreateRequest = {
      title: values.title.trim(),
      firstName: values.firstName.trim(),
      middleName: values.middleName.trim() || undefined,
      lastName: values.lastName.trim(),
      ageGroup: values.ageGroup,
      source: values.source,
      phone: normalizePhone(values.phone),
      email: values.email.trim(),
      helpMessage: values.helpMessage.trim() || undefined,
      programmeId: manualProgrammeMode || iitUnavailable ? undefined : values.programmeId || undefined,
      programme: values.programme.trim() || undefined,
      intake: values.intake.trim() || undefined,
      intakeYear: Number.isFinite(parsedYear) ? parsedYear : undefined,
      preferredContactMethod: values.preferredContactMethod,
      entryPath: values.entryPath as EntryPath,
      contactConsent: values.contactConsent,
      marketingConsent: values.marketingConsent,
      emailOtpToken: emailOtp.otpToken,
      phoneOtpToken: phoneOtp.otpToken,
      campaignId: values.campaignId.trim() || undefined,
      eventId: Number.isFinite(parsedEventId) ? parsedEventId : undefined,
      duplicateOfRefNo: values.duplicateOfRefNo || undefined,
      guardian: includeGuardian
        ? {
            guardianName: values.guardianName.trim(),
            relationship: values.relationship,
            guardianPhone: normalizePhone(values.guardianPhone),
            guardianEmail: values.guardianEmail.trim() || undefined,
            guardianConsent: values.guardianConsent,
            submittedByParent: values.submittedByParent,
          }
        : undefined,
    };

    const created = await runSubmitEnquiry(payload);
    if (created) {
      const qs = new URLSearchParams({
        refNo: created.refNo,
        status: created.status,
        pending: String(created.pendingProgrammeMatch),
        path: values.entryPath,
      });
      router.push(`/enquiries/confirmation?${qs.toString()}`);
    }
  }

  const mergedErrors = { ...serverFieldErrors, ...errors };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            Online Enquiry
          </span>
          <h1 className="text-2xl font-bold text-gray-900">Prospective Student Enquiry</h1>
        </div>
        <Link href="/enquiries/status" className="text-xs font-semibold text-indigo-700 hover:underline">
          Already have a reference number?
        </Link>
      </div>

      <StepProgressBar currentStep={step} onStepClick={setStep} />

      {(values.programme || values.entryPath) && step >= 2 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs text-gray-700 shadow-sm">
          <span className="font-semibold text-gray-500">Your selection:</span>
          {values.entryPath && (
            <Badge tone={values.entryPath === "KNOW_PROCESS" ? "green" : "blue"}>
              {values.entryPath === "KNOW_PROCESS" ? "I know the process" : "I need a counsellor"}
            </Badge>
          )}
          {values.programme && <Badge tone="gray">{values.programme}</Badge>}
          {values.submittedByParent && <Badge tone="yellow">Parent / Guardian submitting</Badge>}
        </div>
      )}

      {step === 1 && (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">How would you like to start?</h2>
            <p className="mt-1 text-sm text-gray-500">
              Select your preferred path below. Entry requirements never block an enquiry.
            </p>
          </div>

          <EntryPathCards
            value={values.entryPath}
            onChange={(path) => updateField("entryPath", path)}
            error={mergedErrors.entryPath}
          />

          <div className="border-t border-gray-100 pt-5">
            <p className="text-sm font-semibold text-gray-900">Who is filling in this enquiry?</p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateField("submittedByParent", false)}
                aria-pressed={!values.submittedByParent}
                className={`rounded-xl border p-4 text-left transition ${
                  !values.submittedByParent
                    ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-200"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <p className="text-sm font-semibold text-gray-900">Myself (Prospective student)</p>
                <p className="mt-0.5 text-xs text-gray-500">I am enquiring about my own studies</p>
              </button>

              <button
                type="button"
                onClick={() => updateField("submittedByParent", true)}
                aria-pressed={values.submittedByParent}
                className={`rounded-xl border p-4 text-left transition ${
                  values.submittedByParent
                    ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-200"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <p className="text-sm font-semibold text-gray-900">A parent or guardian</p>
                <p className="mt-0.5 text-xs text-gray-500">I am submitting on behalf of my child / ward</p>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end border-t border-gray-100 pt-5">
            <Button type="button" onClick={handleNextFromStep1}>
              Save & Continue →
            </Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Let&apos;s find the right programme for you</h2>
              <p className="mt-1 text-sm text-gray-500">
                Choose a programme from our live catalogue, or leave it blank if you are still deciding.
              </p>
            </div>
            {!iitUnavailable && (
              <button
                type="button"
                onClick={() => {
                  setManualProgrammeMode((m) => !m);
                  updateField("programmeId", "");
                }}
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                {manualProgrammeMode ? "Pick from live catalogue instead" : "Enter programme manually / undecided"}
              </button>
            )}
          </div>

          {iitUnavailable && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
              <p className="font-semibold">{PORTAL_MESSAGES.catalogUnavailableTitle}</p>
              <p className="mt-1">{PORTAL_MESSAGES.catalogUnavailableBody}</p>
            </div>
          )}

          {!iitUnavailable && !manualProgrammeMode ? (
            <>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  1. Study level
                </p>
                <LevelSelectorCards selected={levelFilter} onSelect={setLevelFilter} />
              </div>

              <div>
                <TextInput
                  label="2. Filter programmes"
                  value={courseSearch}
                  onChange={(event) => setCourseSearch(event.target.value)}
                  placeholder="Type a course name or keyword..."
                />
              </div>

              {coursesLoading ? (
                <Spinner text="Loading live programmes..." />
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {filteredCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      selected={values.programmeId === course.id}
                      onSelect={(picked) => {
                        updateField("programmeId", picked.id);
                        updateField("programme", picked.name);
                      }}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <TextInput
                label="Preferred programme (optional — leave blank if undecided)"
                value={values.programme}
                onChange={(event) => {
                  updateField("programmeId", "");
                  updateField("programme", event.target.value);
                }}
                placeholder="e.g. BSc Computer Science or Undecided"
              />
              <p className="text-xs text-gray-500">
                If our live course catalogue is offline or you enter free text, a staff member will match your enquiry to the official programme later.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
            <TextInput
              label="Preferred intake (optional)"
              value={values.intake}
              onChange={(event) => updateField("intake", event.target.value)}
              placeholder="e.g. September 2027"
            />
            <TextInput
              label="Target year (optional)"
              inputMode="numeric"
              value={values.intakeYear}
              onChange={(event) => updateField("intakeYear", event.target.value)}
              placeholder="e.g. 2027"
            />
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-5">
            <Button type="button" variant="secondary" onClick={() => setStep(1)}>
              ← Previous
            </Button>
            <span className="text-xs text-gray-400">Step 2 of 4</span>
            <Button type="button" onClick={handleNextFromStep2}>
              Save & Continue →
            </Button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Your Details</h2>
            <p className="mt-1 text-sm text-gray-500">
              Only basic enquiry contact fields are collected here — no NIC, passport, birthday, address, exam results, or documents.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <Select
              label="Title *"
              value={values.title}
              onChange={(event) => updateField("title", event.target.value)}
              options={TITLE_OPTIONS}
              error={mergedErrors.title}
            />
            <TextInput
              label="First name *"
              value={values.firstName}
              onChange={(event) => updateField("firstName", event.target.value)}
              placeholder="First name"
              error={mergedErrors.firstName}
            />
            <TextInput
              label="Middle name"
              value={values.middleName}
              onChange={(event) => updateField("middleName", event.target.value)}
              placeholder="Optional"
              error={mergedErrors.middleName}
            />
            <TextInput
              label="Last name *"
              value={values.lastName}
              onChange={(event) => updateField("lastName", event.target.value)}
              placeholder="Surname"
              error={mergedErrors.lastName}
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-gray-900">Age group *</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  { value: "18_OR_OVER", title: "18 or over", hint: "Standard adult enquirer" },
                  { value: "UNDER_18", title: "Under 18", hint: "Requires parent / guardian details" },
                ] as { value: AgeGroup; title: string; hint: string }[]
              ).map((opt) => {
                const active = values.ageGroup === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateField("ageGroup", opt.value)}
                    aria-pressed={active}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active
                        ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-200"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-900">{opt.title}</p>
                    <p className="text-xs text-gray-500">{opt.hint}</p>
                  </button>
                );
              })}
            </div>
            {mergedErrors.ageGroup && (
              <p className="mt-1 text-xs text-red-600">{mergedErrors.ageGroup}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label="Email address *"
              type="email"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="you@example.com"
              error={mergedErrors.email}
            />
            <TextInput
              label="Mobile number *"
              value={values.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="+94771234567"
              error={mergedErrors.phone}
            />
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-gray-500">
                Enquired before? Check if your email and mobile match an existing record.
              </span>
              <Button
                type="button"
                variant="secondary"
                loading={checkingDuplicate}
                disabled={!isValidEmail(values.email) || !isValidPhone(values.phone)}
                onClick={() => {
                  const verifiedToken = emailOtp.isVerifiedFor(values.email)
                    ? emailOtp.otpToken
                    : phoneOtp.isVerifiedFor(values.phone)
                      ? phoneOtp.otpToken
                      : undefined;
                  void runDuplicateCheck(values.email, values.phone, verifiedToken);
                }}
              >
                Check for existing enquiry
              </Button>
            </div>

            {Boolean(duplicateError) && <ErrorMessage error={duplicateError} />}

            {duplicateResult && (
              <DuplicateMatchBanner
                result={duplicateResult}
                usingExisting={Boolean(values.duplicateOfRefNo)}
                onUseExisting={handleUseExistingDetails}
                onKeepNew={() => updateField("duplicateOfRefNo", "")}
                otpPrompt={{
                  target: values.email,
                  code: emailOtp.code,
                  onCodeChange: emailOtp.setCode,
                  sentTo: emailOtp.sentTo,
                  verified: emailOtp.isVerifiedFor(values.email),
                  sending: emailOtp.sending,
                  verifying: emailOtp.verifying,
                  error: emailOtp.error,
                  onSend: () => void emailOtp.requestCode(values.email),
                  onVerify: () => {
                    void (async () => {
                      const token = await emailOtp.confirmCode(values.email);
                      if (token) {
                        await runDuplicateCheck(values.email, values.phone, token);
                      }
                    })();
                  },
                }}
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-gray-900">How should we contact you? *</p>
              <div className="grid grid-cols-2 gap-2">
                {(["EMAIL", "PHONE"] as PreferredContactMethod[]).map((method) => {
                  const active = values.preferredContactMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => updateField("preferredContactMethod", method)}
                      aria-pressed={active}
                      className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {method === "EMAIL" ? "Email" : "Phone / Mobile"}
                    </button>
                  );
                })}
              </div>
            </div>

            <Select
              label="How did you hear about us? *"
              value={values.source}
              onChange={(event) => updateField("source", event.target.value)}
              options={sources.map((opt) => ({ value: opt.code, label: opt.name }))}
              error={mergedErrors.source}
            />
          </div>

          <Textarea
            label="How can we help you? (optional)"
            rows={3}
            value={values.helpMessage}
            onChange={(event) => updateField("helpMessage", event.target.value)}
            placeholder="Share any questions about intakes, scholarships, study modes, or credit exemptions..."
            error={mergedErrors.helpMessage}
          />

          {requiresGuardian(values) && (
            <GuardianSection values={values} errors={mergedErrors} onChange={updateField} />
          )}

          <div className="flex items-center justify-between border-t border-gray-100 pt-5">
            <Button type="button" variant="secondary" onClick={() => setStep(2)}>
              ← Previous
            </Button>
            <span className="text-xs text-gray-400">Step 3 of 4</span>
            <Button type="button" onClick={handleNextFromStep3}>
              Save & Continue →
            </Button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Verify Contact & Consent</h2>
            <p className="mt-1 text-sm text-gray-500">
              Verify both your email address and mobile number with a one-time code, then confirm your contact preferences.
            </p>
          </div>

          <div className="space-y-4">
            <OtpVerifyField
              label="Email verification"
              target={values.email}
              code={emailOtp.code}
              onCodeChange={emailOtp.setCode}
              sentTo={emailOtp.sentTo}
              verified={emailOtp.isVerifiedFor(values.email)}
              sending={emailOtp.sending}
              verifying={emailOtp.verifying}
              error={emailOtp.error}
              validationError={mergedErrors.emailOtp}
              onSend={() => void emailOtp.requestCode(values.email)}
              onVerify={() => void emailOtp.confirmCode(values.email)}
            />

            <OtpVerifyField
              label="Mobile SMS verification"
              target={values.phone}
              code={phoneOtp.code}
              onCodeChange={phoneOtp.setCode}
              sentTo={phoneOtp.sentTo}
              verified={phoneOtp.isVerifiedFor(values.phone)}
              sending={phoneOtp.sending}
              verifying={phoneOtp.verifying}
              error={phoneOtp.error}
              validationError={mergedErrors.phoneOtp}
              onSend={() => void phoneOtp.requestCode(values.phone)}
              onVerify={() => void phoneOtp.confirmCode(values.phone)}
            />
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-900">
            <p className="font-semibold">12-Month Data Retention & Privacy Notice</p>
            <p className="mt-1">{DELETION_NOTICE}</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
            <Checkbox
              label="I consent to the university contacting me regarding this academic enquiry (required)."
              checked={values.contactConsent}
              onChange={(event) => updateField("contactConsent", event.target.checked)}
              error={mergedErrors.contactConsent}
            />
            <Checkbox
              label="I would also like to receive updates about open days, scholarships, and upcoming intakes (optional)."
              checked={values.marketingConsent}
              onChange={(event) => updateField("marketingConsent", event.target.checked)}
            />
          </div>

          {Boolean(submitError) && <ErrorMessage error={submitError} />}

          <div className="flex items-center justify-between border-t border-gray-100 pt-5">
            <Button type="button" variant="secondary" onClick={() => setStep(3)}>
              ← Previous
            </Button>
            <span className="text-xs text-gray-400">Step 4 of 4</span>
            <Button type="button" loading={submitting} onClick={() => void handleSubmit()}>
              Submit Enquiry
            </Button>
          </div>
        </section>
      )}

      <FloatingCounsellorButton />
    </div>
  );
}

// Multi-step public enquiry wizard wrapped in Suspense for Next.js search-param prerendering.
export default function EnquiryFlowPage() {
  return (
    <Suspense fallback={<Spinner text="Loading enquiry form..." />}>
      <EnquiryFlowInner />
    </Suspense>
  );
}
