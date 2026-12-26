"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Button, ErrorMessage, Select, TextInput } from "@/shared/components";
import { updateDetails } from "../api";
import { DETAIL_FIELDS, MESSAGES } from "../constants";
import { tokensOf } from "../hooks/useApplicationAccess";
import { useCourseOptions } from "../hooks/useCourseOptions";
import type { ApplicationDetails, DetailKey, DetailsForm as DetailsFormValues, Option, StoredAccess } from "../types";
import { fieldErrors, matchCourse, openIntakeOptions, prettyLabel, toDetailsForm, toDetailsRequest, withCurrent } from "../utils";

type Props = { access: StoredAccess; details: ApplicationDetails; onSaved: () => void };

// How one field is shown: null = free text, otherwise a dropdown.
type Choices = { options: Option[]; placeholder?: string; disabled?: boolean } | null;

// The personal and course details form (FR-APP-05). It can be saved half filled.
// Programme, branch, study mode and intake are dropdowns filled from the course catalog. The programme
// must be a catalog programme, because the document checklist is looked up by it (FR-APP-07).
export default function DetailsForm({ access, details, onSaved }: Props) {
    const [values, setValues] = useState<DetailsFormValues>(() => toDetailsForm(details, null));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const [saved, setSaved] = useState(false);
    const errors = fieldErrors(error);
    const { courses, selected, intakes } = useCourseOptions(values.programme);
    const courseList = courses.data ?? [];
    const useLists = courseList.length > 0;

    // An empty programme starts with the programme of the enquiry (as a catalog programme if it matches one).
    useEffect(() => {
        if (!access.preferredProgramme) return;
        if (courses.data) {
            const match = matchCourse(courses.data, access.preferredProgramme);
            if (match) setValues((v) => (v.programme ? v : { ...v, programme: match.id }));
        } else if (courses.error) {
            setValues((v) => (v.programme ? v : { ...v, programme: access.preferredProgramme ?? "" }));
        }
    }, [courses.data, courses.error, access.preferredProgramme]);

    function choicesFor(key: DetailKey): Choices {
        if (!useLists) return null;
        if (key === "programme") {
            const options = courseList.map((c) => ({ value: c.id, label: c.name }));
            return { options: withCurrent(options, values.programme), placeholder: "Choose a programme" };
        }
        if (key !== "branch" && key !== "studyMode" && key !== "intake") return null;
        if (!selected) return { options: [], placeholder: "Choose a programme first", disabled: true };

        let list: Option[];
        if (key === "branch") list = selected.branches.map((b) => ({ value: b, label: b }));
        else if (key === "studyMode") list = selected.studyModes.map((m) => ({ value: m, label: prettyLabel(m) }));
        else list = openIntakeOptions(intakes.data ?? []);
        return list.length === 0 ? null : { options: withCurrent(list, values[key]) };
    }

    function change(key: DetailKey, value: string) {
        // The other course fields depend on the programme, so a new programme clears them.
        if (key === "programme") setValues({ ...values, programme: value, branch: "", studyMode: "", intake: "" });
        else setValues({ ...values, [key]: value });
    }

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
                <p className="mb-4 rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
                    An offer was issued, so your details can no longer be changed.
                </p>
            )}
            {details.missingDetails.length > 0 && (
                <p className="mb-4 text-sm text-gray-600">Still to fill in: {details.missingDetails.join(", ")}.</p>
            )}
            <ErrorMessage error={error} />
            {DETAIL_FIELDS.map(({ key, label, maxLength }) => {
                const choices = choicesFor(key);
                if (choices === null) {
                    return (
                        <TextInput
                            key={key}
                            label={label}
                            value={values[key]}
                            maxLength={maxLength}
                            disabled={details.detailsLocked}
                            error={errors[key]}
                            onChange={(e) => change(key, e.target.value)}
                        />
                    );
                }
                return (
                    <Select
                        key={key}
                        label={label}
                        options={choices.options}
                        placeholder={choices.placeholder}
                        value={values[key]}
                        disabled={details.detailsLocked || choices.disabled}
                        error={errors[key]}
                        onChange={(e) => change(key, e.target.value)}
                    />
                );
            })}
            {saved && <p className="mb-4 text-sm text-green-700">{MESSAGES.detailsSaved}</p>}
            <Button type="submit" loading={saving} disabled={details.detailsLocked}>Save details</Button>
        </form>
    );
}