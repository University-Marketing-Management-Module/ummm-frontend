"use client";
import { useAsync } from "@/shared/hooks/useAsync";
import { getCourses, getIntakes } from "../api";
import type { CourseIntake } from "../types";

// The programme choices of the details form (DEV02 catalog): all programmes, and the intakes
// of the programme that is selected now (its id). Failing lists leave the form as free text.
export function useCourseOptions(programmeId: string) {
    const courses = useAsync(() => getCourses(), []);
    const selected = courses.data?.find((c) => c.id === programmeId) ?? null;
    const intakes = useAsync(
        () => (selected ? getIntakes(selected.id) : Promise.resolve([] as CourseIntake[])),
        [selected?.id],
    );
    return { courses, selected, intakes };
}