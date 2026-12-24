/** Clickable common reasons. The text box stays editable. */
export default function ReasonChips({ reasons, value, onPick }:
  { reasons: string[]; value: string; onPick: (reason: string) => void }) {
  return (
    <div className="my-2 flex flex-wrap gap-2">
      {reasons.map((r) => (
        <button key={r} type="button" onClick={() => onPick(r)}
          className={`rounded-full border px-3 py-1 text-xs transition active:scale-95 ${
            value === r ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 bg-white hover:border-blue-400"}`}>
          {r}
        </button>
      ))}
    </div>
  );
}
