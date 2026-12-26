// Fixed values and messages of the payment module.
import type { PaymentOption, PaymentStatus } from "./types";

export type Tone = "gray" | "green" | "red" | "yellow" | "blue";

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
    NOT_PAID: { label: "Not paid", tone: "gray" },
    PENDING: { label: "Waiting for payment", tone: "yellow" },
    PAID: { label: "Paid", tone: "green" },
};

export const OPTION_LABEL: Record<PaymentOption, string> = {
    FULL: "Pay in full",
    INSTALMENT: "Pay by instalments",
};

export const MESSAGES = {
    submitFirst: "Submit your application first. You can choose a payment option after that.",
    noFees: "Fee details are not available for this programme yet.",
    paid: "Your payment was received. The university will now complete your registration.",
    pending: "Your option is saved. Pay through the university payment portal. This page shows Paid when the payment is confirmed.",
    portalNote: "Payments are made in the university payment portal. This page only shows the result.",
} as const;