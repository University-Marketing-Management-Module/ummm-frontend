import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string; error?: string };

// Choose a file. Read it in onChange with e.target.files?.[0].
// By default only the types the backend accepts (PDF, JPG, PNG; max 10 MB).
export default function FileInput({ label, error, id, accept = ".pdf,.jpg,.jpeg,.png", className = "", ...rest }: Props) {
    const inputId = id ?? `file-${label.replace(/\s+/g, "-").toLowerCase()}`;
    return (
        <div className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium mb-1">{label}</label>
            <input
                id={inputId}
                type="file"
                accept={accept}
                {...rest}
                className={`block w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm ${className}`}
            />
            <p className="mt-1 text-xs text-gray-500">PDF, JPG or PNG, up to 10 MB.</p>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}