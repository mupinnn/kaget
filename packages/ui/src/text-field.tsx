import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

export type TextFieldProps = ComponentProps<"input"> & {
  /** Shown above a `form` field. A `standalone` field only gives it to screen readers. */
  label: string;
  /** `form` sits inside a Card. `standalone` is a note or search field on the screen itself. */
  variant?: "form" | "standalone";
};

/** Text input. For money, pass `inputMode="decimal"`. `className` goes to the input. */
export function TextField({ label, variant = "form", className, ...props }: TextFieldProps) {
  if (variant === "standalone") {
    return (
      <input
        aria-label={label}
        className={cn(
          "h-field w-full rounded-field bg-surface px-14 text-body placeholder:text-muted",
          className,
        )}
        {...props}
      />
    );
  }

  return (
    <label className="flex flex-col gap-4">
      <span className="text-caption text-muted">{label}</span>
      <input
        className={cn(
          "h-touch w-full rounded-input bg-ground px-12 text-body-strong placeholder:text-muted",
          className,
        )}
        {...props}
      />
    </label>
  );
}
