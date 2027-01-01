import { RadioGroup } from "@ark-ui/react/radio-group";
import { cn } from "@kaget/utils/cn";
import { type ReactNode, useId } from "react";
import { ErrorMessage } from "./error-message";

export type ChoiceChipsProps<T extends string> = Omit<
  RadioGroup.RootProps,
  "children" | "value" | "defaultValue" | "onValueChange"
> & {
  label: string;
  options: { value: T; label: string; disabled?: boolean }[];
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (details: { value: T }) => void;
  /** How to fix the choice: "Choose a wallet to pay from." */
  error?: ReactNode;
  /** Straight on the screen of a phone instead of in a Card: white, and filling the row. */
  raised?: boolean;
  /** Equal columns that fill the row, for two or three short choices. */
  even?: boolean;
  /** Only for screen readers, where the place already says what it is. */
  hideLabel?: boolean;
};

/**
 * Picks exactly one value from a short list, such as a wallet or budget. Place it in a Card. Takes
 * every prop of Ark UI's `RadioGroup.Root`.
 */
export function ChoiceChips<T extends string>({
  label,
  options,
  onValueChange,
  error,
  raised = false,
  even = false,
  hideLabel = false,
  className,
  ...props
}: ChoiceChipsProps<T>) {
  const errorId = useId();

  return (
    <RadioGroup.Root
      invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
      {...props}
      onValueChange={(details) => onValueChange?.({ value: details.value as T })}
      className={cn("flex flex-col gap-8", className)}
    >
      <RadioGroup.Label className={hideLabel ? "sr-only" : "text-caption text-muted"}>
        {label}
      </RadioGroup.Label>
      <div
        className={cn(
          "gap-6",
          even
            ? cn(
                "grid",
                options.length === 2 || options.length === 4 ? "grid-cols-2" : "grid-cols-3",
              )
            : "flex flex-wrap",
        )}
      >
        {options.map((option) => (
          <RadioGroup.Item
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              "relative flex min-h-touch cursor-pointer items-center rounded-control bg-ground px-10 text-label select-none md:px-12",
              even && "justify-center px-6 text-center font-bold md:px-6",
              raised && "max-md:flex-auto max-md:justify-center max-md:bg-surface",
              "[transition:background-color_150ms,color_150ms,box-shadow_100ms]",
              "data-[state=checked]:bg-lime data-[state=checked]:text-on-lime",
              "data-disabled:cursor-not-allowed data-disabled:opacity-45",
              "not-data-disabled:data-[state=unchecked]:hover:inset-ring-[1.5px] not-data-disabled:data-[state=unchecked]:active:inset-ring-[1.5px] inset-ring-control-off",
              "not-data-disabled:data-[state=checked]:hover:bg-lime-deep not-data-disabled:data-[state=checked]:active:bg-lime-deep",
              "data-invalid:inset-ring-[1.5px] data-invalid:inset-ring-danger",
              // The radio that has focus is hidden.
              "data-focus-visible:focus-ring",
            )}
          >
            <RadioGroup.ItemText>{option.label}</RadioGroup.ItemText>
            <RadioGroup.ItemHiddenInput />
          </RadioGroup.Item>
        ))}
      </div>
      {error && (
        <ErrorMessage role="alert" id={errorId}>
          {error}
        </ErrorMessage>
      )}
    </RadioGroup.Root>
  );
}
