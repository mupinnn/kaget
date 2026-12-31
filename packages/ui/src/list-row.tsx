import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";

/** White card that groups rows and draws the dividers between them. */
export function List({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("divide-y divide-divider rounded-card bg-surface px-16 py-4", className)}
      {...props}
    />
  );
}

export type ListRowProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Formatted, with its sign: "−$32.00" for spending, "+$3,200" for income. */
  amount?: ReactNode;
  /** Colors the amount as income. The plus sign still has to be in `amount`. */
  income?: boolean;
  /** Makes the whole row a button. */
  onClick?: () => void;
  /** The record shown in the DetailPanel. */
  selected?: boolean;
  className?: string;
};

export function ListRow({
  title,
  subtitle,
  amount,
  income,
  onClick,
  selected,
  className,
}: ListRowProps) {
  const rowClassName = cn(
    "relative isolate flex min-h-row w-full items-center gap-12 text-left",
    // The fill is wider than the row and rounded, so it gets its own layer under the content.
    "before:absolute before:inset-y-0 before:-inset-x-8 before:-z-10 before:rounded-input",
    selected && "before:bg-lime-soft",
    className,
  );
  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="font-bold">{title}</span>
        {subtitle && <span className="text-caption text-muted">{subtitle}</span>}
      </span>
      {amount && (
        <span className={cn("text-body-strong", income && "text-positive")}>{amount}</span>
      )}
    </>
  );

  return onClick ? (
    <button
      type="button"
      aria-current={selected || undefined}
      onClick={onClick}
      className={cn(
        "cursor-pointer before:transition-colors before:duration-100",
        !selected && "hover:before:bg-ground active:before:bg-ground",
        "focus-visible:outline-none focus-visible:before:focus-ring",
        rowClassName,
      )}
    >
      {content}
    </button>
  ) : (
    <div className={rowClassName}>{content}</div>
  );
}
