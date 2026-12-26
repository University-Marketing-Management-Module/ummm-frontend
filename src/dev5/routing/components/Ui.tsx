"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { errMsg } from "../api";
import { NAV_GROUP_LABELS, NAV_TABS, type TabKey } from "../constants";

export function PageHeader({
  title,
  subtitle,
  active,
  eyebrow,
  summary,
}: {
  title: string;
  subtitle: string;
  active: TabKey;
  eyebrow?: string;
  summary?: ReactNode;
}) {
  const currentTab = NAV_TABS.find((t) => t.key === active);
  const badgeText = eyebrow ?? (currentTab ? NAV_GROUP_LABELS[currentTab.group] : "Staff Workspace");

  return (
    <header className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="border-l-4 border-brand pl-4">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-brand">{badgeText}</span>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
      </div>
      {summary && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{summary}</div>}
    </header>
  );
}

/* ============================================================
   StatusPill & HeaderStat: clear status indicators across screens
   ============================================================ */
export type PillTone = "green" | "brand" | "red" | "gray";

const PILL_STYLES: Record<PillTone, { wrap: string; dot: string }> = {
  green: { wrap: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200", dot: "bg-emerald-500" },
  brand: { wrap: "bg-brand-light text-brand ring-1 ring-brand/20", dot: "bg-brand" },
  red: { wrap: "bg-red-100 text-red-800 ring-1 ring-red-200", dot: "bg-red-500" },
  gray: { wrap: "bg-gray-100 text-gray-700 ring-1 ring-gray-200", dot: "bg-gray-400" },
};

export function StatusPill({
  tone = "gray",
  dot = false,
  pulse = false,
  children,
}: {
  tone?: PillTone;
  dot?: boolean;
  pulse?: boolean;
  children: ReactNode;
}) {
  const s = PILL_STYLES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${s.wrap}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${s.dot} ${pulse ? "animate-pulse" : ""}`} />}
      {children}
    </span>
  );
}

export function HeaderStat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  tone?: "neutral" | "green" | "brand";
}) {
  const toneMap = {
    neutral: "border-gray-200 bg-gray-50 text-gray-900",
    green: "border-emerald-200 bg-emerald-50 text-emerald-900",
    brand: "border-brand/20 bg-brand-light text-brand",
  };
  return (
    <div className={`rounded-lg border px-3 py-1.5 text-left ${toneMap[tone]}`}>
      <p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="font-mono text-base font-bold leading-tight">{value}</p>
    </div>
  );
}

/* ============================================================
   StatusBanner: inline feedback banner matching dev2 alerts
   ============================================================ */
export function StatusBanner({
  tone = "info",
  title,
  children,
  onClose,
}: {
  tone?: "success" | "warning" | "info" | "error";
  title?: string;
  children: ReactNode;
  onClose?: () => void;
}) {
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    warning: "border-brand/30 bg-brand-light text-brand",
    info: "border-brand/20 bg-brand-light text-brand",
    error: "border-red-300 bg-red-50 text-red-900",
  };
  const icons = { success: "✓", warning: "!", info: "i", error: "×" };
  const iconBg = {
    success: "bg-emerald-600 text-white",
    warning: "bg-brand text-white",
    info: "bg-brand text-white",
    error: "bg-red-600 text-white",
  };
  return (
    <div role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm shadow-sm transition-all duration-200 ${styles[tone]}`}>
      <span className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${iconBg[tone]}`}>
        {icons[tone]}
      </span>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5 text-xs opacity-90" : "font-medium"}>{children}</div>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss"
          className="rounded-lg px-1.5 text-base leading-none opacity-60 transition hover:bg-black/5 hover:opacity-100">
          ×
        </button>
      )}
    </div>
  );
}

/* ============================================================
   Toast: floating top-right status notification with smooth exit
   ============================================================ */
export interface ToastState { text: string; type: "success" | "error"; leaving: boolean }

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timers = useRef<number[]>([]);

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const dismiss = useCallback(() => {
    clear();
    setToast((t) => (t ? { ...t, leaving: true } : null));
    timers.current.push(window.setTimeout(() => setToast(null), 260));
  }, [clear]);

  const show = useCallback((text: string, type: "success" | "error" = "success") => {
    clear();
    setToast({ text, type, leaving: false });
    timers.current.push(window.setTimeout(() => setToast((t) => (t ? { ...t, leaving: true } : t)), 2900));
    timers.current.push(window.setTimeout(() => setToast(null), 3250));
  }, [clear]);

  useEffect(() => clear, [clear]);
  return { toast, show, dismiss };
}

export function Toast({ toast, onDismiss }: { toast: ToastState | null; onDismiss?: () => void }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!toast) { setEntered(false); return; }
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, [toast?.text, toast?.type]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!toast) return null;
  const visible = entered && !toast.leaving;
  const isOk = toast.type === "success";

  return (
    <div className="pointer-events-none fixed right-5 top-5 z-50" role="status" aria-live="polite">
      <div className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-lg transition-all duration-300 ease-out motion-reduce:transition-none ${
        isOk ? "border-emerald-500 bg-brand" : "border-red-500 bg-red-700"
      } ${visible ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"}`}>
        <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
          isOk ? "bg-emerald-500 text-white" : "bg-white/20 text-white"
        }`}>
          {isOk ? "✓" : "!"}
        </span>
        <span className="flex-1">{toast.text}</span>
        {onDismiss && (
          <button type="button" onClick={onDismiss} aria-label="Close notification"
            className="text-white/70 transition hover:text-white">×</button>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Errors: friendly message + actionable hint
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
    <div className="mb-3">
      <StatusBanner tone="error" title={error.message} onClose={onClose}>
        {error.hint}
      </StatusBanner>
    </div>
  );
}

/* ============================================================
   Small building blocks (Switch, EmptyState, ListSkeleton, PaginationBar, StepBadge)
   ============================================================ */
export function StepBadge({ step, done = false }: { step: number; done?: boolean }) {
  return (
    <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-200 ${
      done ? "bg-emerald-600 text-white" : "bg-brand text-white ring-4 ring-brand-light"
    }`}>
      {done ? "✓" : step}
    </span>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="group inline-flex cursor-pointer select-none items-center gap-3 text-sm text-gray-800">
      <span className="relative inline-flex items-center">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-gray-300 transition-colors duration-200 peer-checked:bg-emerald-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50 peer-focus-visible:ring-offset-2" />
        <span className="pointer-events-none absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="font-semibold text-gray-900">{label}</span>
        {hint && <span className="text-xs text-gray-500"> — {hint}</span>}
      </span>
    </label>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center shadow-sm">
      <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-base text-gray-400">
        ∅
      </span>
      <p className="mt-3 text-sm font-semibold text-gray-900">{title}</p>
      {text && <p className="mt-1 text-xs text-gray-500">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="h-4 w-40 rounded bg-gray-200" />
            <div className="h-5 w-16 rounded-full bg-gray-200" />
          </div>
          <div className="mt-3 h-3 w-2/3 rounded bg-gray-100" />
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-16 rounded-lg bg-gray-100" />
            <div className="h-7 w-20 rounded-lg bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PaginationBar({
  page,
  pages,
  total,
  onChange,
}: {
  page: number;
  pages: number;
  total?: number;
  onChange: (nextPage: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-600 shadow-sm">
      <span>
        Page <strong className="text-gray-900">{page + 1}</strong> of <strong className="text-gray-900">{pages}</strong>
        {total !== undefined && <span className="text-gray-400"> · {total} total</span>}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition hover:bg-gray-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          ← Previous
        </button>
        <button
          type="button"
          disabled={page + 1 >= pages}
          onClick={() => onChange(page + 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition hover:bg-gray-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next →
        </button>
      </div>
    </div>
  );
}