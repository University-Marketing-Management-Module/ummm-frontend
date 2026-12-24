// Login and logout. The session itself is kept by session.ts.
import type { LoginResponse } from "../types/api";
import { api } from "./api-client";
import { clearSession, setSession } from "./session";
import type { Session } from "./session";

// POST /auth/login. Throws the backend error (for example 401 "Invalid email or password").
export async function login(email: string, password: string): Promise<Session> {
    const response = await api<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        auth: false,
    });
    const session: Session = {
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        userType: response.userType,
        roles: response.roles,
    };
    setSession(session);
    return session;
}

export function logout(): void {
    clearSession();
}