"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/shared/components/Footer";
import StaffSidebar from "@/shared/components/StaffSidebar";
import { logout as clearStaffSession } from "@/shared/lib/auth";
import { signOut as clearDev5Session } from "@/dev5/routing/session";
import { STAFF_NAV_ITEMS } from "@/shared/lib/staff-navigation";

// Shared staff layout with responsive sidebar navigation.
export default function StaffLayout({
                                        children,
                                    }: {
    children: React.ReactNode;
}) {
    const [sidebarExpanded, setSidebarExpanded] = useState(true);
    const [sidebarReady, setSidebarReady] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);

    const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
    const router = useRouter();
    const searchResults = searchQuery.trim()
        ? STAFF_NAV_ITEMS.filter((item) =>
              `${item.label} ${item.group}`
                  .toLowerCase()
                  .includes(searchQuery.trim().toLowerCase())
          ).slice(0, 6)
        : [];

    // Restore the saved desktop sidebar preference.
    useEffect(() => {
        const savedState = window.localStorage.getItem(
            "ummm.staff.sidebar-expanded"
        );

        setSidebarExpanded(savedState !== "collapsed");
        setSidebarReady(true);
    }, []);

    // Save the desktop sidebar preference.
    useEffect(() => {
        if (!sidebarReady) return;

        window.localStorage.setItem(
            "ummm.staff.sidebar-expanded",
            sidebarExpanded ? "expanded" : "collapsed"
        );
    }, [sidebarExpanded, sidebarReady]);

    // Clear both session types used by the staff modules.
    function signOut() {
        clearStaffSession();
        clearDev5Session();
        window.location.assign("/staff/workload");
    }

    function handleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Escape") {
            setSearchOpen(false);
            return;
        }

        if (event.key === "Enter" && searchResults[0]) {
            event.preventDefault();
            router.push(searchResults[0].href);
            setSearchQuery("");
            setSearchOpen(false);
        }
    }

    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-gray-200/80 bg-white/85 px-4 backdrop-blur-lg sm:px-6">
                <button
                    ref={mobileMenuButtonRef}
                    type="button"
                    aria-label="Open staff navigation"
                    aria-expanded={mobileOpen}
                    aria-controls="staff-mobile-sidebar"
                    onClick={() => setMobileOpen(true)}
                    className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand lg:hidden"
                >
                    <svg
                        aria-hidden="true"
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    >
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <span>Menu</span>
                </button>

                <div className="min-w-0">
                    <div className="truncate text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
                        UMMM Staff
                    </div>
                    <div className="text-xs font-medium text-gray-500 sm:text-sm">Staff Portal</div>
                </div>

                <div className="relative ml-auto hidden w-full max-w-sm sm:block">
                    <label className="sr-only" htmlFor="staff-page-search">
                        Search staff pages
                    </label>
                    <div className="relative">
                        <svg
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                        <input
                            id="staff-page-search"
                            type="search"
                            value={searchQuery}
                            onChange={(event) => {
                                setSearchQuery(event.target.value);
                                setSearchOpen(true);
                            }}
                            onFocus={() => setSearchOpen(true)}
                            onKeyDown={handleSearchKeyDown}
                            aria-expanded={searchOpen && searchQuery.trim().length > 0}
                            aria-controls="staff-search-results"
                            placeholder="Search pages and settings..."
                            className="w-full rounded-full border border-gray-200/80 bg-white/70 py-2 pl-9 pr-3 text-sm text-gray-900 shadow-sm backdrop-blur-md outline-none transition placeholder:text-gray-400 focus:border-brand/50 focus:ring-2 focus:ring-brand/15"
                        />
                    </div>
                    {searchOpen && searchQuery.trim() && (
                        <div
                            id="staff-search-results"
                            className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                        >
                            {searchResults.length ? (
                                searchResults.map((item) => (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        onClick={() => {
                                            setSearchQuery("");
                                            setSearchOpen(false);
                                        }}
                                        className="block px-3 py-2 text-sm text-gray-700 hover:bg-brand-light hover:text-brand"
                                    >
                                        <span className="font-medium">{item.label}</span>
                                        <span className="ml-2 text-xs text-gray-500">{item.group}</span>
                                    </Link>
                                ))
                            ) : (
                                <p className="px-3 py-2 text-sm text-gray-500">
                                    No staff pages found.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={signOut}
                    className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-light/60 px-4 py-2 text-sm font-semibold text-brand transition hover:border-brand/30 hover:bg-brand-light focus:outline-none focus:ring-2 focus:ring-brand/30 focus:ring-offset-2"
                >
                    <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M10 17l5-5-5-5" />
                        <path d="M15 12H3" />
                        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                    </svg>
                    Sign out
                </button>
            </header>

            <div className="flex flex-1">
                <StaffSidebar
                    expanded={sidebarExpanded}
                    onToggle={() => setSidebarExpanded((expanded) => !expanded)}
                    mobileOpen={mobileOpen}
                    onMobileOpenChange={setMobileOpen}
                    mobileMenuButtonRef={mobileMenuButtonRef}
                />

                <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    {children}
                </main>
            </div>

            <Footer />
        </div>
    );
}