import { NumberInput } from "@ark-ui/react/number-input";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";
import { AddIcon, RemoveIcon } from "./icons";

const button = cn(
  "flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-pill bg-ground transition-colors duration-100",
  "hover:bg-track active:bg-track disabled:cursor-not-allowed disabled:text-control-off",
);

export type AmountStepperProps = Omit<NumberInput.RootProps, "children" | "asChild"> & {
  /** What the amount comes from, such as a wallet. */
  label: string;
  /** What is available there: "$1,620 free". */
  hint?: ReactNode;
  /** ISO 4217 code, such as "USD" or "IDR". */
  currency?: string;
  /** Shown without an amount, such as "$0". */
  placeholder?: string;
};

/**
 * Amount taken from one source, changed in steps or typed. Put several in a List. Takes every prop
 * of Ark UI's `NumberInput.Root`, such as `step` and `max`. An amount above `max` becomes `max`.
 */
export function AmountStepper({
  label,
  hint,
  currency = "USD",
  min = 0,
  formatOptions,
  placeholder = "0",
  className,
  ...props
}: AmountStepperProps) {
  return (
    <NumberInput.Root
      min={min}
      {...props}
      formatOptions={{ style: "currency", currency, ...formatOptions }}
      className={cn("flex min-h-row items-center gap-8 py-8", className)}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <NumberInput.Label className="truncate font-bold">{label}</NumberInput.Label>
        {hint && <span className="text-caption text-muted">{hint}</span>}
      </span>
      <NumberInput.DecrementTrigger aria-label={`Less from ${label}`} className={button}>
        <RemoveIcon width="18" height="18" />
      </NumberInput.DecrementTrigger>
      <NumberInput.Input
        placeholder={placeholder}
        className="h-touch w-[92px] shrink-0 rounded-input border-[1.5px] border-transparent text-center text-input transition-colors duration-100 placeholder:text-muted hover:border-control-off"
      />
      <NumberInput.IncrementTrigger aria-label={`More from ${label}`} className={button}>
        <AddIcon width="18" height="18" />
      </NumberInput.IncrementTrigger>
    </NumberInput.Root>
  );
}
