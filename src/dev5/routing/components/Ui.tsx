"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { errMsg } from "../api";
import s from "../groups.module.css";
import { NAV_TABS, type TabKey } from "../constants";

/* ============================================================
   PageHeader: title, one-line help text, and tabs to switch pages
   ============================================================ */
export function PageHeader({ title, subtitle, active }: { title: string; subtitle: string; active: TabKey }) {
  return (
    <header className={s.header}>
      <nav className={s.tabs}>
        {NAV_TABS.map((tab) => (
          <Link key={tab.key} href={tab.href}
            className={`${s.tab} ${active === tab.key ? s.tabActive : ""}`}>
            {tab.label}
          </Link>
        ))}
      </nav>
      <h1 className={s.title}>{title}</h1>
      <p className={s.subtitle}>{subtitle}</p>
    </header>
  );
}

/* ============================================================
   Toast: small message at the top right that fades away by itself
   Usage:  const { toast, show } = useToast();   show("Saved");   <Toast toast={toast} />
   ============================================================ */
export interface ToastState { text: string; type: "success" | "error"; leaving: boolean }

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timers = useRef<number[]>([]);

  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };

  const show = useCallback((text: string, type: "success" | "error" = "success") => {
    clear();
    setToast({ text, type, leaving: false });
    // after 2.8s start fading out, after 3.2s remove it completely
    timers.current.push(window.setTimeout(() => setToast((t) => (t ? { ...t, leaving: true } : t)), 2800));
    timers.current.push(window.setTimeout(() => setToast(null), 3200));
  }, []);

  useEffect(() => clear, []); // stop timers when leaving the page
  return { toast, show };
}

export function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;
  return (
    <div className={s.toastWrap} role="status" aria-live="polite">
      <div className={`${s.toast} ${toast.type === "success" ? s.toastSuccess : s.toastError} ${toast.leaving ? s.toastOut : s.toastIn}`}>
        <span className={s.toastIcon}>{toast.type === "success" ? "✓" : "!"}</span>
        {toast.text}
      </div>
    </div>
  );
}

/* ============================================================
   Errors: turn technical messages into a clear message + a hint on what to do
   ============================================================ */
export interface FriendlyError { message: string; hint?: string }

export function explainError(e: unknown): FriendlyError {
  const message = errMsg(e);
  const m = message.toLowerCase();
  if (m.includes("failed to fetch"))
    return { message: "Cannot reach the server.", hint: "Check that the backend is running on port 8080, then try again." };
  if (m.includes("already exists"))
    return { message, hint: "Choose a different name, or edit the existing group instead." };
  if (m.includes("is used by"))
    return { message, hint: "Remove it from those counsellor groups first, or use Deactivate to keep the data." };
  if (m.includes("do not exist") || m.includes("not found"))
    return { message, hint: "Someone may have changed this. Refresh the page and try again." };
  if (m.includes("already in this group"))
    return { message, hint: "Each person can be added to a group only once." };
  if (m.includes("required"))
    return { message, hint: "Fill in the missing field and save again." };
  const status = (e as { status?: number })?.status;
  if (status === 403) return { message: "You do not have permission to do this.", hint: "Ask an administrator for access." };
  if (status === 409) return { message: "This was already done.", hint: "Refresh the page to see the latest information." };
  if (status === 400) return { message: "Some details are not valid.", hint: "Check the fields and try again." };
  return { message: "Something went wrong on our side.", hint: "Please try again in a moment." };
}

export function ErrorBox({ error, onClose }: { error: FriendlyError | null; onClose?: () => void }) {
  if (!error) return null;
  return (
    <div className={s.errorBox} role="alert">
      <div className={s.errorBody}>
        <strong>{error.message}</strong>
        {error.hint && <span className={s.errorHint}>{error.hint}</span>}
      </div>
      {onClose && <button type="button" className={s.errorClose} onClick={onClose} aria-label="Dismiss">×</button>}
    </div>
  );
}

/* ============================================================
   Small building blocks
   ============================================================ */

/** On/off switch (used for Active). */
export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className={s.switch}>
      <input type="checkbox" className={s.switchInput} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={s.slider} />
      <span>{label}{hint && <span className={s.fieldHint}> — {hint}</span>}</span>
    </label>
  );
}

/** Friendly box shown when a list is empty. */
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className={s.emptyState}>
      <div className={s.emptyTitle}>{title}</div>
      {text}
    </div>
  );
}

/** Grey shimmering boxes shown while a list is loading. */
export function ListSkeleton() {
  return <>{[0, 1, 2].map((i) => <div key={i} className={s.skeleton} />)}</>;
}