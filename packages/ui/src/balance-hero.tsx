import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";

export type BalanceHeroProps = {
  label: string;
  /** Formatted amount: the one number that matters on this screen. */
  amount: string;
  caption?: ReactNode;
  /** Adds the shadow. Only for the hero on Home. */
  elevated?: boolean;
  /** Beside the amount: Si Kaget with "On budget". */
  badge?: ReactNode;
  /** BalanceHeroPill elements. */
  children?: ReactNode;
  /** Goes to the row of pills. */
  pillsClassName?: string;
  className?: string;
};

/** Dark card for a screen's main figure. One per screen. */
export function BalanceHero({
  label,
  amount,
  caption,
  elevated,
  badge,
  children,
  pillsClassName,
  className,
}: BalanceHeroProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 rounded-hero bg-panel p-20 text-on-panel [--color-focus:var(--color-lime)]",
        elevated && "shadow-hero",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-16">
        <div className="flex min-w-0 flex-col gap-6">
          <span className="text-on-ink-muted">{label}</span>
          <span className="font-display text-display-md wrap-anywhere">{amount}</span>
          {caption && <span className="text-label font-normal text-on-ink-muted">{caption}</span>}
        </div>
        {badge}
      </div>
      {children && <div className={cn("mt-8 flex gap-8", pillsClassName)}>{children}</div>}
    </div>
  );
}

/** Link to where part of the money sits, such as "$723 budgeted". */
export function BalanceHeroPill({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "flex min-h-touch flex-1 items-center justify-center gap-6 rounded-control bg-ink-raised text-label",
        className,
      )}
      {...props}
    />
  );
}
