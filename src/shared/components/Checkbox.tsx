import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string; error?: string };

// A tick box with its text (for example "I accept the privacy notice").
export default function Checkbox({ label, error, id, className = "", ...rest }: Props) {
    const boxId = id ?? `cb-${label.replace(/\s+/g, "-").toLowerCase()}`;
    return (
        <div className="mb-4">
            <label htmlFor={boxId} className="flex items-start gap-2 text-sm">
                <input id={boxId} type="checkbox" {...rest} className={`mt-0.5 h-4 w-4 ${className}`} />
                <span>{label}</span>
            </label>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}