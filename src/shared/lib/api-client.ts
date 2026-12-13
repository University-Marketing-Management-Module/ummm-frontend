// Single fetch wrapper for the whole app (base URL, JWT, X-Otp-Token, common error shape).
// Usage: const data = await api<MyType>("/applications/1", { token });
import type { ApiError } from "../types/api";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

export type ApiInit = RequestInit & { token?: string; otpToken?: string; linkToken?: string };

export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { token, otpToken, linkToken, headers: extra, ...rest } = init;
  const headers: Record<string, string> = {};
  if (rest.body !== undefined && !(rest.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (otpToken) headers["X-Otp-Token"] = otpToken;
  if (linkToken) headers["X-Link-Token"] = linkToken;

  let res: Response;
  try {
    res = await fetch(BASE + path, { ...rest, headers: { ...headers, ...(extra as Record<string, string>) } });
  } catch {
    throw { status: 0, code: "NETWORK_ERROR", message: "Cannot reach the server. Please try again." } as ApiError;
  }
  if (!res.ok) {
    let body: ApiError;
    try { body = await res.json(); }
    catch { body = { status: res.status, code: "UNKNOWN", message: res.statusText || "Request failed" }; }
    throw body;
  }
  return res.status === 204 ? (undefined as T) : res.json();
}
