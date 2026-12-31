import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

const variants = {
  primary: "bg-lime text-ink",
  secondary: "bg-ink text-surface",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
};

export function Button({ variant = "primary", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex h-[40px] items-center justify-center rounded-button px-16 text-body-strong transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
