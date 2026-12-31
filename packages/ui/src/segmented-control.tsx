import { cn } from "@kaget/utils/cn";

export type SegmentedControlProps<T extends string> = {
  /** Names the group for screen readers. */
  label: string;
  /** Two to four. */
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Switches between a few views of one screen, such as Expense, Income and Transfer. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields, this switches views.
    <div
      role="group"
      aria-label={label}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-4 rounded-button bg-surface p-4",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="h-touch cursor-pointer rounded-pill font-bold aria-pressed:bg-ink aria-pressed:text-surface"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
