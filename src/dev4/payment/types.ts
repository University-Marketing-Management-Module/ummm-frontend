// Data shapes of the payment module (docs/API_CONTRACT.md).

export type PaymentStatus = "NOT_PAID" | "PENDING" | "PAID";
export type PaymentOption = "FULL" | "INSTALMENT";

// GET /applications/{id}/payment. option, reference and paidAt are null until they exist.
export interface Payment {
    applicationId: number;
    refNo: string;
    option: PaymentOption | null;
    status: PaymentStatus;
    reference: string | null;
    paidAt: string | null;
}

// One fee of a programme (GET /courses/{id}/fees, DEV02).
export interface Fee {
    feeType: string;
    currency: string;
    amount: number;
    description: string | null;
}

// One payment plan of a programme (GET /courses/{id}/payment-structures, DEV02).
export interface PaymentStructure {
    id: string;
    name: string;
    installments: number;
    scheduleSummary: string;
}