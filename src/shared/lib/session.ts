// The login session (JWT access token + refresh token) kept for the current browser tab.
// It lives in sessionStorage: it survives a page reload and is cleared when the tab closes.
// Only the API client and the login/logout helpers should change it.
import type { UserType } from "../types/api";

export interface Session {
    accessToken: string;
    refreshToken: string;
    userType: UserType;
    roles: string[];
}

const STORAGE_KEY = "ummm.session";

let current: Session | null | undefined; // undefined = not read from storage yet
const listeners = new Set<() => void>();

function storage(): Storage | null {
    try {
        return typeof window === "undefined" ? null : window.sessionStorage;
    } catch {
        return null; // storage blocked by the browser
    }
}

function isSession(value: unknown): value is Session {
    const s = value as Session | null;
    return (
        !!s &&
        typeof s.accessToken === "string" &&
        typeof s.refreshToken === "string" &&
        (s.userType === "STAFF" || s.userType === "APPLICANT") &&
        Array.isArray(s.roles)
    );
}

function notify() {
    listeners.forEach((listener) => listener());
}

// The current session, or null when nobody is logged in. Returns the same object until it changes.
export function getSession(): Session | null {
    if (current === undefined) {
        current = null;
        try {
            const raw = storage()?.getItem(STORAGE_KEY);
            const parsed: unknown = raw ? JSON.parse(raw) : null;
            if (isSession(parsed)) current = parsed;
        } catch {
            current = null;
        }
    }
    return current;
}

export function setSession(session: Session): void {
    current = session;
    try {
        storage()?.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
        // the session still works in memory
    }
    notify();
}

// After a refresh only the access token changes.
export function updateAccessToken(accessToken: string): void {
    const session = getSession();
    if (session) setSession({ ...session, accessToken });
}

export function clearSession(): void {
    current = null;
    try {
        storage()?.removeItem(STORAGE_KEY);
    } catch {
        // nothing more to do
    }
    notify();
}

// For React (see useSession). Returns a function that stops listening.
export function subscribeSession(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}