import { RadioGroup } from "@ark-ui/react/radio-group";
import { cn } from "@kaget/utils/cn";

export type ChoiceChipsProps<T extends string> = Omit<
  RadioGroup.RootProps,
  "children" | "value" | "defaultValue" | "onValueChange"
> & {
  label: string;
  options: { value: T; label: string }[];
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (details: { value: T }) => void;
};

/**
 * Picks exactly one value from a short list, such as a wallet or budget. Place it in a Card. Takes
 * every prop of Ark UI's `RadioGroup.Root`.
 */
export function ChoiceChips<T extends string>({
  label,
  options,
  onValueChange,
  className,
  ...props
}: ChoiceChipsProps<T>) {
  return (
    <RadioGroup.Root
      {...props}
      onValueChange={(details) => onValueChange?.({ value: details.value as T })}
      className={cn("flex flex-col gap-8", className)}
    >
      <RadioGroup.Label className="text-caption text-muted">{label}</RadioGroup.Label>
      <div className="flex flex-wrap gap-6">
        {options.map((option) => (
          <RadioGroup.Item
            key={option.value}
            value={option.value}
            className={cn(
              "relative flex min-h-touch cursor-pointer items-center rounded-control bg-ground px-12 text-label transition-colors select-none",
              "data-[state=checked]:bg-lime data-[state=checked]:text-on-lime",
              // The radio that has focus is hidden, so show the browser's focus ring on the chip.
              "data-focus-visible:[outline:auto]",
            )}
          >
            <RadioGroup.ItemText>{option.label}</RadioGroup.ItemText>
            <RadioGroup.ItemHiddenInput />
          </RadioGroup.Item>
        ))}
      </div>
    </RadioGroup.Root>
  );
}
