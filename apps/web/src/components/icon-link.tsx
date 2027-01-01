import { cn } from "@kaget/utils/cn";
import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";

type IconAnchorProps = ComponentProps<"a"> & { label: string };

function IconAnchor({ label, className, children, ...props }: IconAnchorProps) {
  return (
    <a
      className={cn(
        "flex size-touch shrink-0 items-center justify-center rounded-pill bg-surface text-ink transition-colors duration-100 hover:bg-lime-soft active:bg-lime-soft",
        className,
      )}
      {...props}
    >
      {children}
      <span className="sr-only">{label}</span>
    </a>
  );
}

/** Looks like an `IconButton` but goes somewhere. */
export const IconLink = createLink(IconAnchor);
