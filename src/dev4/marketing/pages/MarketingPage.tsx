"use client";
import { useState } from "react";
import { Button } from "@/shared/components";
import { useSession } from "@/shared/hooks/useSession";
import { logout } from "@/shared/lib/auth";
import StaffSignIn from "@/dev4/application/components/StaffSignIn";
import CampaignsPanel from "../components/CampaignsPanel";
import DashboardPanel from "../components/DashboardPanel";
import EventsPanel from "../components/EventsPanel";
import { TABS } from "../constants";
import type { TabKey } from "../constants";

// Staff marketing screen: dashboard, campaigns and events in one place (ST-175).
// The backend checks the permissions; a staff member without one sees the error message.
export default function MarketingPage() {
    const session = useSession();
    if (session === null || session.userType !== "STAFF") return <StaffSignIn />;
    return <Marketing />;
}

function Marketing() {
    const [tab, setTab] = useState<TabKey>("dashboard");

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Marketing</h1>
                <Button variant="secondary" onClick={logout}>Sign out</Button>
            </div>

            <div className="mb-6 flex gap-2 border-b border-gray-200" role="tablist">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        role="tab"
                        aria-selected={tab === t.key}
                        onClick={() => setTab(t.key)}
                        className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
                            tab === t.key ? "border-brand text-brand" : "border-transparent text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === "dashboard" && <DashboardPanel />}
            {tab === "campaigns" && <CampaignsPanel />}
            {tab === "events" && <EventsPanel />}
        </div>
    );
}