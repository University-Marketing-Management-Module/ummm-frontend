"use client";
import { useAsync } from "@/shared/hooks/useAsync";
import { tokensOf } from "@/dev4/application/hooks/useApplicationAccess";
import type { StoredAccess } from "@/dev4/application/types";
import { getFees, getPaymentStructures, getPayment } from "../api";
import type { Fee, PaymentStructure } from "../types";

// Loads the payment status and, for the programme of the application, its fees and payment plans.
// A programme that is not in the catalog (or no programme yet) simply has no fees to show.
export function usePayment(access: StoredAccess, programme: string | null) {
    const payment = useAsync(() => getPayment(access.applicationId, tokensOf(access)), [access.applicationId]);
    const fees = useAsync(
        () => (programme ? getFees(programme).catch(() => [] as Fee[]) : Promise.resolve([] as Fee[])),
        [programme],
    );
    const structures = useAsync(
        () => (programme ? getPaymentStructures(programme).catch(() => [] as PaymentStructure[]) : Promise.resolve([] as PaymentStructure[])),
        [programme],
    );
    return { payment, fees, structures };
}