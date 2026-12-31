import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

export const textLink =
  "cursor-pointer text-label underline underline-offset-2 hover:no-underline relative after:absolute after:-inset-x-8 after:-inset-y-12";

/** An underlined action beside a heading. Easier to hit than it looks. */
export function TextButton({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" className={cn(textLink, className)} {...props} />;
}
