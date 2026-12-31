import { Checkbox } from "@ark-ui/react/checkbox";
import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";

export type CheckCardProps = Omit<Checkbox.RootProps, "children" | "asChild"> & {
  label: string;
  detail?: ReactNode;
  /** What picking it does, such as "−$98". */
  amount?: ReactNode;
};

/**
 * One of several things that can be picked together, such as the budgets that pay for an expense.
 * For exactly one, use ChoiceChips. Takes every prop of Ark UI's `Checkbox.Root`.
 */
export function CheckCard({ label, detail, amount, className, ...props }: CheckCardProps) {
  return (
    <Checkbox.Root
      {...props}
      className={cn(
        "relative flex min-h-row cursor-pointer items-center gap-12 rounded-card border-[1.5px] border-transparent bg-surface px-16 py-10 transition-colors duration-100 select-none",
        "not-data-disabled:data-[state=unchecked]:hover:border-control-off data-[state=checked]:border-ink",
        "data-disabled:cursor-not-allowed data-disabled:opacity-45 data-focus-visible:focus-ring",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <Checkbox.Label className="truncate font-bold">{label}</Checkbox.Label>
        {detail && <span className="text-caption text-muted">{detail}</span>}
      </span>
      {amount && <span className="font-bold">{amount}</span>}
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  );
}
