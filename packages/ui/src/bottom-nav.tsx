import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";
import { AddIcon } from "./icons";
import { Spinner } from "./spinner";

/**
 * Floating bar for screens under 768px: Home, Records, add, Budgets, Goals. It covers the end of
 * the page, so give scrolling content about 96px of bottom padding.
 */
export function BottomNav({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-16 bottom-16 grid h-nav grid-cols-5 items-center rounded-nav bg-panel text-nav text-on-ink-muted [--color-focus:var(--color-lime)]",
        className,
      )}
      {...props}
    />
  );
}

export type BottomNavItemProps = ComponentProps<"a"> & {
  icon: ReactNode;
  /** What needs doing there, such as "Action needed". Shows a dot. */
  marker?: string;
};

/** Set `aria-current="page"` on the current tab. TanStack Router's `createLink` does it for you. */
export function BottomNavItem({ icon, marker, className, children, ...props }: BottomNavItemProps) {
  return (
    <a
      className={cn(
        "relative flex min-h-touch min-w-[56px] flex-col items-center justify-center justify-self-center gap-[3px] rounded-chip transition-colors duration-100 hover:text-on-panel active:text-on-panel aria-[current=page]:text-on-panel",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
      {marker && (
        <span
          role="img"
          aria-label={marker}
          className="absolute top-2 right-10 size-10 rounded-full bg-warning-strong"
        />
      )}
    </a>
  );
}

export type BottomNavAddProps = ComponentProps<"a"> & {
  /** Shows a spinner and ignores clicks, while Record opens. */
  loading?: boolean;
};

/** Lime button in the middle that opens Record. */
export function BottomNavAdd({ loading = false, className, ...props }: BottomNavAddProps) {
  return (
    <a
      aria-busy={loading || undefined}
      className={cn(
        "-mt-[28px] flex size-fab items-center justify-center justify-self-center rounded-full bg-lime text-on-lime",
        "transition-colors duration-100 hover:bg-lime-deep active:bg-lime-deep aria-busy:pointer-events-none",
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : <AddIcon width={26} height={26} />}
      <span className="sr-only">Record a transaction</span>
    </a>
  );
}
