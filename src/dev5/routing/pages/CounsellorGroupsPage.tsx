"use client";
// Screen for creating and editing counsellor teams and linking them to course groups.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/shared/components";
import CoursePicker from "../components/CoursePicker";
import FadeIn from "../components/FadeIn";
import SelectList, { type PickItem } from "../components/SelectList";
import {
  EmptyState,
  ErrorBox,
  HeaderStat,
  ListSkeleton,
  PageHeader,
  StatusBanner,
  StatusPill,
  StepBadge,
  Switch,
  Toast,
  explainError,
  useToast,
  type FriendlyError,
} from "../components/Ui";
import {
  createCounsellorGroup,
  fetchCatalogue,
  fetchStaff,
  listCounsellorGroups,
  listCourseGroups,
  updateCounsellorGroup,
} from "../api";
import type { CounsellorGroup, CourseGroup, CourseRef, MemberRole, StaffUser } from "../types";

export default function CounsellorGroupsPage() {
  // Data loaded from the backend
  const [groups, setGroups] = useState<CounsellorGroup[]>([]);
  const [courseGroups, setCourseGroups] = useState<CourseGroup[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [catalogue, setCatalogue] = useState<CourseRef[]>([]);
  const [catalogueLoaded, setCatalogueLoaded] = useState(false); // Only load catalogue when needed
  const [catalogueLoading, setCatalogueLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<FriendlyError | null>(null);
  const [staffError, setStaffError] = useState<FriendlyError | null>(null);
  const [catalogueError, setCatalogueError] = useState<FriendlyError | null>(null);

  // Form state for the right-side panel
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [cgIds, setCgIds] = useState<Set<string>>(new Set()); // Linked course groups
  const [directIds, setDirectIds] = useState<Set<string>>(new Set()); // Extra single courses
  const [staffIds, setStaffIds] = useState<Set<string>>(new Set()); // Selected counsellors
  const [showDirect, setShowDirect] = useState(false);
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState<FriendlyError | null>(null);
  const [saving, setSaving] = useState(false);

  // List UI state
  const [listQ, setListQ] = useState("");
  const [justSavedId, setJustSavedId] = useState<number | null>(null);
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const { toast, show, dismiss } = useToast();

  // Fetch all counsellor teams
  async function loadGroups() {
    try {
      setGroups(await listCounsellorGroups());
      setListError(null);
    } catch (e) {
      setListError(explainError(e));
    }
    setLoading(false);
  }

  // Fetch course groups and staff accounts needed for the pickers
  async function loadOthers() {
    try {
      setCourseGroups(await listCourseGroups());
    } catch (e) {
      setListError(explainError(e));
    }
    try {
      setStaff(await fetchStaff());
      setStaffError(null);
    } catch (e) {
      setStaffError({
        message: "Could not load the staff list.",
        hint: explainError(e).message,
      });
    }
  }

  // Fetch full course catalogue only if the optional individual courses section is opened
  async function loadCatalogue() {
    setCatalogueLoading(true);
    try {
      setCatalogue(await fetchCatalogue());
      setCatalogueError(null);
      setCatalogueLoaded(true);
    } catch (e) {
      setCatalogueError({
        message: "Could not load the course catalogue.",
        hint: explainError(e).message,
      });
    }
    setCatalogueLoading(false);
  }

  useEffect(() => {
    void loadGroups();
    void loadOthers();
  }, []);

  useEffect(() => {
    if (showDirect && !catalogueLoaded && !catalogueLoading) void loadCatalogue();
  }, [showDirect]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll to the form and focus the name input on New or Edit
  useEffect(() => {
    if (formKey === 0) return;
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  }, [formKey]);

  const editing = groups.find((g) => g.id === editingId) ?? null;
  const activeCount = groups.filter((g) => g.active).length;

  // Format course groups so SelectList can display and search them
  const courseGroupItems: PickItem[] = useMemo(
    () =>
      courseGroups.map((cg) => ({
        id: String(cg.id),
        title: cg.name,
        subtitle:
          `${cg.courses.length} ${cg.courses.length === 1 ? "course" : "courses"}` +
          (cg.courses.length > 0
            ? ` · ${cg.courses
                .slice(0, 3)
                .map((c) => c.courseName || c.courseId)
                .join(", ")}${cg.courses.length > 3 ? "…" : ""}`
            : ""),
        tags: cg.active ? undefined : [{ text: "Inactive", tone: "grey" as const }],
      })),
    [courseGroups],
  );

  // Include current team members even if they are no longer in the staff list
  const staffList = useMemo(() => {
    const ids = new Set(staff.map((x) => x.id));
    const extra = (editing?.members ?? [])
      .filter((m) => !ids.has(m.staffId))
      .map((m) => ({ id: m.staffId, name: m.displayName ?? `Staff ${m.staffId}` }) as StaffUser);
    return [...staff, ...extra];
  }, [staff, editing]);

  const staffItems: PickItem[] = useMemo(
    () => staffList.map((x) => ({ id: String(x.id), title: x.name, subtitle: x.email })),
    [staffList],
  );

  // Keep saved direct courses visible even if missing from the live catalogue
  const pickable = useMemo(() => {
    const ids = new Set(catalogue.map((c) => c.courseId));
    return [...catalogue, ...(editing?.directCourses ?? []).filter((c) => !ids.has(c.courseId))];
  }, [catalogue, editing]);

  const visibleGroups = groups.filter((g) => g.name.toLowerCase().includes(listQ.trim().toLowerCase()));

  // Reset the form back to create mode
  function resetForm() {
    setEditingId(null);
    setName("");
    setActive(true);
    setCgIds(new Set());
    setDirectIds(new Set());
    setStaffIds(new Set());
    setShowDirect(false);
    setNameError("");
    setFormError(null);
  }

  function startNew() {
    resetForm();
    setFormKey((k) => k + 1);
  }

  // Load an existing team's settings into the form
  function startEdit(g: CounsellorGroup) {
    setEditingId(g.id);
    setName(g.name);
    setActive(g.active);
    setCgIds(new Set(g.courseGroups.map((c) => String(c.id))));
    setDirectIds(new Set(g.directCourses.map((c) => c.courseId)));
    setStaffIds(new Set(g.members.map((m) => String(m.staffId))));
    setShowDirect(g.directCourses.length > 0);
    setNameError("");
    setFormError(null);
    setFormKey((k) => k + 1);
  }

  // Validate and save the counsellor group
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
    // Keep each existing member's role instead of overwriting it
    const oldRole = new Map<string, MemberRole>(
      (editing?.members ?? []).map((m) => [String(m.staffId), m.memberRole]),
    );
    const body = {
      name: trimmed,
      active,
      courseGroupIds: [...cgIds].map(Number),
      directCourses: [...directIds].map((id) => byCourse.get(id)).filter((c): c is CourseRef => Boolean(c)),
      members: [...staffIds].map((id) => ({
        staffId: Number(id),
        displayName: byStaff.get(id)?.name,
        memberRole: oldRole.get(id) ?? ("COUNSELLOR" as MemberRole),
      })),
    };

    setSaving(true);
    try {
      const saved =
        editingId === null
          ? await createCounsellorGroup(body)
          : await updateCounsellorGroup(editingId, body);
      show(
        editingId === null
          ? `Counsellor group “${saved.name}” created`
          : `Changes to “${saved.name}” saved`,
      );
      // Briefly highlight the updated card in green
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

  // Turn a team on or off without touching its linked groups or members
  async function toggleActive(g: CounsellorGroup) {
    try {
      await updateCounsellorGroup(g.id, { name: g.name, active: !g.active });
      show(`“${g.name}” ${g.active ? "deactivated" : "activated"}`);
      if (editingId === g.id) setActive(!g.active);
      await loadGroups();
    } catch (e) {
      setListError(explainError(e));
    }
  }

  return (
    <div className="space-y-6 pb-16">
      <Toast toast={toast} onDismiss={dismiss} />

      <PageHeader
        active="counsellor"
        title="Counsellor Groups"
        subtitle="Link course groups to counsellor teams. Incoming enquiries are distributed automatically."
        summary={
          !loading ? (
            <>
              <HeaderStat label="Teams" value={groups.length} />
              <HeaderStat label="Active" value={activeCount} tone="green" />
            </>
          ) : undefined
        }
      />

      {/* Two columns on desktop: team list on the left, create/edit form on the right */}
      <div className="grid items-start gap-6 lg:grid-cols-5">
        {/* Left column: existing counsellor teams */}
        <section className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900">
              Counsellor Teams
              {groups.length > 0 && <StatusPill tone="indigo">{groups.length}</StatusPill>}
            </h2>
            <Button
              type="button"
              onClick={startNew}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98]"
            >
              + New Team
            </Button>
          </div>

          <ErrorBox error={listError} onClose={() => setListError(null)} />

          {groups.length > 3 && (
            <input
              type="text"
              placeholder="Search groups by name…"
              value={listQ}
              onChange={(e) => setListQ(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          )}

          {loading ? (
            <ListSkeleton count={3} />
          ) : groups.length === 0 ? (
            <EmptyState
              title="No counsellor groups yet"
              text="Create course groups first, then set up a team on the right."
            />
          ) : visibleGroups.length === 0 ? (
            <EmptyState title="No groups match your search" text="Try a different name." />
          ) : (
            <div className="space-y-3">
              {visibleGroups.map((g, idx) => {
                const isEditing = g.id === editingId;
                const isSaved = g.id === justSavedId;
                return (
                  <FadeIn key={g.id} delayMs={idx * 25}>
                    <article
                      className={`rounded-xl border p-4 shadow-sm transition-all duration-500 ${
                        isSaved
                          ? "border-emerald-400 bg-emerald-50/70 ring-2 ring-emerald-200"
                          : isEditing
                            ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-200"
                            : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="break-words text-sm font-bold text-gray-900">{g.name}</h3>
                        <StatusPill tone={g.active ? "green" : "gray"} dot>
                          {g.active ? "Active" : "Inactive"}
                        </StatusPill>
                      </div>

                      {/* Linked course group chips */}
                      {g.courseGroups.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {g.courseGroups.map((c) => (
                            <span
                              key={c.id}
                              className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-100"
                            >
                              {c.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1.5 text-xs text-amber-700">No course groups linked yet</p>
                      )}

                      <p className="mt-2 text-xs text-gray-600">
                        <strong className="text-gray-800">{g.members.length}</strong>{" "}
                        {g.members.length === 1 ? "counsellor" : "counsellors"}
                        {g.members.length > 0 &&
                          ` · ${g.members
                            .slice(0, 4)
                            .map((m) => m.displayName ?? m.staffId)
                            .join(", ")}${g.members.length > 4 ? ` +${g.members.length - 4} more` : ""}`}
                        {g.directCourses.length > 0 && ` · ${g.directCourses.length} direct course(s)`}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => startEdit(g)}
                          className="rounded-lg px-3 py-1 text-xs font-semibold"
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => void toggleActive(g)}
                          className="rounded-lg px-3 py-1 text-xs font-semibold"
                        >
                          {g.active ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </article>
                  </FadeIn>
                );
              })}
            </div>
          )}
        </section>

        {/* Right column: 3-step create / edit form */}
        <div
          key={formKey}
          ref={formRef}
          className={`scroll-mt-4 rounded-2xl border bg-white p-6 shadow-sm transition-all duration-300 lg:col-span-3 ${
            editing ? "border-indigo-300 ring-2 ring-indigo-100" : "border-gray-200"
          }`}
        >
          {editing && (
            <div className="mb-4">
              <StatusBanner tone="info" title={`Editing “${editing.name}”`} onClose={startNew}>
                Adjust linked course groups, direct courses, or team members below.
              </StatusBanner>
            </div>
          )}

          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            {editing ? "Edit Team" : "Create Team"}
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-gray-900">
            {editing ? "Update Counsellor Group" : "New Counsellor Group"}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Staff members can belong to multiple groups, including Marketing Managers.
          </p>

          <div className="mt-5 space-y-6">
            {/* Step 1: Name and active toggle */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                <StepBadge step={1} done={Boolean(name.trim())} /> Group Name
              </div>
              <input
                ref={nameRef}
                type="text"
                placeholder="e.g. Computing Counsellors"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError("");
                }}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-gray-900 transition focus:outline-none focus:ring-2 ${
                  nameError
                    ? "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300 bg-white focus:border-indigo-500 focus:ring-indigo-200"
                }`}
              />
              {nameError && <p className="text-xs font-medium text-red-600">{nameError}</p>}
              <Switch
                checked={active}
                onChange={setActive}
                label="Active"
                hint="inactive groups receive no new enquiries"
              />
            </div>

            {/* Step 2: Link course groups (and optional single courses) */}
            <div className="space-y-3 border-t border-gray-100 pt-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                  <StepBadge step={2} done={cgIds.size > 0 || directIds.size > 0} /> Course Groups
                </div>
                <StatusPill tone={cgIds.size > 0 ? "green" : "gray"}>{cgIds.size} linked</StatusPill>
              </div>

              {loading ? (
                <ListSkeleton count={2} />
              ) : courseGroups.length === 0 ? (
                <EmptyState
                  title="No course groups exist yet"
                  text="Create them first so they can be linked here."
                  action={
                    <Link
                      href="/staff/course-groups"
                      className="inline-flex rounded-lg bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
                    >
                      Go to Course Groups
                    </Link>
                  }
                />
              ) : (
                <SelectList
                  items={courseGroupItems}
                  selected={cgIds}
                  onChange={setCgIds}
                  searchPlaceholder="Search course groups…"
                  noun="course group"
                  bulk
                />
              )}

              {/* Optional toggle to add individual courses outside any course group */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowDirect(!showDirect)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  {showDirect ? "− Hide individual courses" : "+ Add individual courses (optional)"}
                </button>
                {showDirect && (
                  <FadeIn className="mt-3 space-y-3">
                    <StatusBanner tone="info">
                      Use this only for programmes not already included in the course groups above.
                    </StatusBanner>
                    {catalogueLoading ? (
                      <ListSkeleton count={2} />
                    ) : catalogueError ? (
                      <div className="space-y-2">
                        <ErrorBox error={catalogueError} />
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => void loadCatalogue()}
                          className="rounded-lg text-xs"
                        >
                          Retry
                        </Button>
                      </div>
                    ) : (
                      <CoursePicker courses={pickable} selectedIds={directIds} onChange={setDirectIds} />
                    )}
                  </FadeIn>
                )}
              </div>
            </div>

            {/* Step 3: Pick staff members to join this counsellor team */}
            <div className="space-y-3 border-t border-gray-100 pt-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                  <StepBadge step={3} done={staffIds.size > 0} /> Counsellors
                </div>
                <StatusPill tone={staffIds.size > 0 ? "green" : "gray"}>
                  {staffIds.size} added
                </StatusPill>
              </div>
              {staffError ? (
                <div className="space-y-2">
                  <ErrorBox error={staffError} />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void loadOthers()}
                    className="rounded-lg text-xs"
                  >
                    Retry Loading Staff
                  </Button>
                </div>
              ) : (
                <SelectList
                  items={staffItems}
                  selected={staffIds}
                  onChange={setStaffIds}
                  searchPlaceholder="Search staff by name or email…"
                  noun="staff member"
                  bulk
                />
              )}
            </div>

            <ErrorBox error={formError} onClose={() => setFormError(null)} />

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4">
              {editing && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={saving}
                  onClick={startNew}
                  className="rounded-lg px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </Button>
              )}
              <Button
                type="button"
                loading={saving}
                onClick={() => void save()}
                className="rounded-lg px-5 py-2 text-sm font-semibold transition active:scale-[0.98]"
              >
                {editing ? "Save Changes" : "Create Group"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}