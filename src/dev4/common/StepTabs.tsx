type Step<T extends string> = { id: T; label: string };

type Props<T extends string> = {
    steps: Step<T>[];
    current: T;
    onChange: (id: T) => void;
};

// Numbered step bar. It has the same look as DEV02's enquiry step bar, and every step can be opened.
export default function StepTabs<T extends string>({ steps, current, onChange }: Props<T>) {
    const currentIndex = steps.findIndex((s) => s.id === current);
    return (
        <nav aria-label="Application steps" className="mb-6 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm sm:px-6">
            <ol className="flex flex-wrap items-center justify-between gap-2">
                {steps.map((step, index) => {
                    const done = index < currentIndex;
                    const active = index === currentIndex;
                    return (
                        <li key={step.id}>
                            <button type="button" onClick={() => onChange(step.id)} className="flex items-center gap-2 text-left hover:opacity-80">
                                <span
                                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                        done
                                            ? "bg-emerald-600 text-white"
                                            : active
                                                ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                                                : "bg-gray-100 text-gray-500"
                                    }`}
                                >
                                    {done ? "✓" : index + 1}
                                </span>
                                <span className={`text-xs font-semibold sm:text-sm ${active ? "text-gray-900" : "text-gray-500"}`}>{step.label}</span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}