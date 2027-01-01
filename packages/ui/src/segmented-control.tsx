import { SegmentGroup } from "@ark-ui/react/segment-group";
import { cn } from "@kaget/utils/cn";

export type SegmentedControlProps<T extends string> = Omit<
  SegmentGroup.RootProps,
  "children" | "value" | "defaultValue" | "onValueChange"
> & {
  /** Names the group for screen readers. */
  label: string;
  /** Two to four. */
  options: { value: T; label: string; disabled?: boolean }[];
  value?: T | null;
  defaultValue?: T | null;
  onValueChange?: (details: { value: T }) => void;
};

/**
 * Switches between a few views of one screen, such as Expense, Income and Transfer. Takes every
 * prop of Ark UI's `SegmentGroup.Root`.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  onValueChange,
  className,
  ...props
}: SegmentedControlProps<T>) {
  return (
    <SegmentGroup.Root
      aria-label={label}
      orientation="horizontal"
      {...props}
      onValueChange={(details) => onValueChange?.({ value: details.value as T })}
      className={cn(
        "relative grid auto-cols-fr grid-flow-col gap-4 rounded-button bg-surface p-4",
        className,
      )}
    >
      <SegmentGroup.Indicator
        className={cn(
          "top-(--top) h-(--height) w-(--width) rounded-pill bg-ink",
          "[--transition-duration:200ms] [--transition-timing-function:ease-out]",
          "motion-reduce:[--transition-duration:0ms]",
        )}
      />
      {options.map((option) => (
        <SegmentGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "relative flex h-touch cursor-pointer items-center justify-center rounded-pill font-bold transition-colors select-none",
            "data-[state=checked]:text-surface",
            "data-disabled:cursor-not-allowed data-disabled:opacity-45",
            "not-data-disabled:data-[state=unchecked]:hover:bg-ground not-data-disabled:data-[state=unchecked]:active:bg-ground",
            options.length > 3 && "text-label font-bold",
            // The radio that has focus is hidden.
            "data-focus-visible:focus-ring",
          )}
        >
          <SegmentGroup.ItemText>{option.label}</SegmentGroup.ItemText>
          <SegmentGroup.ItemHiddenInput />
        </SegmentGroup.Item>
      ))}
    </SegmentGroup.Root>
  );
}
