import type { ReactNode } from "react";

type Props = {
    label: string; // small purple label above the title, for example "Staff"
    title: string;
    actions?: ReactNode; // buttons or badges on the right of the title
    children: ReactNode;
};

// The page frame used by every DEV04 screen. It copies the look of DEV02's pages
// (white rounded card, small purple label, bold title) so all screens match.
export default function PageShell({ label, title, actions, children }: Props) {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">{label}</span>
                    <h1 className="mt-1 text-2xl font-bold text-gray-900">{title}</h1>
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
            {children}
        </div>
    );
}