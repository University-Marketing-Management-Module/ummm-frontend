"use client";
// SCREEN: counsellor group management. API: /counsellor-groups.
// TODO: move state into hooks/, replace CSS module with Tailwind and shared components.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import CoursePicker from "../components/CoursePicker";
import SelectList from "../components/SelectList";
import type { PickItem } from "../components/SelectList";
import { EmptyState, ErrorBox, ListSkeleton, PageHeader, Switch, Toast, explainError, useToast } from "../components/Ui";
import type { FriendlyError } from "../components/Ui";
import { createCounsellorGroup, fetchCatalogue, fetchStaff, listCounsellorGroups, listCourseGroups, updateCounsellorGroup } from "../api";
import s from "../groups.module.css";
import type { CounsellorGroup, CourseGroup, CourseRef, MemberRole, StaffUser } from "../types";

/**
 * Counsellor Groups page.
 * The Marketing Manager creates a group, links one or more Course Groups, adds staff as counsellors,
 * optionally adds individual courses, and activates / deactivates the group.
 * A staff member (including a Marketing Manager) can be in many groups.
 */
export default function CounsellorGroupsPage() {
  // ----- data from the server -----
  const [groups, setGroups] = useState<CounsellorGroup[]>([]);
  const [courseGroups, setCourseGroups] = useState<CourseGroup[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [catalogue, setCatalogue] = useState<CourseRef[]>([]);
  const [catalogueLoaded, setCatalogueLoaded] = useState(false);   // the catalogue is loaded only when needed
  const [catalogueLoading, setCatalogueLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<FriendlyError | null>(null);
  const [staffError, setStaffError] = useState<FriendlyError | null>(null);
  const [catalogueError, setCatalogueError] = useState<FriendlyError | null>(null);

  // ----- form state (right side) -----
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [cgIds, setCgIds] = useState<Set<string>>(new Set());          // linked course group ids
  const [directIds, setDirectIds] = useState<Set<string>>(new Set());  // directly picked course ids
  const [staffIds, setStaffIds] = useState<Set<string>>(new Set());    // staff ids added as counsellors
  const [showDirect, setShowDirect] = useState(false);
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState<FriendlyError | null>(null);
  const [saving, setSaving] = useState(false);

  // ----- list state (left side) -----
  const [listQ, setListQ] = useState("");
  const [justSavedId, setJustSavedId] = useState<number | null>(null);
  const [formKey, setFormKey] = useState(0);   // changes on Edit/New: replays highlight, scrolls, focuses
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const { toast, show } = useToast();

  // ----- loading -----
  async function loadGroups() {
    try { setGroups(await listCounsellorGroups()); setListError(null); }
    catch (e) { setListError(explainError(e)); }
    setLoading(false);
  }
  async function loadOthers() {
    try { setCourseGroups(await listCourseGroups()); } catch (e) { setListError(explainError(e)); }
    try { setStaff(await fetchStaff()); setStaffError(null); }
    catch (e) { setStaffError({ message: "Could not load the staff list.", hint: explainError(e).message }); }
  }
  async function loadCatalogue() {
    setCatalogueLoading(true);
    try { setCatalogue(await fetchCatalogue()); setCatalogueError(null); setCatalogueLoaded(true); }
    catch (e) { setCatalogueError({ message: "Could not load the course catalogue.", hint: explainError(e).message }); }
    setCatalogueLoading(false);
  }
  useEffect(() => { loadGroups(); loadOthers(); }, []);

  // load the catalogue only when the optional "individual courses" section is opened
  useEffect(() => { if (showDirect && !catalogueLoaded && !catalogueLoading) loadCatalogue(); }, [showDirect]);

  // scroll the form into view and focus the name field on Edit / New
  useEffect(() => {
    if (formKey === 0) return;
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  }, [formKey]);

  // ----- derived data -----
  const editing = groups.find((g) => g.id === editingId) ?? null;

  // course groups as list rows
  const courseGroupItems: PickItem[] = useMemo(() => courseGroups.map((cg) => ({
    id: String(cg.id),
    title: cg.name,
    subtitle: `${cg.courses.length} ${cg.courses.length === 1 ? "course" : "courses"}` +
      (cg.courses.length > 0 ? " · " + cg.courses.slice(0, 3).map((c) => c.courseName || c.courseId).join(", ") + (cg.courses.length > 3 ? "…" : "") : ""),
    tags: cg.active ? undefined : [{ text: "Inactive", tone: "grey" as const }],
  })), [courseGroups]);

  // staff + current members who are missing from the staff list (so they can still be removed)
  const staffList = useMemo(() => {
    const ids = new Set(staff.map((x) => x.id));
    const extra = (editing?.members ?? []).filter((m) => !ids.has(m.staffId))
      .map((m) => ({ id: m.staffId, name: m.displayName ?? `Staff ${m.staffId}` } as StaffUser));
    return [...staff, ...extra];
  }, [staff, editing]);
  const staffItems: PickItem[] = useMemo(
    () => staffList.map((x) => ({ id: String(x.id), title: x.name, subtitle: x.email })), [staffList]);

  const pickable = useMemo(() => {
    const ids = new Set(catalogue.map((c) => c.courseId));
    return [...catalogue, ...(editing?.directCourses ?? []).filter((c) => !ids.has(c.courseId))];
  }, [catalogue, editing]);

  const visibleGroups = groups.filter((g) => g.name.toLowerCase().includes(listQ.trim().toLowerCase()));

  // ----- form actions -----
  function resetForm() {
    setEditingId(null); setName(""); setActive(true);
    setCgIds(new Set()); setDirectIds(new Set()); setStaffIds(new Set());
    setShowDirect(false); setNameError(""); setFormError(null);
  }
  function startNew() { resetForm(); setFormKey((k) => k + 1); }
  function startEdit(g: CounsellorGroup) {
    setEditingId(g.id); setName(g.name); setActive(g.active);
    setCgIds(new Set(g.courseGroups.map((c) => String(c.id))));
    setDirectIds(new Set(g.directCourses.map((c) => c.courseId)));
    setStaffIds(new Set(g.members.map((m) => String(m.staffId))));
    setShowDirect(g.directCourses.length > 0);
    setNameError(""); setFormError(null);
    setFormKey((k) => k + 1);
  }

  async function save() {
    const trimmed = name.trim();
    setFormError(null);
    if (!trimmed) {
      setNameError("Please enter a group name, for example Computing Counsellors.");
      nameRef.current?.focus();
      return;
    }
    setNameError("");

    const byCourse = new Map(pickable.map((c) => [c.courseId, c]));
    const byStaff = new Map(staffList.map((x) => [String(x.id), x]));
    const oldRole = new Map<string, MemberRole>((editing?.members ?? []).map((m) => [String(m.staffId), m.memberRole]));
    const body = {
      name: trimmed,
      active,
      courseGroupIds: [...cgIds].map(Number),
      directCourses: [...directIds].map((id) => byCourse.get(id)).filter((c): c is CourseRef => !!c),
      members: [...staffIds].map((id) => ({
        staffId: Number(id),
        displayName: byStaff.get(id)?.name,
        memberRole: oldRole.get(id) ?? ("COUNSELLOR" as MemberRole),   // keep existing roles
      })),
    };

    setSaving(true);
    try {
      const saved = editingId === null ? await createCounsellorGroup(body) : await updateCounsellorGroup(editingId, body);
      show(editingId === null ? `Counsellor group “${saved.name}” created` : `Changes to “${saved.name}” saved`);
      setJustSavedId(saved.id);
      window.setTimeout(() => setJustSavedId(null), 2200);
      resetForm();
      await loadGroups();
    } catch (e) {
      setFormError(explainError(e));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(g: CounsellorGroup) {
    try {
      await updateCounsellorGroup(g.id, { name: g.name, active: !g.active });   // other fields left out = unchanged
      show(`“${g.name}” ${g.active ? "deactivated" : "activated"}`);
      if (editingId === g.id) setActive(!g.active);
      await loadGroups();
    } catch (e) { setListError(explainError(e)); }
  }

  return (
    <div className={s.shell}>
      <div className={s.page}>
        <Toast toast={toast} />
        <PageHeader
          active="counsellor"
          title="Counsellor Groups"
          subtitle="Choose which course groups a team of counsellors handles, and who is on the team. New enquiries are shared between the counsellors in the matching group."
        />

        <div className={s.layout}>
          {/* ================= LEFT: existing groups ================= */}
          <section className={s.listCol}>
            <div className={s.panelHead}>
              <h2 className={s.panelTitle}>Your counsellor groups {groups.length > 0 && <span className={s.count}>{groups.length}</span>}</h2>
              <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={startNew}>+ New group</button>
            </div>

            <ErrorBox error={listError} onClose={() => setListError(null)} />
            {groups.length > 3 && (
              <input className={s.input} placeholder="Search groups by name" value={listQ} onChange={(e) => setListQ(e.target.value)} />
            )}

            {loading ? <ListSkeleton /> : groups.length === 0 ? (
              <EmptyState title="No counsellor groups yet" text="Use the form on the right to create one. Create your Course Groups first if you haven't already." />
            ) : visibleGroups.length === 0 ? (
              <EmptyState title="No groups match your search" text="Try a different name." />
            ) : (
              visibleGroups.map((g) => (
                <article key={g.id} className={`${s.card} ${g.id === editingId ? s.cardActive : ""} ${g.id === justSavedId ? s.cardSaved : ""}`}>
                  <div className={s.cardTop}>
                    <h3 className={s.cardTitle}>{g.name}</h3>
                    <span className={`${s.badge} ${g.active ? s.badgeGreen : s.badgeGrey}`}>{g.active ? "Active" : "Inactive"}</span>
                  </div>

                  {g.courseGroups.length > 0 ? (
                    <div className={s.miniChips}>{g.courseGroups.map((c) => <span key={c.id} className={s.miniChip}>{c.name}</span>)}</div>
                  ) : (
                    <p className={s.cardMeta}>No course groups linked yet</p>
                  )}
                  <p className={s.cardMeta}>
                    {g.members.length} {g.members.length === 1 ? "counsellor" : "counsellors"}
                    {g.members.length > 0 && " · " + g.members.slice(0, 4).map((m) => m.displayName ?? m.staffId).join(", ") + (g.members.length > 4 ? ` +${g.members.length - 4} more` : "")}
                    {g.directCourses.length > 0 && ` · ${g.directCourses.length} direct course(s)`}
                  </p>

                  <div className={s.cardActions}>
                    <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => startEdit(g)}>Edit</button>
                    <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => toggleActive(g)}>{g.active ? "Deactivate" : "Activate"}</button>
                  </div>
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
            <h2 className={s.panelTitle} style={{ marginBottom: 4 }}>{editing ? "Edit counsellor group" : "New counsellor group"}</h2>
            <p className={s.panelHelp}>Name the group, link the course groups it handles, then add the counsellors.</p>

            {/* Step 1: name + active */}
            <div className={s.section}>
              <div className={s.sectionHead}><span className={s.step}>1</span> Group name</div>
              <input
                ref={nameRef}
                className={`${s.input} ${nameError ? s.inputError : ""}`}
                placeholder="e.g. Computing Counsellors"
                value={name}
                onChange={(e) => { setName(e.target.value); setNameError(""); }}
              />
              {nameError && <div className={s.fieldError}>{nameError}</div>}
              <Switch checked={active} onChange={setActive} label="Active" hint="inactive groups receive no new enquiries" />
            </div>

            {/* Step 2: course groups */}
            <div className={s.section}>
              <div className={s.sectionHead}>
                <span className={s.step}>2</span> Course groups <span className={s.optional}>({cgIds.size} added)</span>
              </div>
              {loading ? <ListSkeleton /> : courseGroups.length === 0 ? (
                <EmptyState title="No course groups exist yet" text="" />
              ) : (
                <SelectList items={courseGroupItems} selected={cgIds} onChange={setCgIds}
                  searchPlaceholder="Search course groups" noun="course group" bulk />
              )}
              {!loading && courseGroups.length === 0 && (
                <p className={s.fieldHint}>Create them first on the <Link href="/staff/course-groups">Course Groups page</Link>.</p>
              )}

              {/* optional: individual courses */}
              <div style={{ marginTop: 12 }}>
                <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setShowDirect(!showDirect)}>
                  {showDirect ? "− Hide individual courses" : "+ Add individual courses (optional)"}
                </button>
                {showDirect && (
                  <div style={{ marginTop: 10 }} className={s.modeBanner}>
                    <span>Use this only for a course that is not in any of the course groups above.</span>
                  </div>
                )}
                {showDirect && (catalogueLoading ? <ListSkeleton /> : catalogueError ? (
                  <>
                    <ErrorBox error={catalogueError} />
                    <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={loadCatalogue}>Try again</button>
                  </>
                ) : (
                  <CoursePicker courses={pickable} selectedIds={directIds} onChange={setDirectIds} />
                ))}
              </div>
            </div>

            {/* Step 3: counsellors */}
            <div className={s.section}>
              <div className={s.sectionHead}>
                <span className={s.step}>3</span> Counsellors <span className={s.optional}>({staffIds.size} added)</span>
              </div>
              {staffError ? (
                <>
                  <ErrorBox error={staffError} />
                  <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={loadOthers}>Try again</button>
                </>
              ) : (
                <SelectList items={staffItems} selected={staffIds} onChange={setStaffIds}
                  searchPlaceholder="Search staff by name or email" noun="staff member" bulk />
              )}
              <p className={s.fieldHint} style={{ marginTop: 6 }}>
                A staff member can be in several groups. Marketing Managers can be counsellors too.
              </p>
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