"use client";
import { useEffect, useState } from "react";
import { ACCESS_STORAGE_KEY } from "../constants";
import type { AccessTokens, StoredAccess } from "../types";

function storage(): Storage | null {
    try {
        return typeof window === "undefined" ? null : window.sessionStorage;
    } catch {
        return null; // storage blocked by the browser
    }
}

// Remembers who the applicant is for this browser tab, so a page reload keeps working.
export function saveAccess(access: StoredAccess): void {
    try {
        storage()?.setItem(ACCESS_STORAGE_KEY, JSON.stringify(access));
    } catch {
        // nothing more to do
    }
}

export function loadAccess(): StoredAccess | null {
    try {
        const raw = storage()?.getItem(ACCESS_STORAGE_KEY);
        if (!raw) return null;
        const value = JSON.parse(raw) as Partial<StoredAccess> | null;
        const hasToken = Boolean(value?.linkToken) !== Boolean(value?.otpToken);
        if (!value || typeof value.applicationId !== "number" || typeof value.refNo !== "string" || !hasToken) {
            return null;
        }
        return value as StoredAccess;
    } catch {
        return null;
    }
}

export function clearAccess(): void {
    try {
        storage()?.removeItem(ACCESS_STORAGE_KEY);
    } catch {
        // nothing more to do
    }
}

// The token part of the access, in the form the API calls need.
export function tokensOf(access: StoredAccess): AccessTokens {
    return { linkToken: access.linkToken, otpToken: access.otpToken };
}

// undefined = still reading, null = no application was started in this tab.
export function useApplicationAccess(): StoredAccess | null | undefined {
    const [access, setAccess] = useState<StoredAccess | null | undefined>(undefined);
    useEffect(() => {
        setAccess(loadAccess());
    }, []);
    return access;
}