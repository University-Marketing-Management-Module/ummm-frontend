import { WIZARD_STEPS } from "../constants";

type Props = {
  currentStep: number;
  onStepClick?: (step: number) => void;
};

// Horizontal step bar with green checkmarks for completed steps, matching the portal wizard mockup.
export default function StepProgressBar({ currentStep, onStepClick }: Props) {
  return (
    <nav aria-label="Enquiry progress" className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm sm:px-6">
      <ol className="flex flex-wrap items-center justify-between gap-2">
        {WIZARD_STEPS.map((step, index) => {
          const isDone = step.id < currentStep;
          const isActive = step.id === currentStep;
          const canJump = Boolean(onStepClick && isDone);

          return (
            <li key={step.id} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onStepClick?.(step.id)}
                className={`flex items-center gap-2 text-left ${
                  canJump ? "cursor-pointer hover:opacity-80" : "cursor-default"
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isDone
                      ? "bg-emerald-600 text-white"
                      : isActive
                        ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                        : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {isDone ? "✓" : step.id}
                </span>
                <span
                  className={`text-xs font-semibold sm:text-sm ${
                    isActive ? "text-indigo-700" : isDone ? "text-emerald-700" : "text-gray-500"
                  }`}
                >
                  {step.label}
                </span>
              </button>
              {index < WIZARD_STEPS.length - 1 && (
                <span
                  className={`hidden h-0.5 flex-1 rounded sm:block ${
                    isDone ? "bg-emerald-500" : "bg-gray-200"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
