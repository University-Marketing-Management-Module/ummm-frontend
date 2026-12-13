import type { SelectHTMLAttributes } from "react";

type Option = { value: string; label: string };
type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: Option[];
  error?: string;
  placeholder?: string;
};

export default function Select({ label, options, error, placeholder = "Select...", id, className = "", ...rest }: Props) {
  const selectId = id ?? `sel-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="mb-4">
      <label htmlFor={selectId} className="block text-sm font-medium mb-1">{label}</label>
      <select
        id={selectId}
        {...rest}
        className={`w-full rounded border bg-white px-3 py-2 text-sm ${error ? "border-red-500" : "border-gray-300"} ${className}`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
