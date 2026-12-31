import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";
import { AddIcon } from "./icons";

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

export type BottomNavItemProps = ComponentProps<"a"> & { icon: ReactNode };

/** Set `aria-current="page"` on the current tab. TanStack Router's `createLink` does it for you. */
export function BottomNavItem({ icon, className, children, ...props }: BottomNavItemProps) {
  return (
    <a
      className={cn(
        "flex min-h-touch flex-col items-center justify-center gap-[3px] rounded-chip aria-[current=page]:text-on-panel",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </a>
  );
}

/** Lime button in the middle that opens Record. */
export function BottomNavAdd({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "-mt-[28px] flex size-fab items-center justify-center justify-self-center rounded-full bg-lime text-on-lime",
        className,
      )}
      {...props}
    >
      <AddIcon width={26} height={26} />
      <span className="sr-only">Record a transaction</span>
    </a>
  );
}
