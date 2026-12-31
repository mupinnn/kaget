import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";
import { Spinner } from "./spinner";

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Read by screen readers, since the icon has no text. */
  label: string;
  /** Replaces the icon with a spinner and ignores clicks and Enter. */
  loading?: boolean;
};

/** Round button for back, close and settings. Pass the icon as children. */
export function IconButton({
  label,
  loading = false,
  type = "button",
  onClick,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-busy={loading || undefined}
      // Not `disabled`, which would drop focus.
      onClick={loading ? (event) => event.preventDefault() : onClick}
      className={cn(
        "flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-pill bg-surface text-ink transition-colors duration-100",
        "hover:bg-lime-soft active:bg-lime-soft",
        "disabled:cursor-not-allowed disabled:bg-track disabled:text-control-off",
        "aria-busy:pointer-events-none",
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}
