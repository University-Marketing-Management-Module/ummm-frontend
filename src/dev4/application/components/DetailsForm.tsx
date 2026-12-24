"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, ErrorMessage, TextInput } from "@/shared/components";
import { updateDetails } from "../api";
import { DETAIL_FIELDS, MESSAGES } from "../constants";
import { tokensOf } from "../hooks/useApplicationAccess";
import type { ApplicationDetails, DetailsForm as DetailsFormValues, StoredAccess } from "../types";
import { fieldErrors, toDetailsForm, toDetailsRequest } from "../utils";

type Props = { access: StoredAccess; details: ApplicationDetails; onSaved: () => void };

// The personal and course details form (FR-APP-05). It can be saved half filled.
export default function DetailsForm({ access, details, onSaved }: Props) {
    const [values, setValues] = useState<DetailsFormValues>(() => toDetailsForm(details, access.preferredProgramme));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const [saved, setSaved] = useState(false);
    const errors = fieldErrors(error);

    async function save(event: FormEvent) {
        event.preventDefault();
        setSaving(true);
        setError(null);
        setSaved(false);
        try {
            await updateDetails(access.applicationId, toDetailsRequest(values), tokensOf(access));
            setSaved(true);
            onSaved();
        } catch (e) {
            setError(e);
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={save} className="max-w-xl">
            {details.detailsLocked && (
                <p className="mb-4 rounded border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
                    An offer was issued, so your details can no longer be changed.
                </p>
            )}
            {details.missingDetails.length > 0 && (
                <p className="mb-4 text-sm text-gray-600">Still to fill in: {details.missingDetails.join(", ")}.</p>
            )}
            <ErrorMessage error={error} />
            {DETAIL_FIELDS.map(({ key, label, maxLength }) => (
                <TextInput
                    key={key}
                    label={label}
                    value={values[key]}
                    maxLength={maxLength}
                    disabled={details.detailsLocked}
                    error={errors[key]}
                    onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                />
            ))}
            {saved && <p className="mb-4 text-sm text-green-700">{MESSAGES.detailsSaved}</p>}
            <Button type="submit" loading={saving} disabled={details.detailsLocked}>Save details</Button>
        </form>
    );
}