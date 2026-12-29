"use client";
import { useEffect, useState } from "react";
import { Button, Checkbox, Spinner, TextInput } from "@/shared/components";
import SignInCard from "@/dev5/routing/components/SignInCard";
import { ErrorBox, explainError, type FriendlyError } from "@/dev5/routing/components/Ui";
import { useProtectedData } from "@/dev5/routing/hooks/useProtectedData";
import { communicationApi } from "../api";
import type { ReminderRule } from "../types";

const NAMES: Record<string, string> = {
  NO_ACTION: "Enquiry with no further action",
  DRAFT: "Unfinished application draft",
  UNPAID: "Unpaid application (repeats)",
};

export default function ReminderRulesPage() {
  const { data, loading, needsSignIn, error, reload } = useProtectedData(communicationApi.getReminderRules);
  const [rules, setRules] = useState<ReminderRule[]>([]);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<FriendlyError | null>(null);

  useEffect(() => { if (data) setRules(data); }, [data]);

  function change(code: string, patch: Partial<ReminderRule>) {
    setSaved(false);
    setRules((list) => list.map((r) => (r.code === code ? { ...r, ...patch } : r)));
  }

  async function save() {
    setBusy(true);
    setSaveError(null);
    try {
      setRules(await communicationApi.updateReminderRules(rules));
      setSaved(true);
    } catch (e) {
      setSaveError(explainError(e));
    }
    setBusy(false);
  }

  if (needsSignIn) return <SignInCard onDone={reload} />;
  if (loading) return <Spinner />;

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Reminder Settings</h1>
      <ErrorBox error={saveError ?? error} />
      {rules.map((rule) => (
        <div key={rule.code} className="rounded border border-gray-200 bg-white p-4">
          <h2 className="mb-2 font-semibold">{NAMES[rule.code] ?? rule.code}</h2>
          <TextInput label="Waiting days" id={`days-${rule.code}`} type="number" min={1} max={365}
            value={rule.waitingDays}
            onChange={(e) => change(rule.code, { waitingDays: Number(e.target.value) })} />
          <Checkbox label="Enabled" id={`enabled-${rule.code}`} checked={rule.enabled}
            onChange={(e) => change(rule.code, { enabled: e.target.checked })} />
        </div>
      ))}
      <Button onClick={() => void save()} loading={busy} disabled={rules.length === 0}>Save</Button>
      {saved && <p className="text-sm text-green-700" role="status">Saved.</p>}
    </div>
  );
}
