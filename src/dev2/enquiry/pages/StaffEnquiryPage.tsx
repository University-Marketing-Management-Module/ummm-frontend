"use client";

import { useState, type FormEvent } from "react";
import { useCourses } from "@/dev2/catalog/hooks/useCatalog";
import {
  Badge,
  Button,
  Checkbox,
  ErrorMessage,
  RequireAuth,
  Select,
  Textarea,
  TextInput,
} from "@/shared/components";
import GuardianSection from "../components/GuardianSection";
import { TITLE_OPTIONS } from "../constants";
import { useEnquiryActions } from "../hooks/useEnquiryActions";
import { useEnquirySources } from "../hooks/useEnquirySources";
import type {
  AgeGroup,
  EnquiryCreateResponse,
  EnquiryFormValues,
  EntryPath,
  FieldErrors,
  PreferredContactMethod,
} from "../types";
import {
  formatSourceLabel,
  normalizeSource,
  requiresGuardian,
  validateDetailsStep,
} from "../utils";

// Staff intake form for walk-in, telephone, and event enquiries (POST /api/v1/enquiries/staff, ENQUIRY_CREATE_STAFF).
export default function StaffEnquiryPage() {
  const { data: courses } = useCourses();
  const { sources } = useEnquirySources();
  const { submitting, submitError, serverFieldErrors, runSubmitStaffEnquiry } = useEnquiryActions();

  const [errors, setErrors] = useState<FieldErrors>({});
  const [created, setCreated] = useState<EnquiryCreateResponse | null>(null);
  const [values, setValues] = useState<EnquiryFormValues>({
    entryPath: "NEED_COUNSELLOR",
    submittedByParent: false,
    programmeId: "",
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
    preferredContactMethod: "PHONE",
    source: "WALK_IN",
    helpMessage: "",
    campaignId: "",
    eventId: "",
    contactConsent: true,
    marketingConsent: false,
    duplicateOfRefNo: "",
    guardianName: "",
    relationship: "MOTHER",
    guardianPhone: "",
    guardianEmail: "",
    guardianConsent: false,
  });

  function updateField<K extends keyof EnquiryFormValues>(field: K, value: EnquiryFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const stepErrors = validateDetailsStep(values);
    if (!values.contactConsent) {
      stepErrors.contactConsent = "Record enquirer contact consent before saving.";
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const parsedYear = values.intakeYear ? Number.parseInt(values.intakeYear, 10) : undefined;
    const parsedEventId = values.eventId ? Number.parseInt(values.eventId, 10) : undefined;

    const result = await runSubmitStaffEnquiry({
      title: values.title.trim(),
      firstName: values.firstName.trim(),
      middleName: values.middleName.trim() || undefined,
      lastName: values.lastName.trim(),
      ageGroup: values.ageGroup,
      source: values.source,
      phone: values.phone.trim(),
      email: values.email.trim(),
      helpMessage: values.helpMessage.trim() || undefined,
      programmeId: values.programmeId || undefined,
      programme: values.programme.trim() || undefined,
      intake: values.intake.trim() || undefined,
      intakeYear: Number.isFinite(parsedYear) ? parsedYear : undefined,
      preferredContactMethod: values.preferredContactMethod,
      entryPath: (values.entryPath || "NEED_COUNSELLOR") as EntryPath,
      contactConsent: values.contactConsent,
      marketingConsent: values.marketingConsent,
      campaignId: values.campaignId.trim() || undefined,
      eventId: Number.isFinite(parsedEventId) ? parsedEventId : undefined,
      guardian: requiresGuardian(values)
        ? {
            guardianName: values.guardianName.trim(),
            relationship: values.relationship,
            guardianPhone: values.guardianPhone.trim(),
            guardianEmail: values.guardianEmail.trim() || undefined,
            guardianConsent: values.guardianConsent,
            submittedByParent: values.submittedByParent,
          }
        : undefined,
    });

    if (result) {
      setCreated(result);
    }
  }

  const mergedErrors = { ...serverFieldErrors, ...errors };

  return (
    <RequireAuth userType="STAFF">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Staff Intake
              </span>
              <h1 className="mt-1 text-2xl font-bold text-gray-900">
                Record Walk-in, Telephone, or Event Enquiry
              </h1>
            </div>
            <Badge tone="blue">ENQUIRY_CREATE_STAFF</Badge>
          </div>

          {created && (
            <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">
                Enquiry created: <span className="font-mono">{created.refNo}</span>
              </p>
              <p className="mt-0.5 text-xs">Status: {created.status}</p>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Select
                label="Intake source *"
                value={values.source}
                onChange={(event) => updateField("source", normalizeSource(event.target.value))}
                options={sources.map((src) => ({ value: src, label: formatSourceLabel(src) }))}
              />
              <Select
                label="Entry path *"
                value={values.entryPath}
                onChange={(event) => updateField("entryPath", event.target.value as EntryPath)}
                options={[
                  { value: "NEED_COUNSELLOR", label: "Assign to Counsellor" },
                  { value: "KNOW_PROCESS", label: "Self-Service Application" },
                ]}
              />
              <Select
                label="Age group *"
                value={values.ageGroup}
                onChange={(event) => updateField("ageGroup", event.target.value as AgeGroup)}
                options={[
                  { value: "18_OR_OVER", label: "18 or over" },
                  { value: "UNDER_18", label: "Under 18" },
                ]}
              />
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
                error={mergedErrors.firstName}
              />
              <TextInput
                label="Middle name"
                value={values.middleName}
                onChange={(event) => updateField("middleName", event.target.value)}
              />
              <TextInput
                label="Last name *"
                value={values.lastName}
                onChange={(event) => updateField("lastName", event.target.value)}
                error={mergedErrors.lastName}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <TextInput
                label="Email address *"
                type="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                error={mergedErrors.email}
              />
              <TextInput
                label="Mobile / telephone *"
                value={values.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                error={mergedErrors.phone}
              />
              <Select
                label="Preferred contact *"
                value={values.preferredContactMethod}
                onChange={(event) =>
                  updateField("preferredContactMethod", event.target.value as PreferredContactMethod)
                }
                options={[
                  { value: "PHONE", label: "Phone" },
                  { value: "EMAIL", label: "Email" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {courses && courses.length > 0 ? (
                <Select
                  label="Programme (live catalogue)"
                  value={values.programmeId}
                  onChange={(event) => {
                    const id = event.target.value;
                    const found = courses.find((c) => c.id === id);
                    updateField("programmeId", id);
                    updateField("programme", found ? found.name : "");
                  }}
                  placeholder="Select programme or type manually..."
                  options={courses.map((c) => ({ value: c.id, label: c.name }))}
                />
              ) : (
                <TextInput
                  label="Programme (free text)"
                  value={values.programme}
                  onChange={(event) => updateField("programme", event.target.value)}
                />
              )}
              <TextInput
                label="Event ID (optional)"
                inputMode="numeric"
                value={values.eventId}
                onChange={(event) => updateField("eventId", event.target.value)}
                placeholder="e.g. 12"
              />
            </div>

            <Textarea
              label="Discussion / help notes"
              rows={3}
              value={values.helpMessage}
              onChange={(event) => updateField("helpMessage", event.target.value)}
              error={mergedErrors.helpMessage}
            />

            {requiresGuardian(values) && (
              <GuardianSection values={values} errors={mergedErrors} onChange={updateField} />
            )}

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <Checkbox
                label="Enquirer granted verbal/written consent to be contacted regarding this enquiry."
                checked={values.contactConsent}
                onChange={(event) => updateField("contactConsent", event.target.checked)}
                error={mergedErrors.contactConsent}
              />
              <Checkbox
                label="Enquirer opted in to marketing communications."
                checked={values.marketingConsent}
                onChange={(event) => updateField("marketingConsent", event.target.checked)}
              />
            </div>

            {Boolean(submitError) && <ErrorMessage error={submitError} />}

            <div className="flex justify-end border-t border-gray-100 pt-4">
              <Button type="submit" loading={submitting}>
                Create Enquiry
              </Button>
            </div>
          </form>
        </div>
      </div>
    </RequireAuth>
  );
}
