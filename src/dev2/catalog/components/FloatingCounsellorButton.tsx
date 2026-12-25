import Link from "next/link";

// Floating help pill matching the portal mockup's persistent counsellor CTA (FR-PORT-03).
export default function FloatingCounsellorButton() {
  return (
    <Link
      href="/enquire?path=NEED_COUNSELLOR"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
    >
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">?</span>
      Need help? Talk to a counsellor
    </Link>
  );
}
