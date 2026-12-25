"use client";
import { useSyncExternalStore } from "react";
import { getSession, subscribeSession } from "../lib/session";
import type { Session } from "../lib/session";

// The current login session in a component. Returns null when nobody is logged in
// (and always null on the server, so the first render matches).
export function useSession(): Session | null {
    return useSyncExternalStore(subscribeSession, getSession, () => null);
}