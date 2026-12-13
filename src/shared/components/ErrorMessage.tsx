import type { ApiError } from "../types/api";

// Accepts the backend error shape, a plain string, or anything thrown.
export default function ErrorMessage({ error }: { error: ApiError | string | unknown }) {
  if (!error) return null;
  const e = error as Partial<ApiError>;
  const message = typeof error === "string" ? error : e.message ?? "Something went wrong. Please try again.";
  return (
    <div role="alert" className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
      {message}
    </div>
  );
}
