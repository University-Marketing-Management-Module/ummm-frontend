// Dev1 owns shared/. Single fetch wrapper: base URL, JWT header, X-Otp-Token, common error shape.
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";
export async function api<T>(path: string, init: RequestInit & { token?: string; otpToken?: string } = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (init.token) headers["Authorization"] = `Bearer ${init.token}`;
  if (init.otpToken) headers["X-Otp-Token"] = init.otpToken;
  const res = await fetch(BASE + path, { ...init, headers: { ...headers, ...(init.headers as Record<string, string>) } });
  if (!res.ok) throw await res.json(); // {status, code, message, fields}
  return res.status === 204 ? (undefined as T) : res.json();
}
