// Backend calls of the payment module only. Screens reach them through hooks.
import { api } from "@/shared/lib/api-client";
import type { AccessTokens } from "@/dev4/application/types";
import type { Fee, Payment, PaymentOption, PaymentStructure } from "./types";

// Applicants are guests: they send their link or OTP token, never a staff login.
const guest = (tokens: AccessTokens) => ({ auth: false, linkToken: tokens.linkToken, otpToken: tokens.otpToken });

export const getPayment = (applicationId: number, tokens: AccessTokens) =>
    api<Payment>(`/applications/${applicationId}/payment`, guest(tokens));

export const chooseOption = (applicationId: number, option: PaymentOption, tokens: AccessTokens) =>
    api<Payment>(`/applications/${applicationId}/payment/option`, {
        ...guest(tokens),
        method: "POST",
        body: JSON.stringify({ option }),
    });

// Fee types and payment plans of the programme (DEV02 catalog, public).
export const getFees = (courseId: string) =>
    api<Fee[]>(`/courses/${encodeURIComponent(courseId)}/fees`, { auth: false });

export const getPaymentStructures = (courseId: string) =>
    api<PaymentStructure[]>(`/courses/${encodeURIComponent(courseId)}/payment-structures`, { auth: false });