"use client";
import { useEffect, useMemo, useState } from "react";
import CoursePicker from "../components/CoursePicker";
import {
  createCounsellorGroup, errMsg, fetchCatalogue, fetchStaff, listCounsellorGroups, listCourseGroups, updateCounsellorGroup,
} from "../api";
import { s } from "../styles";
import type { CounsellorGroup, CourseGroup, CourseRef, MemberRole, StaffUser } from "../types";

/** Counsellor Groups page: link course groups, optionally pick courses directly, and add staff as counsellors. */
export default function CounsellorGroupsPage() {
  const [groups, setGroups] = useState<CounsellorGroup[]>([]);
  const [courseGroups, setCourseGroups] = useState<CourseGroup[]>([]);
  const [catalogue, setCatalogue] = useState<CourseRef[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [cgIds, setCgIds] = useState<Set<number>>(new Set());
  const [directIds, setDirectIds] = useState<Set<string>>(new Set());
  const [staffIds, setStaffIds] = useState<Set<number>>(new Set());
  const [showDirect, setShowDirect] = useState(false);
  const [staffQ, setStaffQ] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    try { setGroups(await listCounsellorGroups()); } catch (e) { setError(errMsg(e)); }
    try { setCourseGroups(await listCourseGroups()); } catch (e) { setError(errMsg(e)); }
    try { setStaff(await fetchStaff()); } catch (e) { setError("Could not load staff: " + errMsg(e)); }
    try { setCatalogue(await fetchCatalogue()); } catch { /* direct course selection is optional */ }
  }
  useEffect(() => { load(); }, []);

  const editing = groups.find((g) => g.id === editingId) ?? null;

  // staff list plus current members that are not in the staff list, so they can still be unticked
  const staffList = useMemo<StaffUser[]>(() => {
  const ids = new Set(staff.map((x) => x.id));

  const extra: StaffUser[] = (editing?.members ?? [])
    .filter((m) => !ids.has(m.staffId))
    .map((m) => ({
      id: m.staffId,
      name: m.displayName ?? `Staff ${m.staffId}`,
      email: "",
    }));

  return [...staff, ...extra];
}, [staff, editing]);
  const shownStaff = useMemo(() => {
    const t = staffQ.trim().toLowerCase();
    return t ? staffList.filter((x) => x.name.toLowerCase().includes(t) || (x.email ?? "").toLowerCase().includes(t)) : staffList;
  }, [staffQ, staffList]);

  const pickable = useMemo(() => {
    const ids = new Set(catalogue.map((c) => c.courseId));
    return [...catalogue, ...(editing?.directCourses ?? []).filter((c) => !ids.has(c.courseId))];
  }, [catalogue, editing]);

  function startNew() {
    setEditingId(null); setName(""); setActive(true); setCgIds(new Set()); setDirectIds(new Set());
    setStaffIds(new Set()); setShowDirect(false); setStaffQ(""); setError(""); setMsg("");
  }
  function startEdit(g: CounsellorGroup) {
    setEditingId(g.id); setName(g.name); setActive(g.active);
    setCgIds(new Set(g.courseGroups.map((c) => c.id)));
    setDirectIds(new Set(g.directCourses.map((c) => c.courseId)));
    setStaffIds(new Set(g.members.map((m) => m.staffId)));
    setShowDirect(g.directCourses.length > 0); setStaffQ(""); setError(""); setMsg("");
  }
  const toggleSet = <T,>(set: Set<T>, v: T, put: (n: Set<T>) => void) => {
    const n = new Set(set); n.has(v) ? n.delete(v) : n.add(v); put(n);
  };

  async function save() {
    setError(""); setMsg("");
    if (!name.trim()) { setError("Enter a group name"); return; }
    const byCourse = new Map(pickable.map((c) => [c.courseId, c]));
    const byStaff = new Map(staffList.map((x) => [x.id, x]));
    const oldRole = new Map<number, MemberRole>((editing?.members ?? []).map((m) => [m.staffId, m.memberRole]));
    const body = {
      name, active,
      courseGroupIds: [...cgIds],
      directCourses: [...directIds].map((id) => byCourse.get(id)).filter((c): c is CourseRef => !!c),
      members: [...staffIds].map((id) => ({ staffId: id, displayName: byStaff.get(id)?.name, memberRole: oldRole.get(id) ?? "COUNSELLOR" })),
    };
    try {
      if (editingId === null) await createCounsellorGroup(body); else await updateCounsellorGroup(editingId, body);
      setMsg("Saved"); startNew(); await load();
    } catch (e) { setError(errMsg(e)); }
  }

  async function toggleActive(g: CounsellorGroup) {
    try { await updateCounsellorGroup(g.id, { name: g.name, active: !g.active }); await load(); }   // other fields omitted = unchanged
    catch (e) { setError(errMsg(e)); }
  }

  return (
    <div style={s.page}>
      <h1>Counsellor Groups</h1>
      {error && <div style={s.error}>{error}</div>}
      {msg && <div style={s.ok}>{msg}</div>}
      <div style={s.grid}>
        <div>
          <div style={{ ...s.row, justifyContent: "space-between", marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>Groups</h3>
            <button style={s.btnPrimary} onClick={startNew}>+ New group</button>
          </div>
          {groups.length === 0 && <p style={s.muted}>No counsellor groups yet</p>}
          {groups.map((g) => (
            <div key={g.id} style={{ ...s.card, borderColor: g.id === editingId ? "#1f4fd8" : "#ddd" }}>
              <strong>{g.name}</strong>
              <span style={g.active ? s.badgeGreen : s.badgeGrey}>{g.active ? "Active" : "Inactive"}</span>
              <div style={s.muted}>Course groups: {g.courseGroups.map((c) => c.name).join(", ") || "none"}</div>
              {g.directCourses.length > 0 && <div style={s.muted}>Direct courses: {g.directCourses.length}</div>}
              <div style={s.muted}>Counsellors: {g.members.map((m) => m.displayName ?? m.staffId).join(", ") || "none"}</div>
              <div style={{ ...s.row, marginTop: 8 }}>
                <button style={s.btn} onClick={() => startEdit(g)}>Edit</button>
                <button style={s.btn} onClick={() => toggleActive(g)}>{g.active ? "Deactivate" : "Activate"}</button>
              </div>
            </div>
          ))}
        </div>

        <div style={s.card}>
          <h3 style={{ marginTop: 0 }}>{editingId === null ? "New counsellor group" : `Edit: ${editing?.name ?? ""}`}</h3>
          <input style={s.input} placeholder="Group name (e.g. Computing Counsellors)" value={name} onChange={(e) => setName(e.target.value)} />
          <label style={{ display: "block", marginBottom: 12 }}>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active
          </label>

          <h4>Course groups</h4>
          <div style={s.list}>
            {courseGroups.length === 0 && <div style={{ padding: 10, ...s.muted }}>Create course groups first</div>}
            {courseGroups.map((cg) => (
              <label key={cg.id} style={s.item}>
                <input type="checkbox" checked={cgIds.has(cg.id)} onChange={() => toggleSet(cgIds, cg.id, setCgIds)} />
                <strong>{cg.name}</strong>
                <span style={s.muted}>{cg.courses.length} course(s)</span>
                {!cg.active && <span style={s.badgeGrey}>Inactive</span>}
              </label>
            ))}
          </div>

          <h4>
            Courses picked directly <span style={s.muted}>(optional)</span>{" "}
            <button type="button" style={s.btn} onClick={() => setShowDirect(!showDirect)}>{showDirect ? "Hide" : "Show"}</button>
          </h4>
          {showDirect && <CoursePicker courses={pickable} selectedIds={directIds} onChange={setDirectIds} />}

          <h4>Counsellors</h4>
          <input style={s.input} placeholder="Search staff by name or email" value={staffQ} onChange={(e) => setStaffQ(e.target.value)} />
          <div style={s.list}>
            {shownStaff.map((x) => (
              <label key={x.id} style={s.item}>
                <input type="checkbox" checked={staffIds.has(x.id)} onChange={() => toggleSet(staffIds, x.id, setStaffIds)} />
                <strong>{x.name}</strong>
                <span style={s.muted}>{x.email}</span>
              </label>
            ))}
          </div>
          <div style={s.muted}>{staffIds.size} selected. A staff member can be in several groups, and Marketing Managers can be counsellors too.</div>

          <div style={{ ...s.row, marginTop: 12 }}>
            <button style={s.btnPrimary} onClick={save}>{editingId === null ? "Create group" : "Save changes"}</button>
            {editingId !== null && <button style={s.btn} onClick={startNew}>Cancel</button>}
          </div>
        </div>
      </div>
    </div>
  );
}