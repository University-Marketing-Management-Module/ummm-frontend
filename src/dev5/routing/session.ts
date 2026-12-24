import { api, type ApiInit } from "@/shared/lib/api-client";
import { TOKEN_KEY } from "./constants";

// Temporary sign-in until Dev1's login screen exists.

const readToken = () =>
  typeof window === "undefined" ? undefined : sessionStorage.getItem(TOKEN_KEY) ?? undefined;

/** Same as api(), but adds the signed-in user's token. */
export const authApi = <T>(path: string, init: ApiInit = {}) =>
  api<T>(path, { token: readToken(), ...init });

export async function signIn(email: string, password: string): Promise<void> {
  const result = await api<{ accessToken: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  sessionStorage.setItem(TOKEN_KEY, result.accessToken);
}

export const signOut = () => sessionStorage.removeItem(TOKEN_KEY);