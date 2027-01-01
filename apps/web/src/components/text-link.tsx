import { cn } from "@kaget/utils/cn";
import { createLink } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { textLink } from "./text-button";

function Anchor({ className, children, ...props }: ComponentProps<"a">) {
  return (
    <a className={cn(textLink, "md:no-underline md:hover:underline", className)} {...props}>
      {children}
    </a>
  );
}

/** An underlined link beside a heading, such as "See all". */
export const TextLink = createLink(Anchor);
