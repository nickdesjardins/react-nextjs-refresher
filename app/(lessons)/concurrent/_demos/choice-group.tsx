import { cx } from "@/lib/cx";

export type Choice<T extends string> = { value: T; label: string };

export type ChoiceGroupProps<T extends string> = {
  /** Accessible name of the group, e.g. "How the units reach Temperature". */
  label: string;
  choices: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
};

/**
 * A row of toggle buttons for picking one option. Each button reports its
 * state with aria-pressed. Presentational and stateless: no "use client",
 * because only Client Components import it (they own the state and handler).
 */
export function ChoiceGroup<T extends string>({ label, choices, value, onChange }: ChoiceGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-lg border border-rule bg-surface p-1"
    >
      {choices.map((choice) => {
        const pressed = choice.value === value;
        return (
          <button
            key={choice.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(choice.value)}
            className={cx(
              "rounded-md px-3 py-1.5 text-sm font-bold transition-colors",
              pressed ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken hover:text-ink",
            )}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}
