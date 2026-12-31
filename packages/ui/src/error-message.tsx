import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";
import { AlertIcon } from "./icons";

/** Says what is wrong and how to fix it. Pass `role="alert"` unless a field already announces it. */
export function ErrorMessage({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("flex items-start gap-4 text-caption font-semibold text-danger", className)}
      {...props}
    >
      <AlertIcon width="14" height="14" className="mt-px shrink-0" />
      {/* One flex item, so that text with markup in it still wraps as a sentence. */}
      <span>{children}</span>
    </p>
  );
}
