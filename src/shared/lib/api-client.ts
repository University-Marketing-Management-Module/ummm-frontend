// Single fetch wrapper for the whole app (base URL, JWT, X-Otp-Token, X-Link-Token, common error shape).
//
//   const data = await api<MyType>("/applications/1", { linkToken });   // guest with a link token
//   const page = await api<PageResponse<Row>>("/campaigns" + buildQuery({ active: true }));
//
// Login: when someone is logged in (see auth.ts), the access token is added automatically.
// If the server answers 401, the access token is refreshed once with the refresh token and the
// request is sent again. If the refresh fails, the session is cleared.
// Pass `token` to use a specific token yourself (no automatic refresh), or `auth: false` to send none.
import type { ApiError } from "../types/api";
import { clearSession, getSession, updateAccessToken } from "./session";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

export type ApiInit = RequestInit & {
  token?: string;
  otpToken?: string;
  linkToken?: string;
  auth?: boolean;
};

function networkError(): ApiError {
  return { status: 0, code: "NETWORK_ERROR", message: "Cannot reach the server. Please try again." };
}

// One fetch call, with the headers for this request.
async function send(path: string, init: ApiInit, accessToken: string | undefined): Promise<Response> {
  const { token, otpToken, linkToken, auth, headers: extra, ...rest } = init;
  const headers: Record<string, string> = {};
  if (rest.body !== undefined && !(rest.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;
  if (otpToken) headers["X-Otp-Token"] = otpToken;
  if (linkToken) headers["X-Link-Token"] = linkToken;
  try {
    return await fetch(BASE + path, { ...rest, headers: { ...headers, ...(extra as Record<string, string>) } });
  } catch {
    throw networkError();
  }
}

// Gets a new access token. Many requests can fail at the same moment; they share one refresh call.
let refreshing: Promise<boolean> | null = null;

function refreshAccessToken(): Promise<boolean> {
  if (!refreshing) {
    refreshing = doRefresh().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

async function doRefresh(): Promise<boolean> {
  const session = getSession();
  if (!session) return false;
  let res: Response;
  try {
    res = await fetch(BASE + "/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    });
  } catch {
    return false; // server not reachable: keep the session and let the caller see the error
  }
  if (!res.ok) {
    clearSession(); // the refresh token is expired or invalid: the user must log in again
    return false;
  }
  const body = (await res.json()) as { accessToken: string };
  updateAccessToken(body.accessToken);
  return true;
}

// Sends the request, refreshes the login once on 401, and throws the backend error on failure.
async function request(path: string, init: ApiInit): Promise<Response> {
  const useSession = init.token === undefined && init.auth !== false;
  const first = init.token ?? (useSession ? getSession()?.accessToken : undefined);

  let res = await send(path, init, first);
  if (res.status === 401 && useSession && getSession() && (await refreshAccessToken())) {
    res = await send(path, init, getSession()?.accessToken);
  }

  if (!res.ok) {
    let body: ApiError;
    try {
      body = await res.json();
    } catch {
      body = { status: res.status, code: "UNKNOWN", message: res.statusText || "Request failed" };
    }
    throw body; // {status, code, message, fields}
  }
  return res;
}

// JSON request and response.
export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
  const res = await request(path, init);
  return res.status === 204 ? (undefined as T) : res.json();
}

// For file downloads (for example GET /documents/{id}/file).
export async function apiBlob(path: string, init: ApiInit = {}): Promise<Blob> {
  const res = await request(path, init);
  return res.blob();
}

// Builds "?a=1&b=2" from an object. Empty values (null, undefined, "") are left out.
export function buildQuery(params: Record<string, string | number | boolean | null | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}