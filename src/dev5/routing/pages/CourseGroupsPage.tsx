"use client";
import { useEffect, useMemo, useState } from "react";
import CoursePicker from "../components/CoursePicker";
import { createCourseGroup, deleteCourseGroup, errMsg, fetchCatalogue, listCourseGroups, updateCourseGroup } from "../api";
import { s } from "../styles";
import type { CourseGroup, CourseRef } from "../types";

/** Course Groups page: the Marketing Manager creates groups and picks courses from the catalogue. */
export default function CourseGroupsPage() {
  const [groups, setGroups] = useState<CourseGroup[]>([]);
  const [catalogue, setCatalogue] = useState<CourseRef[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);   // null = creating a new group
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    try { setGroups(await listCourseGroups()); } catch (e) { setError(errMsg(e)); }
    try { setCatalogue(await fetchCatalogue()); } catch (e) { setError("Could not load the course catalogue: " + errMsg(e)); }
  }
  useEffect(() => { load(); }, []);

  const editing = groups.find((g) => g.id === editingId) ?? null;
  const savedIds = useMemo(() => new Set((editing?.courses ?? []).map((c) => c.courseId)), [editing]);

  // courseId -> names of the OTHER groups that contain it (shown as a hint, never blocks selection)
  const otherGroups = useMemo(() => {
    const map: Record<string, string[]> = {};
    groups.filter((g) => g.id !== editingId).forEach((g) =>
      g.courses.forEach((c) => (map[c.courseId] = [...(map[c.courseId] ?? []), g.name])));
    return map;
  }, [groups, editingId]);

  // catalogue plus any saved course that is no longer in the catalogue, so it can still be unticked
  const pickable = useMemo(() => {
    const ids = new Set(catalogue.map((c) => c.courseId));
    return [...catalogue, ...(editing?.courses ?? []).filter((c) => !ids.has(c.courseId))];
  }, [catalogue, editing]);

  function startNew() { setEditingId(null); setName(""); setActive(true); setSelected(new Set()); setError(""); setMsg(""); }
  function startEdit(g: CourseGroup) {
    setEditingId(g.id); setName(g.name); setActive(g.active);
    setSelected(new Set(g.courses.map((c) => c.courseId))); setError(""); setMsg("");   // existing courses are pre-ticked
  }

  async function save() {
    setError(""); setMsg("");
    if (!name.trim()) { setError("Enter a group name"); return; }
    const byId = new Map(pickable.map((c) => [c.courseId, c]));
    const courses = [...selected].map((id) => byId.get(id)).filter((c): c is CourseRef => !!c);
    try {
      if (editingId === null) await createCourseGroup({ name, active, courses });
      else await updateCourseGroup(editingId, { name, active, courses });
      setMsg("Saved");
      startNew();
      await load();
    } catch (e) { setError(errMsg(e)); }
  }

  async function toggleActive(g: CourseGroup) {
    try { await updateCourseGroup(g.id, { name: g.name, active: !g.active }); await load(); }   // courses omitted = unchanged
    catch (e) { setError(errMsg(e)); }
  }

  async function remove(g: CourseGroup) {
    if (!confirm(`Delete course group "${g.name}"?`)) return;
    try { await deleteCourseGroup(g.id); if (editingId === g.id) startNew(); await load(); }
    catch (e) { setError(errMsg(e)); }   // e.g. "used by a counsellor group - deactivate it instead"
  }

  return (
    <div style={s.page}>
      <h1>Course Groups</h1>
      {error && <div style={s.error}>{error}</div>}
      {msg && <div style={s.ok}>{msg}</div>}
      <div style={s.grid}>
        <div>
          <div style={{ ...s.row, justifyContent: "space-between", marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>Groups</h3>
            <button style={s.btnPrimary} onClick={startNew}>+ New group</button>
          </div>
          {groups.length === 0 && <p style={s.muted}>No course groups yet</p>}
          {groups.map((g) => (
            <div key={g.id} style={{ ...s.card, borderColor: g.id === editingId ? "#1f4fd8" : "#ddd" }}>
              <strong>{g.name}</strong>
              <span style={g.active ? s.badgeGreen : s.badgeGrey}>{g.active ? "Active" : "Inactive"}</span>
              <div style={s.muted}>{g.courses.length} course(s)</div>
              <div style={{ ...s.row, marginTop: 8 }}>
                <button style={s.btn} onClick={() => startEdit(g)}>Edit</button>
                <button style={s.btn} onClick={() => toggleActive(g)}>{g.active ? "Deactivate" : "Activate"}</button>
                <button style={s.btnDanger} onClick={() => remove(g)}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        <div style={s.card}>
          <h3 style={{ marginTop: 0 }}>{editingId === null ? "New course group" : `Edit: ${editing?.name ?? ""}`}</h3>
          <input style={s.input} placeholder="Group name (e.g. Computing)" value={name} onChange={(e) => setName(e.target.value)} />
          <label style={{ display: "block", marginBottom: 12 }}>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active
          </label>
          <h4>Courses</h4>
          <CoursePicker courses={pickable} selectedIds={selected} savedIds={savedIds} otherGroups={otherGroups} onChange={setSelected} />
          <div style={{ ...s.row, marginTop: 12 }}>
            <button style={s.btnPrimary} onClick={save}>{editingId === null ? "Create group" : "Save changes"}</button>
            {editingId !== null && <button style={s.btn} onClick={startNew}>Cancel</button>}
          </div>
        </div>
      </div>
    </div>
  );
}