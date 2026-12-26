/**
 * ReasonChips — Quick-select preset reason pills.
 *
 
 * - Pure presentational component (no internal state): parent owns `value` and updates it via `onPick`.
 * - Using `aria-pressed={active}` lets screen readers announce which chip is currently selected.
 * - Theme matches Dev 2: `slate-900` dark pill for active choice, soft indigo hover for inactive chips.
 */
export default function ReasonChips({
  reasons,
  value,
  onPick,
}: {
  reasons: string[];
  value: string;
  onPick: (reason: string) => void;
}) {
  return (
    <div className="my-2 flex flex-wrap gap-2">
      {reasons.map((r) => {
        // Active chip highlights automatically when the textarea matches a preset string
        const active = value === r;
        return (
          <button
            key={r}
            type="button" // prevents accidentally submitting a surrounding <form>
            aria-pressed={active}
            onClick={() => onPick(r)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-150 active:scale-95 ${
              active
                ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                : "border-gray-200 bg-white text-gray-700 hover:border-indigo-400 hover:bg-indigo-50/60 hover:text-indigo-800"
            }`}
          >
            {active ? `✓ ${r}` : r}
          </button>
        );
      })}
    </div>
  );
}