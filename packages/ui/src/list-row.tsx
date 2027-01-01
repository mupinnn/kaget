import { Collapsible } from "@ark-ui/react/collapsible";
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

export type ListRowProps = Omit<ComponentProps<"button">, "title" | "children" | "type"> & {
  /** Before the text, such as a dot in the colour of a legend. */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Formatted, with its sign: "−$32.00" for spending, "+$3,200" for income. */
  amount?: ReactNode;
  /** Colors the amount as income. The plus sign still has to be in `amount`. */
  income?: boolean;
  /** Makes the whole row a button. */
  onClick?: ComponentProps<"button">["onClick"];
  /** The record shown in the DetailPanel. */
  selected?: boolean;
  /** Under the amount, such as "3 items". */
  badge?: ReactNode;
  className?: string;
};

export function ListRow({
  leading,
  title,
  subtitle,
  amount,
  income,
  onClick,
  selected,
  badge,
  className,
  ...props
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
      {leading}
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="font-bold">{title}</span>
        {subtitle && <span className="text-caption text-muted">{subtitle}</span>}
      </span>
      {(amount || badge) && (
        <span className="flex shrink-0 flex-col items-end gap-2">
          {amount && (
            <span className={cn("text-body-strong", income && "text-positive")}>{amount}</span>
          )}
          {badge && (
            <span className="rounded-bar bg-lavender-wash px-8 py-2 text-nav">{badge}</span>
          )}
        </span>
      )}
    </>
  );

  return onClick ? (
    <button
      {...props}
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

export type ExpandableRowProps = Omit<ListRowProps, "onClick" | "selected"> & {
  /** Shown under the row after a tap. */
  children: ReactNode;
};

/** A row that opens in place, such as a split expense with its items. */
export function ExpandableRow({ children, ...props }: ExpandableRowProps) {
  return (
    <Collapsible.Root lazyMount unmountOnExit>
      <Collapsible.Trigger asChild>
        {/* Ark adds the click. */}
        <ListRow {...props} onClick={() => {}} />
      </Collapsible.Trigger>
      <Collapsible.Content>
        <div className="mb-8 flex flex-col gap-4 rounded-input bg-ground px-12 py-8">
          {children}
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
