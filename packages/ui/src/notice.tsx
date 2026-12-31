import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

/**
 * Warns about a choice that is allowed but has a consequence. Say what will happen and what to do.
 * A blocked action gets its own screen instead.
 */
export function Notice({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      role="status"
      className={cn("rounded-control bg-warning-bg px-12 py-8 text-caption", className)}
      {...props}
    />
  );
}
