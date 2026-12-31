import { SegmentGroup } from "@ark-ui/react/segment-group";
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
    <SegmentGroup.Root
      aria-label={label}
      orientation="horizontal"
      value={value}
      onValueChange={(details) => onChange(details.value as T)}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-4 rounded-button bg-surface p-4",
        className,
      )}
    >
      {options.map((option) => (
        <SegmentGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "relative flex h-touch cursor-pointer items-center justify-center rounded-pill font-bold select-none",
            "data-[state=checked]:bg-ink data-[state=checked]:text-surface",
            // The radio that has focus is hidden, so show the browser's focus ring on the segment.
            "data-focus-visible:[outline:auto]",
          )}
        >
          <SegmentGroup.ItemText>{option.label}</SegmentGroup.ItemText>
          <SegmentGroup.ItemHiddenInput />
        </SegmentGroup.Item>
      ))}
    </SegmentGroup.Root>
  );
}
