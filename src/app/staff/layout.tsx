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