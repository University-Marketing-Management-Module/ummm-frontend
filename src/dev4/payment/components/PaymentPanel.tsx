"use client";
import { useState } from "react";
import { Badge, Button, ErrorMessage, Spinner } from "@/shared/components";
import { tokensOf } from "@/dev4/application/hooks/useApplicationAccess";
import type { StoredAccess } from "@/dev4/application/types";
import { chooseOption } from "../api";
import { MESSAGES, OPTION_LABEL, PAYMENT_STATUS } from "../constants";
import { usePayment } from "../hooks/usePayment";
import type { PaymentOption, PaymentStructure } from "../types";
import { formatDay, formatMoney, groupPlans, totalFees } from "../utils";

type Props = { access: StoredAccess; programme: string | null; submitted: boolean };

// The payment step of the applicant: fees, the full or instalment option, and the payment status (FR-PAY-05, FR-PAY-07).
export default function PaymentPanel({ access, programme, submitted }: Props) {
    const { payment, fees, structures } = usePayment(access, programme);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<unknown>(null);

    if (payment.error) return <ErrorMessage error={payment.error} />;
    if (payment.data === null) return <Spinner />;

    const current = payment.data;
    const status = PAYMENT_STATUS[current.status];
    const paid = current.status === "PAID";
    const feeList = fees.data ?? [];
    const total = totalFees(feeList);
    const plans = groupPlans(structures.data ?? []);

    async function choose(option: PaymentOption) {
        setBusy(true);
        setError(null);
        try {
            await chooseOption(access.applicationId, option, tokensOf(access));
            payment.reload();
        } catch (e) {
            setError(e);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="max-w-2xl">
            <p className="mb-4 flex items-center gap-2 text-sm">
                Payment status: <Badge tone={status.tone}>{status.label}</Badge>
                {current.option && <span className="text-gray-600">({OPTION_LABEL[current.option]})</span>}
            </p>

            {paid && (
                <p className="mb-4 rounded border border-green-300 bg-green-50 p-3 text-sm text-green-800">
                    {MESSAGES.paid} Reference {current.reference} on {formatDay(current.paidAt)}.
                </p>
            )}
            {current.status === "PENDING" && (
                <p className="mb-4 rounded border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">{MESSAGES.pending}</p>
            )}
            {!submitted && <p className="mb-4 text-sm text-gray-700">{MESSAGES.submitFirst}</p>}
            <ErrorMessage error={error} />

            <h2 className="mb-2 text-lg font-semibold">Fees</h2>
            {fees.loading ? (
                <Spinner />
            ) : feeList.length === 0 ? (
                <p className="mb-6 text-sm text-gray-600">{MESSAGES.noFees}</p>
            ) : (
                <table className="mb-6 w-full text-sm">
                    <tbody>
                    {feeList.map((f) => (
                        <tr key={f.feeType} className="border-b border-gray-100">
                            <td className="py-1 pr-4">{f.feeType}{f.description && <span className="block text-xs text-gray-500">{f.description}</span>}</td>
                            <td className="py-1 text-right">{formatMoney(f.amount, f.currency)}</td>
                        </tr>
                    ))}
                    {total && (
                        <tr className="font-semibold">
                            <td className="py-1 pr-4">Total</td>
                            <td className="py-1 text-right">{formatMoney(total.amount, total.currency)}</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            )}

            <h2 className="mb-2 text-lg font-semibold">Payment option</h2>
            <div className="mb-4 grid gap-4 sm:grid-cols-2">
                <OptionCard
                    option="FULL"
                    plans={plans.full}
                    selected={current.option === "FULL"}
                    disabled={busy || paid || !submitted}
                    onChoose={choose}
                />
                <OptionCard
                    option="INSTALMENT"
                    plans={plans.instalment}
                    selected={current.option === "INSTALMENT"}
                    disabled={busy || paid || !submitted}
                    onChoose={choose}
                />
            </div>
            <p className="mb-4 text-xs text-gray-500">{MESSAGES.portalNote}</p>
            <Button variant="secondary" onClick={payment.reload}>Refresh status</Button>
        </div>
    );
}

type CardProps = {
    option: PaymentOption;
    plans: PaymentStructure[];
    selected: boolean;
    disabled: boolean;
    onChoose: (option: PaymentOption) => void;
};

function OptionCard({ option, plans, selected, disabled, onChoose }: CardProps) {
    return (
        <div className={`rounded border p-4 ${selected ? "border-brand bg-brand-light" : "border-gray-200 bg-white"}`}>
            <h3 className="mb-2 font-medium">{OPTION_LABEL[option]}</h3>
            <ul className="mb-3 space-y-1 text-sm text-gray-600">
                {plans.length === 0 && <li>Details come with your offer.</li>}
                {plans.map((p) => (
                    <li key={p.id}>
                        <span className="font-medium">{p.name}</span>: {p.scheduleSummary}
                    </li>
                ))}
            </ul>
            <Button variant={selected ? "secondary" : "primary"} disabled={disabled || selected} onClick={() => onChoose(option)}>
                {selected ? "Chosen" : "Choose"}
            </Button>
        </div>
    );
}