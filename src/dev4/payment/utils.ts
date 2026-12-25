// Formatting and grouping for the payment screen. No network calls here.
import type { Fee, PaymentStructure } from "./types";

// 1234.5 + "LKR" -> "LKR 1,234.50"
export function formatMoney(amount: number, currency: string): string {
    const text = amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${currency} ${text}`;
}

// The sum of all fees, only when they all use one currency. Added in cents to avoid 0.1 + 0.2 problems.
export function totalFees(fees: Fee[]): { currency: string; amount: number } | null {
    if (fees.length === 0) return null;
    const currency = fees[0].currency;
    if (fees.some((f) => f.currency !== currency)) return null;
    const cents = fees.reduce((sum, f) => sum + Math.round(f.amount * 100), 0);
    return { currency, amount: cents / 100 };
}

// One payment in full has 1 installment. Everything else is an instalment plan.
export function groupPlans(structures: PaymentStructure[]): { full: PaymentStructure[]; instalment: PaymentStructure[] } {
    return {
        full: structures.filter((s) => s.installments <= 1),
        instalment: structures.filter((s) => s.installments > 1),
    };
}

// "2027-02-03T10:15:00Z" -> "2027-02-03"
export function formatDay(iso: string | null): string {
    return iso ? iso.slice(0, 10) : "-";
}