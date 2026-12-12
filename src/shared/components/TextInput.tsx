import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string };

export default function TextInput({ label, error, id, className = "", ...rest }: Props) {
  const inputId = id ?? `in-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="mb-4">
      <label htmlFor={inputId} className="block text-sm font-medium mb-1">{label}</label>
      <input
        id={inputId}
        {...rest}
        className={`w-full rounded border px-3 py-2 text-sm ${error ? "border-red-500" : "border-gray-300"} ${className}`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
