import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";
import { Spinner } from "./spinner";

const filled = "h-button rounded-button disabled:bg-track disabled:text-control-off";
const outlined =
  "border-[1.5px] disabled:border-control-off disabled:bg-transparent disabled:text-control-off disabled:opacity-60";

const variants = {
  /** The main step forward. One per screen. */
  primary: cn(filled, "bg-lime text-on-lime hover:bg-lime-deep active:bg-lime-deep"),
  /** Saving a record, and the safe choice in a confirm sheet. */
  dark: cn(
    filled,
    "bg-ink text-surface",
    "hover:bg-[color-mix(in_srgb,var(--color-ink)_80%,var(--color-surface))]",
    "active:bg-[color-mix(in_srgb,var(--color-ink)_80%,var(--color-surface))]",
  ),
  /** The other choice on the ground of a phone. White panels need `outline`. */
  plain: cn(filled, "bg-surface text-ink hover:bg-lime-soft active:bg-lime-soft"),
  /** The other choice, beside or under a filled button. */
  outline: cn(
    outlined,
    "h-button rounded-button border-ink text-ink hover:bg-track active:bg-track",
  ),
  /** Deletes. Always confirm in a sheet. */
  danger: cn(
    outlined,
    "h-button rounded-button border-danger text-danger hover:bg-danger/12 active:bg-danger/12",
  ),
  /** Adds an item inside a form. */
  add: cn(
    outlined,
    "h-touch rounded-field border-dashed border-outline-dashed text-ink hover:bg-track active:bg-track",
  ),
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  /** Shows a spinner and ignores clicks and Enter. Change the label to match: "Saving". */
  loading?: boolean;
};

/**
 * Full-width action. Label it with a verb and, where it helps, the amount: "Set aside $600". When
 * `disabled`, say nearby what is missing, such as "Enter an amount".
 */
export function Button({
  variant = "primary",
  loading = false,
  type = "button",
  onClick,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      // Not `disabled`, which would drop focus. Preventing the click also stops a form submit.
      onClick={loading ? (event) => event.preventDefault() : onClick}
      className={cn(
        "flex w-full shrink-0 cursor-pointer items-center justify-center gap-8 px-20 text-body-strong transition-colors duration-100",
        "disabled:cursor-not-allowed aria-busy:pointer-events-none",
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
