"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, type RefObject, type ReactNode } from "react";
import { STAFF_NAV_GROUPS, STAFF_NAV_ITEMS, type StaffNavIcon } from "../lib/staff-navigation";

const ICONS: Record<StaffNavIcon, ReactNode> = {
  dashboard: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
  "new-enquiry": <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z" /></>,
  documents: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></>,
  marketing: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="M11 15v5M5 14l2 5" /></>,
  courses: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
  counsellors: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 14a5 5 0 0 1 3.5 4.8" /></>,
  settings: <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="11" cy="18" r="2" /></>,
  enquiries: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  workload: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  flags: <><path d="M5 21V4" /><path d="M5 5c5-4 9 4 14 0v10c-5 4-9-4-14 0" /></>,
  rejections: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>,
  registration: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M9 10h6M9 14h6" /></>,
  audit: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  setup: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  operations: <><path d="M4 7h15l-3-3M20 17H5l3 3" /><path d="M19 7v4M5 17v-4" /></>,
  records: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></>,
};

function SidebarIcon({ name }: { name: StaffNavIcon }) {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

function NavigationLinks({
  expanded,
  interactive = true,
  onNavigate,
}: {
  expanded: boolean;
  interactive?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Staff sections"
      className="flex-1 overflow-y-auto px-2 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {STAFF_NAV_GROUPS.map((group) => (
        <section key={group} role="group" aria-label={`${group} pages`} className="mb-5">
          {expanded && (
            <h2 className="mb-1 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              {group}
            </h2>
          )}
          <ul className="space-y-0.5">
            {STAFF_NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    title={expanded ? undefined : item.label}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    onClick={onNavigate}
                    tabIndex={interactive ? undefined : -1}
                    className={`flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm transition-colors ${
                      expanded ? "" : "justify-center gap-0 px-0"
                    } ${
                      isActive
                        ? "border-brand bg-brand-light font-semibold text-brand"
                        : "border-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    <SidebarIcon name={item.icon} />
                    {expanded && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}

export default function StaffSidebar({
  expanded,
  onToggle,
  mobileOpen,
  onMobileOpenChange,
  mobileMenuButtonRef,
}: {
  expanded: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  mobileMenuButtonRef: RefObject<HTMLButtonElement>;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  const closeMobileSidebar = useCallback(() => {
    onMobileOpenChange(false);
    requestAnimationFrame(() => mobileMenuButtonRef.current?.focus());
  }, [mobileMenuButtonRef, onMobileOpenChange]);

  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileSidebar();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeMobileSidebar, mobileOpen]);

  return (
    <>
      <aside
        aria-label="Staff sidebar"
        style={{ width: `${expanded ? 256 : 72}px` }}
        className="fixed bottom-0 left-0 top-12 z-40 hidden flex-col border-r border-gray-200 bg-white transition-[width] duration-300 ease-in-out lg:flex"
      >
        <div className={`flex h-14 shrink-0 items-center border-b border-gray-200 ${
          expanded ? "justify-between px-4" : "justify-center px-2"
        }`}>
          {expanded && <span className="truncate text-sm font-semibold text-gray-900">Workspace</span>}
          <button
            type="button"
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={expanded}
            onClick={onToggle}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
        <NavigationLinks expanded={expanded} />
      </aside>

      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-40 bg-gray-950/40 transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          aria-label="Close staff navigation"
          tabIndex={mobileOpen ? undefined : -1}
          onClick={closeMobileSidebar}
          className="h-full w-full"
        />
      </div>
      <aside
        ref={drawerRef}
        id="staff-mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-labelledby="staff-mobile-sidebar-title"
        aria-hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 max-w-[85vw] flex-col border-r border-gray-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-brand px-4 text-white">
          <h2 id="staff-mobile-sidebar-title" className="font-semibold">UMMM Staff</h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close menu"
            tabIndex={mobileOpen ? undefined : -1}
            onClick={closeMobileSidebar}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <span aria-hidden="true" className="text-2xl leading-none">×</span>
          </button>
        </div>
        <NavigationLinks expanded interactive={mobileOpen} onNavigate={closeMobileSidebar} />
      </aside>
    </>
  );
}
