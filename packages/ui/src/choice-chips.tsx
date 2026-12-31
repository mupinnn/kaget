import { cn } from "@kaget/utils/cn";
import { useId } from "react";

export type ChoiceChipsProps<T extends string> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Picks exactly one value from a short list, such as a wallet or budget. Place it in a Card. */
export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: ChoiceChipsProps<T>) {
  const labelId = useId();

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset's legend cannot take part in the flex layout.
    <div role="group" aria-labelledby={labelId} className={cn("flex flex-col gap-8", className)}>
      <span id={labelId} className="text-caption text-muted">
        {label}
      </span>
      <div className="flex flex-wrap gap-6">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className="min-h-touch cursor-pointer rounded-control bg-ground px-12 text-label aria-pressed:bg-lime"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
