import { createListCollection, Select } from "@ark-ui/react/select";
import { cn } from "@kaget/utils/cn";
import { useMemo } from "react";
import { fieldVariants } from "./field-frame";

export type SelectFieldProps<T extends string> = Omit<
  Select.RootProps<{ value: T; label: string }>,
  "children" | "collection" | "value" | "defaultValue" | "onValueChange" | "multiple" | "asChild"
> & {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onValueChange: (details: { value: T }) => void;
  /** Small and lavender, without a visible label. For the budget of an item. */
  compact?: boolean;
  /** A row of a List, with the value at its end. For settings. */
  row?: boolean;
};

/**
 * Picks one value where chips would take too much room, such as inside a list of items. Otherwise
 * use ChoiceChips, which show every option. Takes every prop of Ark UI's `Select.Root`.
 */
export function SelectField<T extends string>({
  label,
  options,
  value,
  onValueChange,
  compact = false,
  row = false,
  className,
  ...props
}: SelectFieldProps<T>) {
  const collection = useMemo(() => createListCollection({ items: options }), [options]);

  return (
    <Select.Root
      positioning={row ? { placement: "bottom-end" } : { sameWidth: !compact }}
      {...props}
      collection={collection}
      value={[value]}
      onValueChange={(details) => {
        const next = details.items[0];
        if (next) onValueChange({ value: next.value });
      }}
      className={cn(
        "flex",
        row
          ? "relative min-h-row items-center justify-between gap-12 has-focus-visible:rounded-input has-focus-visible:focus-ring"
          : "flex-col gap-4",
        !compact && "w-full",
        className,
      )}
    >
      <Select.Label className={row ? "font-bold" : compact ? "sr-only" : fieldVariants.form.label}>
        {label}
      </Select.Label>
      <Select.Control>
        <Select.Trigger
          className={
            row
              ? // The whole row opens the list.
                "flex cursor-pointer items-center gap-6 text-muted outline-none after:absolute after:inset-0"
              : cn(
                  fieldVariants.form.input,
                  "flex cursor-pointer items-center justify-between gap-8 text-left",
                  compact && "w-auto max-w-[200px] bg-lavender-wash text-label",
                )
          }
        >
          <Select.ValueText className="truncate" />
          <Select.Indicator aria-hidden="true" className="text-muted">
            ▾
          </Select.Indicator>
        </Select.Trigger>
      </Select.Control>
      {/* Not in a Portal: inside a Dialog it belongs to the focus trap. */}
      <Select.Positioner>
        <Select.Content className="z-20 max-h-[260px] overflow-y-auto rounded-input border border-divider bg-surface p-4 shadow-hero outline-none">
          {options.map((option) => (
            <Select.Item
              key={option.value}
              item={option}
              className="flex min-h-touch cursor-pointer items-center rounded-input px-12 text-label data-highlighted:bg-ground data-[state=checked]:bg-lime data-[state=checked]:text-on-lime"
            >
              <Select.ItemText>{option.label}</Select.ItemText>
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Positioner>
      <Select.HiddenSelect />
    </Select.Root>
  );
}
