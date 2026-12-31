import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

/** Decorative: the control showing it carries `aria-busy` and the label. */
export function Spinner({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-[18px] shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent",
        "[animation-duration:800ms] motion-reduce:[animation-duration:2400ms]",
        className,
      )}
      {...props}
    />
  );
}
