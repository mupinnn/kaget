import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

const variants = {
  /** The main step forward. One per screen. */
  primary: "h-button rounded-button bg-lime text-ink",
  /** Saving a record, and the safe choice in a confirm sheet. */
  dark: "h-button rounded-button bg-ink text-surface",
  /** Deletes. Always confirm in a sheet. */
  danger: "h-button rounded-button border-[1.5px] border-danger text-danger",
  /** Adds an item inside a form. */
  add: "h-touch rounded-field border-[1.5px] border-dashed border-outline-dashed text-ink",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
};

/** Full-width action. Label it with a verb and, where it helps, the amount: "Set aside $600". */
export function Button({ variant = "primary", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "flex w-full shrink-0 cursor-pointer items-center justify-center gap-8 px-20 text-body-strong",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
