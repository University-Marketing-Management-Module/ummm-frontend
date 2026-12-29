"use client";
import { useCallback, useState } from "react";
import { Spinner, TextInput } from "@/shared/components";
import SignInCard from "@/dev5/routing/components/SignInCard";
import { ErrorBox } from "@/dev5/routing/components/Ui";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { communicationApi } from "../api";

export default function EngagementReportsPage() {
  const [range, setRange] = useState({ from: "", to: "" });
  const loader = useCallback(() => communicationApi.getEngagementReport(range.from, range.to), [range]);
  const { data, loading, needsSignIn, error, reload } = useProtectedData(loader);

  if (needsSignIn) return <SignInCard onDone={reload} />;

  const cards = data ? [
    ["Messages sent", data.messagesSent],
    ["Messages failed", data.messagesFailed],
    ["Delivery rate", `${Math.round(data.deliveryRate * 100)}%`],
    ["Reminders sent", data.remindersSent],
    ["Chatbot sessions", data.chatbotSessions],
    ["Escalations", data.escalations],
  ] : [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Engagement</h1>
      <div className="flex flex-wrap gap-3">
        <TextInput label="From" type="date" value={range.from}
          onChange={(e) => setRange({ ...range, from: e.target.value })} />
        <TextInput label="To" type="date" value={range.to}
          onChange={(e) => setRange({ ...range, to: e.target.value })} />
      </div>
      <p className="text-sm text-gray-500">With no dates, the last 30 days are shown.</p>
      <ErrorBox error={error} />
      {loading ? <Spinner /> : !error && (
        <div className="grid gap-3 sm:grid-cols-3">
          {cards.map(([label, value]) => (
            <div key={label} className="rounded border border-gray-200 bg-white p-4">
              <p className="text-sm text-gray-600">{label}</p>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
