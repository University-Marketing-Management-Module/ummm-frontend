
"use client";

import { useEffect, useRef, useState } from "react";
import Footer from "@/shared/components/Footer";
import StaffSidebar from "@/shared/components/StaffSidebar";
import { logout as clearStaffSession } from "@/shared/lib/auth";
import { signOut as clearDev5Session } from "@/dev5/routing/session";

// Shared staff layout with responsive sidebar navigation.
export default function StaffLayout({
                                        children,
                                    }: {
    children: React.ReactNode;
}) {
    const [sidebarExpanded, setSidebarExpanded] = useState(true);
    const [sidebarReady, setSidebarReady] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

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

    return (
        <div className="flex min-h-screen flex-col">
            {/* Single dark staff header with mobile menu and sign-out. */}
            <header className="sticky top-0 z-50 flex h-12 shrink-0 items-center gap-3 bg-gray-900 px-4 text-white sm:px-6">
                <button
                    ref={mobileMenuButtonRef}
                    type="button"
                    aria-label="Open staff navigation"
                    aria-expanded={mobileOpen}
                    aria-controls="staff-mobile-sidebar"
                    onClick={() => setMobileOpen(true)}
                    className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white lg:hidden"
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

                <span className="font-semibold">UMMM Staff</span>

                <button
                    type="button"
                    onClick={signOut}
                    className="ml-auto rounded-md border border-white/30 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
                >
                    Sign out
                </button>
            </header>

            <div className="flex min-h-0 flex-1">
                <StaffSidebar
                    expanded={sidebarExpanded}
                    onToggle={() => setSidebarExpanded((expanded) => !expanded)}
                    mobileOpen={mobileOpen}
                    onMobileOpenChange={setMobileOpen}
                    mobileMenuButtonRef={mobileMenuButtonRef}
                />

                {/* Reserve space for the fixed desktop sidebar. */}
                <div
                    aria-hidden="true"
                    className="hidden shrink-0 transition-[width] duration-300 ease-in-out lg:block"
                    style={{ width: sidebarExpanded ? 256 : 72 }}
                />

                <main className="min-w-0 w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    {children}
                </main>
            </div>

            <Footer />
        </div>
    );
}
