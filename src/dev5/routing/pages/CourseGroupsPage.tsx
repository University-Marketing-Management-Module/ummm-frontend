"use client";
// SCREEN: course group management. API: /course-groups.
// TODO: move state into hooks/, replace CSS module with Tailwind and shared components.
import { useEffect, useMemo, useRef, useState } from "react";
import CoursePicker from "../components/CoursePicker";
import { EmptyState, ErrorBox, ListSkeleton, PageHeader, Switch, Toast, explainError, useToast } from "../components/Ui";
import type { FriendlyError } from "../components/Ui";
import { createCourseGroup, deleteCourseGroup, fetchCatalogue, listCourseGroups, updateCourseGroup } from "../api";
import s from "../groups.module.css";
import type { CourseGroup, CourseRef } from "../types";

/**
 * Course Groups page.
 * The Marketing Manager creates a group (e.g. Computing), picks courses from the university catalogue,
 * edits groups, and activates / deactivates / deletes them.
 */
export default function CourseGroupsPage() {
  // ----- data from the server -----
  const [groups, setGroups] = useState<CourseGroup[]>([]);
  const [catalogue, setCatalogue] = useState<CourseRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [listError, setListError] = useState<FriendlyError | null>(null);
  const [catalogueError, setCatalogueError] = useState<FriendlyError | null>(null);

  // ----- form state (right side) -----
  const [editingId, setEditingId] = useState<number | null>(null);   // null = creating a new group
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());  // courseIds added to the group
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState<FriendlyError | null>(null);
  const [saving, setSaving] = useState(false);

  // ----- list state (left side) -----
  const [listQ, setListQ] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);   // group waiting for "Yes, delete"
  const [justSavedId, setJustSavedId] = useState<number | null>(null);

  // formKey changes on "Edit" / "New": it replays the highlight animation and triggers scroll + focus
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const { toast, show } = useToast();

  // ----- loading -----
  async function loadGroups() {
    try { setGroups(await listCourseGroups()); setListError(null); }
    catch (e) { setListError(explainError(e)); }
    setLoading(false);
  }
  async function loadCatalogue() {
    setCatalogueLoading(true);
    try { setCatalogue(await fetchCatalogue()); setCatalogueError(null); }
    catch (e) { setCatalogueError({ message: "Could not load the course catalogue.", hint: explainError(e).message }); }
    setCatalogueLoading(false);
  }
  useEffect(() => { loadGroups(); loadCatalogue(); }, []);

  // When the user presses Edit / New: scroll the form into view and focus the name field
  useEffect(() => {
    if (formKey === 0) return;
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  }, [formKey]);

  // ----- derived data -----
  const editing = groups.find((g) => g.id === editingId) ?? null;
  const savedIds = useMemo(() => new Set((editing?.courses ?? []).map((c) => c.courseId)), [editing]);

  // courseId -> names of the OTHER groups that contain it (shown as an amber hint, never blocks adding)
  const otherGroups = useMemo(() => {
    const map: Record<string, string[]> = {};
    groups.filter((g) => g.id !== editingId).forEach((g) =>
      g.courses.forEach((c) => (map[c.courseId] = [...(map[c.courseId] ?? []), g.name])));
    return map;
  }, [groups, editingId]);

  // catalogue + saved courses that disappeared from the catalogue (so they can still be removed)
  const pickable = useMemo(() => {
    const ids = new Set(catalogue.map((c) => c.courseId));
    return [...catalogue, ...(editing?.courses ?? []).filter((c) => !ids.has(c.courseId))];
  }, [catalogue, editing]);

  const visibleGroups = groups.filter((g) => g.name.toLowerCase().includes(listQ.trim().toLowerCase()));

  // ----- form actions -----
  function resetForm() {
    setEditingId(null); setName(""); setActive(true); setSelected(new Set());
    setNameError(""); setFormError(null);
  }
  function startNew() { resetForm(); setFormKey((k) => k + 1); }
  function startEdit(g: CourseGroup) {
    setEditingId(g.id); setName(g.name); setActive(g.active);
    setSelected(new Set(g.courses.map((c) => c.courseId)));   // existing courses are already added
    setNameError(""); setFormError(null); setConfirmId(null);
    setFormKey((k) => k + 1);
  }

  async function save() {
    const trimmed = name.trim();
    setFormError(null);
    if (!trimmed) {
      setNameError("Please enter a group name, for example Computing.");
      nameRef.current?.focus();
      return;
    }
    setNameError("");
    const byId = new Map(pickable.map((c) => [c.courseId, c]));
    const courses = [...selected].map((id) => byId.get(id)).filter((c): c is CourseRef => !!c);

    setSaving(true);
    try {
      const saved = editingId === null
        ? await createCourseGroup({ name: trimmed, active, courses })
        : await updateCourseGroup(editingId, { name: trimmed, active, courses });
      show(editingId === null ? `Course group “${saved.name}” created` : `Changes to “${saved.name}” saved`);
      setJustSavedId(saved.id);
      window.setTimeout(() => setJustSavedId(null), 2200);   // card flashes green for 2 seconds
      resetForm();
      await loadGroups();
    } catch (e) {
      setFormError(explainError(e));   // stays visible next to the Save button
    } finally {
      setSaving(false);
    }
  }

  // ----- list actions -----
  async function toggleActive(g: CourseGroup) {
    try {
      await updateCourseGroup(g.id, { name: g.name, active: !g.active });   // courses left out = unchanged
      show(`“${g.name}” ${g.active ? "deactivated" : "activated"}`);
      if (editingId === g.id) setActive(!g.active);
      await loadGroups();
    } catch (e) { setListError(explainError(e)); }
  }
  async function remove(g: CourseGroup) {
    try {
      await deleteCourseGroup(g.id);
      show(`“${g.name}” deleted`);
      if (editingId === g.id) resetForm();
      setConfirmId(null);
      await loadGroups();
    } catch (e) { setConfirmId(null); setListError(explainError(e)); }   // e.g. used by a counsellor group
  }

  return (
    <div className={s.shell}>
      <div className={s.page}>
        <Toast toast={toast} />
        <PageHeader
          active="course"
          title="Course Groups"
          subtitle="Group related courses together (for example Computing or Business). Counsellor groups then handle enquiries for whole course groups."
        />

        <div className={s.layout}>
          {/* ================= LEFT: existing groups ================= */}
          <section className={s.listCol}>
            <div className={s.panelHead}>
              <h2 className={s.panelTitle}>Your course groups {groups.length > 0 && <span className={s.count}>{groups.length}</span>}</h2>
              <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={startNew}>+ New group</button>
            </div>

            <ErrorBox error={listError} onClose={() => setListError(null)} />
            {groups.length > 3 && (
              <input className={s.input} placeholder="Search groups by name" value={listQ} onChange={(e) => setListQ(e.target.value)} />
            )}

            {loading ? <ListSkeleton /> : groups.length === 0 ? (
              <EmptyState title="No course groups yet" text="Use the form on the right to create your first group, then add courses to it." />
            ) : visibleGroups.length === 0 ? (
              <EmptyState title="No groups match your search" text="Try a different name." />
            ) : (
              visibleGroups.map((g) => (
                <article key={g.id} className={`${s.card} ${g.id === editingId ? s.cardActive : ""} ${g.id === justSavedId ? s.cardSaved : ""}`}>
                  <div className={s.cardTop}>
                    <h3 className={s.cardTitle}>{g.name}</h3>
                    <span className={`${s.badge} ${g.active ? s.badgeGreen : s.badgeGrey}`}>{g.active ? "Active" : "Inactive"}</span>
                  </div>
                  <p className={s.cardMeta}>
                    {g.courses.length} {g.courses.length === 1 ? "course" : "courses"}
                    {g.courses.length > 0 && " · " + g.courses.slice(0, 3).map((c) => c.courseName || c.courseId).join(", ") + (g.courses.length > 3 ? ` +${g.courses.length - 3} more` : "")}
                  </p>

                  {confirmId === g.id ? (
                    // second step of delete: confirm inside the card
                    <div className={s.confirmRow}>
                      <span>Delete this group?</span>
                      <button type="button" className={`${s.btn} ${s.btnSm} ${s.btnDangerSolid}`} onClick={() => remove(g)}>Yes, delete</button>
                      <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setConfirmId(null)}>Keep</button>
                    </div>
                  ) : (
                    <div className={s.cardActions}>
                      <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => startEdit(g)}>Edit</button>
                      <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => toggleActive(g)}>{g.active ? "Deactivate" : "Activate"}</button>
                      <button type="button" className={`${s.btn} ${s.btnSm} ${s.btnDanger}`} onClick={() => setConfirmId(g.id)}>Delete</button>
                    </div>
                  )}
                </article>
              ))
            )}
          </section>

          {/* ================= RIGHT: create / edit form ================= */}
          <div
            key={formKey}
            ref={formRef}
            className={`${s.panel} ${s.sticky} ${editing ? s.panelEditing : ""} ${formKey > 0 ? s.flash : ""}`}
          >
            {editing && (
              <div className={s.modeBanner}>
                <span>Editing <strong>{editing.name}</strong></span>
                <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={startNew}>Cancel</button>
              </div>
            )}
            <h2 className={s.panelTitle} style={{ marginBottom: 4 }}>{editing ? "Edit course group" : "New course group"}</h2>
            <p className={s.panelHelp}>Name the group, then add the courses it should contain. A course can belong to several groups.</p>

            <div className={s.section}>
              <div className={s.sectionHead}><span className={s.step}>1</span> Group name</div>
              <input
                ref={nameRef}
                className={`${s.input} ${nameError ? s.inputError : ""}`}
                placeholder="e.g. Computing, Business, Engineering"
                value={name}
                onChange={(e) => { setName(e.target.value); setNameError(""); }}
                onKeyDown={(e) => { if (e.key === "Enter") save(); }}
              />
              {nameError && <div className={s.fieldError}>{nameError}</div>}
              <Switch checked={active} onChange={setActive} label="Active" hint="inactive groups are kept but not used" />
            </div>

            <div className={s.section}>
              <div className={s.sectionHead}>
                <span className={s.step}>2</span> Courses <span className={s.optional}>({selected.size} added)</span>
              </div>
              {catalogueLoading ? <ListSkeleton /> : catalogueError ? (
                <>
                  <ErrorBox error={catalogueError} />
                  <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={loadCatalogue}>Try again</button>
                </>
              ) : (
                <CoursePicker courses={pickable} selectedIds={selected} savedIds={savedIds} otherGroups={otherGroups} onChange={setSelected} />
              )}
            </div>

            <ErrorBox error={formError} onClose={() => setFormError(null)} />
            <div className={s.footer}>
              <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={save} disabled={saving}>
                {saving && <span className={s.spinner} />}
                {saving ? "Saving…" : editing ? "Save changes" : "Create group"}
              </button>
              {editing && <button type="button" className={s.btn} onClick={startNew} disabled={saving}>Cancel</button>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}