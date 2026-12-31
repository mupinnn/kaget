import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

/**
 * Bar that stands in for content while it loads. Lay a few out in the shape of the content, inside
 * an element with `role="status"`, `aria-busy="true"` and an `aria-label` such as "Loading budgets".
 * Never show $0 while loading.
 */
export function Skeleton({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block h-12 animate-skeleton rounded-[6px] bg-track motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}
