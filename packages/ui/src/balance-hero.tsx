import { cn } from "@kaget/utils/cn";
import type { ComponentProps, ReactNode } from "react";

export type BalanceHeroProps = {
  label: string;
  /** Formatted amount: the one number that matters on this screen. */
  amount: string;
  caption?: string;
  /** Adds the shadow. Only for the hero on Home. */
  elevated?: boolean;
  /** BalanceHeroPill elements. */
  children?: ReactNode;
  className?: string;
};

/** Dark card for a screen's main figure. One per screen. */
export function BalanceHero({
  label,
  amount,
  caption,
  elevated,
  children,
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
      <span className="text-on-ink-muted">{label}</span>
      <span className="font-display text-display-md">{amount}</span>
      {caption && <span className="text-label font-normal text-on-ink-muted">{caption}</span>}
      {children && <div className="mt-8 flex gap-8">{children}</div>}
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
