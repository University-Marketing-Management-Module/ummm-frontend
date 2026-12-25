"use client";
import { Badge, Button, ErrorMessage, Table } from "@/shared/components";
import type { Column } from "@/shared/components";
import { MESSAGES } from "../constants";
import { useDashboard } from "../hooks/useMarketingData";
import type { CampaignRow, EventRow } from "../types";
import { formatCount, formatMoney, formatPercent } from "../utils";

// Dashboard tab: cost, revenue, ROI, leads and cost per lead (FR-MKT). "-" means not known yet.
export default function DashboardPanel() {
    const { data, loading, error, reload } = useDashboard();

    const campaignColumns: Column<CampaignRow>[] = [
        { header: "Campaign", render: (c) => <span>{c.name} <span className="font-mono text-xs text-gray-500">{c.code}</span></span> },
        { header: "Status", render: (c) => <Badge tone={c.active ? "green" : "gray"}>{c.active ? "Active" : "Inactive"}</Badge> },
        { header: "Spend", render: (c) => formatMoney(c.spend) },
        { header: "Revenue", render: (c) => formatMoney(c.revenue) },
        { header: "ROI", render: (c) => formatPercent(c.roi) },
        { header: "Leads", render: (c) => formatCount(c.leads) },
        { header: "Cost per lead", render: (c) => formatMoney(c.costPerLead) },
    ];

    const eventColumns: Column<EventRow>[] = [
        { header: "Event", render: (e) => e.name },
        { header: "Date", render: (e) => e.eventDate },
        { header: "Spend", render: (e) => formatMoney(e.spend) },
        { header: "Revenue", render: (e) => formatMoney(e.revenue) },
        { header: "ROI", render: (e) => formatPercent(e.roi) },
        { header: "Registered", render: (e) => e.registeredCount },
        { header: "Attended", render: (e) => e.attendedCount },
    ];

    return (
        <div>
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">ROI = (revenue - spend) / spend. Cost per lead = spend / leads.</p>
                <Button variant="secondary" onClick={reload}>Refresh</Button>
            </div>
            <ErrorMessage error={error} />
            {loading && <p className="text-sm text-gray-500">Loading...</p>}
            {data && (
                <>
                    <p className={`mb-4 rounded border p-3 text-sm ${data.leadsAreDemo ? "border-yellow-300 bg-yellow-50 text-yellow-800" : "border-gray-200 bg-gray-50 text-gray-600"}`}>
                        {data.leadsAreDemo ? MESSAGES.leadsDemo : MESSAGES.leadsMissing} {MESSAGES.noRoi}
                    </p>
                    <h2 className="mb-2 text-lg font-semibold">Campaigns</h2>
                    <div className="mb-6">
                        <Table columns={campaignColumns} rows={data.campaigns} rowKey={(c) => c.id} empty="No campaigns yet." />
                    </div>
                    <h2 className="mb-2 text-lg font-semibold">Events</h2>
                    <Table columns={eventColumns} rows={data.events} rowKey={(e) => e.id} empty="No events yet." />
                </>
            )}
        </div>
    );
}