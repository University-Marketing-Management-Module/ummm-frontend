import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string };

// A label, a multi-line text box and an error message.
export default function Textarea({ label, error, id, rows = 4, className = "", ...rest }: Props) {
    const areaId = id ?? `ta-${label.replace(/\s+/g, "-").toLowerCase()}`;
    return (
        <div className="mb-4">
            <label htmlFor={areaId} className="block text-sm font-medium mb-1">{label}</label>
            <textarea
                id={areaId}
                rows={rows}
                {...rest}
                className={`w-full rounded border px-3 py-2 text-sm ${error ? "border-red-500" : "border-gray-300"} ${className}`}
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}