import type { ReactNode } from "react";

export type BadgeTone = "gray" | "green" | "red" | "yellow" | "blue";

const tones: Record<BadgeTone, string> = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
    yellow: "bg-yellow-100 text-yellow-800",
    blue: "bg-blue-100 text-blue-800",
};

// A small coloured label for a status, for example <Badge tone="green">VERIFIED</Badge>.
export default function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
    return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}