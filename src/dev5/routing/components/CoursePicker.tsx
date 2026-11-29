"use client";
import { useMemo, useState } from "react";
import type { CourseRef } from "../types";
import { s } from "../styles";

interface Props {
  courses: CourseRef[];                       // everything the manager can pick from
  selectedIds: Set<string>;                   // currently ticked
  savedIds?: Set<string>;                     // already saved in the group being edited
  otherGroups?: Record<string, string[]>;     // courseId -> names of OTHER groups that contain it
  onChange: (ids: Set<string>) => void;
}

/** Searchable multi-select course list. Search matches course name or code. */
export default function CoursePicker({ courses, selectedIds, savedIds, otherGroups, onChange }: Props) {
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return courses;
    return courses.filter((c) => (c.courseName ?? "").toLowerCase().includes(t) || (c.courseCode ?? "").toLowerCase().includes(t));
  }, [q, courses]);

  function toggle(id: string) {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    onChange(next);
  }
  function setShown(on: boolean) {
    const next = new Set(selectedIds);
    shown.forEach((c) => (on ? next.add(c.courseId) : next.delete(c.courseId)));
    onChange(next);
  }

  return (
    <div>
      <input style={s.input} placeholder="Search by course name or code" value={q} onChange={(e) => setQ(e.target.value)} />
      <div style={{ ...s.row, marginBottom: 6 }}>
        <button type="button" style={s.btn} onClick={() => setShown(true)}>Select all shown</button>
        <button type="button" style={s.btn} onClick={() => setShown(false)}>Clear shown</button>
        <span style={s.muted}>{selectedIds.size} selected</span>
      </div>
      <div style={s.list}>
        {shown.length === 0 && <div style={{ padding: 10, ...s.muted }}>No courses found</div>}
        {shown.map((c) => {
          const others = otherGroups?.[c.courseId] ?? [];
          return (
            <label key={c.courseId} style={s.item}>
              <input type="checkbox" checked={selectedIds.has(c.courseId)} onChange={() => toggle(c.courseId)} />
              <strong>{c.courseCode || c.courseId}</strong>
              <span>{c.courseName}</span>
              {savedIds?.has(c.courseId) && <span style={s.badgeGreen}>Already in this group</span>}
              {others.length > 0 && <span style={s.badgeAmber}>Also in: {others.join(", ")}</span>}
            </label>
          );
        })}
      </div>
    </div>
  );
}