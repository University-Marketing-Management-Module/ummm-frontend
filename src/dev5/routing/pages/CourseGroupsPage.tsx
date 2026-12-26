"use client";
// Screen for creating, editing, activating, and deleting course groups.
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/shared/components";
import CoursePicker from "../components/CoursePicker";
import FadeIn from "../components/FadeIn";
import GroupFormModal from "../components/GroupFormModal";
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
  createCourseGroup,
  deleteCourseGroup,
  fetchCatalogue,
  listCourseGroups,
  updateCourseGroup,
} from "../api";
import type { CourseGroup, CourseRef } from "../types";

export default function CourseGroupsPage() {
  // Data loaded from the backend
  const [groups, setGroups] = useState<CourseGroup[]>([]);
  const [catalogue, setCatalogue] = useState<CourseRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [listError, setListError] = useState<FriendlyError | null>(null);
  const [catalogueError, setCatalogueError] = useState<FriendlyError | null>(null);

  // Form state for the create/edit modal (editingId === null means creating a new group)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [nameError, setNameError] = useState("");
  const [formError, setFormError] = useState<FriendlyError | null>(null);
  const [saving, setSaving] = useState(false);

  // List UI state (search text, inline delete confirm, green highlight after save)
  const [listQ, setListQ] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [justSavedId, setJustSavedId] = useState<number | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const { toast, show, dismiss } = useToast();

  // Fetch all saved course groups
  async function loadGroups() {
    try {
      setGroups(await listCourseGroups());
      setListError(null);
    } catch (e) {
      setListError(explainError(e));
    }
    setLoading(false);
  }

  // Fetch available courses from the catalogue
  async function loadCatalogue() {
    setCatalogueLoading(true);
    try {
      setCatalogue(await fetchCatalogue());
      setCatalogueError(null);
    } catch (e) {
      setCatalogueError({
        message: "Could not load the course catalogue.",
        hint: explainError(e).message,
      });
    }
    setCatalogueLoading(false);
  }

  // Load groups and catalogue when the page first opens
  useEffect(() => {
    void loadGroups();
    void loadCatalogue();
  }, []);

  // Currently edited group and its already-saved course IDs
  const editing = groups.find((g) => g.id === editingId) ?? null;
  const savedIds = useMemo(() => new Set((editing?.courses ?? []).map((c) => c.courseId)), [editing]);
  const activeCount = groups.filter((g) => g.active).length;

  // Map each courseId to the names of other groups that already use it (shown as a helpful note)
  const otherGroups = useMemo(() => {
    const map: Record<string, string[]> = {};
    groups
      .filter((g) => g.id !== editingId)
      .forEach((g) => g.courses.forEach((c) => (map[c.courseId] = [...(map[c.courseId] ?? []), g.name])));
    return map;
  }, [groups, editingId]);

  // Keep saved courses visible even if they are no longer in the live catalogue
  const pickable = useMemo(() => {
    const ids = new Set(catalogue.map((c) => c.courseId));
    return [...catalogue, ...(editing?.courses ?? []).filter((c) => !ids.has(c.courseId))];
  }, [catalogue, editing]);

  // Filter the left list using the search box
  const visibleGroups = groups.filter((g) => g.name.toLowerCase().includes(listQ.trim().toLowerCase()));

  // Clear the form back to "Create new group" mode
  function resetForm() {
    setEditingId(null);
    setName("");
    setActive(true);
    setSelected(new Set());
    setNameError("");
    setFormError(null);
  }

  function startNew() {
    resetForm();
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    resetForm();
  }

  // Fill the form with the chosen group's details before opening the modal
  function startEdit(g: CourseGroup) {
    setEditingId(g.id);
    setName(g.name);
    setActive(g.active);
    setSelected(new Set(g.courses.map((c) => c.courseId)));
    setNameError("");
    setFormError(null);
    setConfirmId(null);
    setModalOpen(true);
  }

  // Validate and save (create if new, update if editing)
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
    const courses = [...selected].map((id) => byId.get(id)).filter((c): c is CourseRef => Boolean(c));

    setSaving(true);
    try {
      const saved =
        editingId === null
          ? await createCourseGroup({ name: trimmed, active, courses })
          : await updateCourseGroup(editingId, { name: trimmed, active, courses });
      show(
        editingId === null
          ? `Course group “${saved.name}” created`
          : `Changes to “${saved.name}” saved`,
      );
      // Briefly highlight the saved card in green so the user sees what changed
      setJustSavedId(saved.id);
      window.setTimeout(() => setJustSavedId(null), 2200);
      resetForm();
      setModalOpen(false);
      await loadGroups();
    } catch (e) {
      setFormError(explainError(e));
    } finally {
      setSaving(false);
    }
  }

  // Turn a group on or off without changing its courses
  async function toggleActive(g: CourseGroup) {
    try {
      await updateCourseGroup(g.id, { name: g.name, active: !g.active });
      show(`“${g.name}” ${g.active ? "deactivated" : "activated"}`);
      if (editingId === g.id) setActive(!g.active);
      await loadGroups();
    } catch (e) {
      setListError(explainError(e));
    }
  }

  // Delete a group after the user confirms inside the card
  async function remove(g: CourseGroup) {
    try {
      await deleteCourseGroup(g.id);
      show(`“${g.name}” deleted`);
      if (editingId === g.id) resetForm();
      setConfirmId(null);
      await loadGroups();
    } catch (e) {
      setConfirmId(null);
      setListError(explainError(e));
    }
  }

  return (
    <>
    <div className="space-y-6 pb-16">
      <Toast toast={toast} onDismiss={dismiss} />

      <PageHeader
        active="course"
        title="Course Groups"
        subtitle="Group related programmes together so counsellor teams can handle enquiries efficiently."
        summary={
          !loading ? (
            <>
              <HeaderStat label="Groups" value={groups.length} />
              <HeaderStat label="Active" value={activeCount} tone="green" />
            </>
          ) : undefined
        }
      />

      <div className="space-y-4">
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900">
              Your Course Groups
              {groups.length > 0 && <StatusPill tone="brand">{groups.length}</StatusPill>}
            </h2>
            <Button
              type="button"
              onClick={startNew}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.98]"
            >
              + Create Group
            </Button>
          </div>

          <ErrorBox error={listError} onClose={() => setListError(null)} />

          {/* Show search box once there are more than 3 groups */}
          {groups.length > 3 && (
            <input
              type="text"
              placeholder="Search groups by name…"
              value={listQ}
              onChange={(e) => setListQ(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
          )}

          {loading ? (
            <ListSkeleton count={3} />
          ) : groups.length === 0 ? (
            <EmptyState
              title="No course groups yet"
              text="Create your first group using the button above."
            />
          ) : visibleGroups.length === 0 ? (
            <EmptyState title="No groups match your search" text="Try a different name." />
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-3">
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
                            ? "border-brand bg-brand-light/60 ring-2 ring-brand-light"
                            : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="break-words text-sm font-bold capitalize text-gray-900">{g.name}</h3>
                          <StatusPill tone={g.active ? "green" : "gray"} dot>
                            {g.active ? "Active" : "Inactive"}
                          </StatusPill>
                        </div>

                        {/* Preview up to 3 course names in the group */}
                        <p className="mt-1.5 text-xs text-gray-600">
                          <strong className="text-gray-800">{g.courses.length}</strong>{" "}
                          {g.courses.length === 1 ? "course" : "courses"}
                          {g.courses.length > 0 && (
                            <span className="capitalize">
                              {` · ${g.courses
                                .slice(0, 3)
                                .map((c) => c.courseName || c.courseId)
                                .join(", ")}${g.courses.length > 3 ? ` +${g.courses.length - 3} more` : ""}`}
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Confirm delete inline inside the card */}
                      {confirmId === g.id ? (
                        <FadeIn>
                          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-900">
                            <span className="font-semibold">Delete this group?</span>
                            <Button
                              type="button"
                              variant="danger"
                              onClick={() => void remove(g)}
                              className="rounded-lg px-2.5 py-1 text-xs"
                            >
                              Yes, delete
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => setConfirmId(null)}
                              className="rounded-lg px-2.5 py-1 text-xs"
                            >
                              Keep
                            </Button>
                          </div>
                        </FadeIn>
                      ) : (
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
                          <button
                            type="button"
                            onClick={() => setConfirmId(g.id)}
                            className="rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </article>
                  </FadeIn>
                );
              })}
            </div>
          )}
        </section>

      </div>
    </div>

      <GroupFormModal
        open={modalOpen}
        title={editing ? "Update Course Group" : "Create Course Group"}
        description="A course can belong to multiple groups at the same time."
        onClose={closeModal}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={closeModal}
              className="rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="course-group-form"
              loading={saving}
              className="rounded-lg px-5 py-2 text-sm font-semibold transition active:scale-[0.98]"
            >
              {editing ? "Save Changes" : "Create Group"}
            </Button>
          </>
        }
      >
        <form
          id="course-group-form"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
          className="space-y-4"
        >
          {editing && (
            <StatusBanner tone="info" title={`Editing “${editing.name}”`} onClose={startNew}>
              Update the group name, active state, or assigned programmes below.
            </StatusBanner>
          )}

          {/* Step 1: Group name and active toggle */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
              <StepBadge step={1} done={Boolean(name.trim())} /> Group Name
            </div>
            <input
              ref={nameRef}
              type="text"
              placeholder="e.g. Computing, Business, Engineering"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError("");
              }}
              className={`w-full rounded-lg border px-3.5 py-2 text-sm text-gray-900 transition focus:outline-none focus:ring-2 ${
                nameError
                  ? "border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200"
                  : "border-gray-300 bg-white focus:border-brand focus:ring-brand-light"
              }`}
            />
            {nameError && <p className="text-xs font-medium text-red-600">{nameError}</p>}
            <Switch
              checked={active}
              onChange={setActive}
              label="Active"
              hint="inactive groups are kept but not used for routing"
            />
          </div>

          {/* Step 2: Pick programmes for this group */}
          <div className="space-y-2.5 border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-sm font-bold text-gray-900">
                <StepBadge step={2} done={selected.size > 0} /> Programmes
              </div>
              <StatusPill tone={selected.size > 0 ? "green" : "gray"}>
                {selected.size} added
              </StatusPill>
            </div>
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
                  Retry Loading Catalogue
                </Button>
              </div>
            ) : (
              <CoursePicker
                courses={pickable}
                selectedIds={selected}
                savedIds={savedIds}
                otherGroups={otherGroups}
                onChange={setSelected}
              />
            )}
          </div>

          <ErrorBox error={formError} onClose={() => setFormError(null)} />
        </form>
      </GroupFormModal>
    </>
  );
}