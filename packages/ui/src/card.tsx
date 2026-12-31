import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

/** White container that form fields, chips and figures sit in. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-8 rounded-card bg-surface px-16 py-14", className)}
      {...props}
    />
  );
}
