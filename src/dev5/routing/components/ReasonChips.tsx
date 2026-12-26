/**
 * ReasonChips — Quick-select preset reason pills.
 *
 
 * - Pure presentational component (no internal state): parent owns `value` and updates it via `onPick`.
 * - Using `aria-pressed={active}` lets screen readers announce which chip is currently selected.
 * - Uses the brand color for the active choice and neutral styling for inactive chips.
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
                ? "border-brand bg-brand text-white shadow-sm"
                : "border-gray-200 bg-white text-gray-700 hover:border-brand/50 hover:bg-brand-light/60 hover:text-brand"
            }`}
          >
            {active ? `✓ ${r}` : r}
          </button>
        );
      })}
    </div>
  );
}