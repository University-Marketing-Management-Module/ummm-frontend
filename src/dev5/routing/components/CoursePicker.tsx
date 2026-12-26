"use client";
import { useMemo } from "react";
import type { CourseRef } from "../types";
import SelectList, { PickItem } from "./SelectList";

interface Props {
  courses: CourseRef[];                       // everything the manager can pick from
  selectedIds: Set<string>;                   // courses currently added
  savedIds?: Set<string>;                     // courses already saved in the group being edited
  otherGroups?: Record<string, string[]>;     // courseId -> names of OTHER groups that contain it
  onChange: (ids: Set<string>) => void;
}

/**
 * Course list with search (name or code).
 * - "Saved in this group" (green) = this course is already stored in the group being edited
 * - "Also in: X" (brand)         = the course belongs to another group; it can still be added
 */
export default function CoursePicker({ courses, selectedIds, savedIds, otherGroups, onChange }: Props) {
  const items: PickItem[] = useMemo(
    () =>
      courses.map((c) => {
        const others = otherGroups?.[c.courseId] ?? [];
        const tags: PickItem["tags"] = [];
        if (savedIds?.has(c.courseId)) tags.push({ text: "Saved in this group", tone: "green" });
        if (others.length > 0) tags.push({ text: `Also in: ${others.join(", ")}`, tone: "brand" });
        return { id: c.courseId, title: c.courseName || c.courseId, subtitle: c.courseCode || undefined, tags };
      }),
    [courses, savedIds, otherGroups]
  );

  return (
    <SelectList
      items={items}
      selected={selectedIds}
      onChange={onChange}
      searchPlaceholder="Search by course name or code"
      noun="course"
      emptyText="No courses available from the catalogue"
      bulk
    />
  );
}