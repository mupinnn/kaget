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
  className,
  ...props
}: SelectFieldProps<T>) {
  const collection = useMemo(() => createListCollection({ items: options }), [options]);

  return (
    <Select.Root
      positioning={{ sameWidth: true }}
      {...props}
      collection={collection}
      value={[value]}
      onValueChange={(details) => {
        const next = details.items[0];
        if (next) onValueChange({ value: next.value });
      }}
      className={cn("flex w-full flex-col gap-4", className)}
    >
      <Select.Label className={fieldVariants.form.label}>{label}</Select.Label>
      <Select.Control>
        <Select.Trigger
          className={cn(
            fieldVariants.form.input,
            "flex cursor-pointer items-center justify-between gap-8 text-left",
          )}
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
