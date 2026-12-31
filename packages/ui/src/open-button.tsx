import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

/**
 * Makes a whole card or table row open something while only its name is the button. The ::after
 * covers the nearest `relative` parent, takes its clicks, and draws the focus ring around it.
 */
export function OpenButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "cursor-pointer text-left after:absolute after:inset-0",
        "focus-visible:outline-none focus-visible:after:focus-ring",
        className,
      )}
      {...props}
    />
  );
}

/** Outline for a card or tile on hover and press. Add the card's own radius. */
export const cardOutline =
  "after:ring-control-off after:transition-shadow after:duration-100 hover:after:ring-[1.5px] active:after:ring-[1.5px]";
