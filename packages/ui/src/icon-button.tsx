import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Read by screen readers, since the icon has no text. */
  label: string;
};

/** Round button for back, close and settings. Pass the icon as children. */
export function IconButton({ label, type = "button", className, ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        "flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-pill bg-surface text-ink",
        className,
      )}
      {...props}
    />
  );
}
