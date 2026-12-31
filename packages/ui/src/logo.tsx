import { cn } from "@kaget/utils/cn";
import type { ComponentProps } from "react";
import lockupHorizontal from "./assets/logo/kaget-lockup-horizontal.svg";
import lockupStacked from "./assets/logo/kaget-lockup-stacked.svg";
import mark from "./assets/logo/kaget-mark.svg";
import markCalm from "./assets/logo/kaget-mark-calm.svg";
import wordmark from "./assets/logo/kaget-wordmark.svg";
import wordmarkLight from "./assets/logo/kaget-wordmark-light.svg";

const variants = {
  /** Si Kaget, surprised. The logo. */
  mark: { src: mark, alt: "KaGet" },
  /** Si Kaget, calm. For "on budget" moments. */
  "mark-calm": { src: markCalm, alt: "Si Kaget, calm" },
  wordmark: { src: wordmark, alt: "KaGet" },
  /** For dark grounds. */
  "wordmark-light": { src: wordmarkLight, alt: "KaGet" },
  "lockup-horizontal": { src: lockupHorizontal, alt: "KaGet, Kawan Budget" },
  "lockup-stacked": { src: lockupStacked, alt: "KaGet, Kawan Budget" },
};

export type LogoProps = Omit<ComponentProps<"img">, "src"> & {
  variant?: keyof typeof variants;
};

/** Size it with a height class; the width follows. Pass `alt=""` where the name is written beside it. */
export function Logo({ variant = "mark", alt, className, ...props }: LogoProps) {
  const image = variants[variant];
  return (
    <img
      src={image.src}
      alt={alt ?? image.alt}
      className={cn("w-auto shrink-0", className)}
      {...props}
    />
  );
}

/** Mark and name side by side, for a page header. */
export function HeaderLogo({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("flex items-center gap-10 font-display text-[1.25rem] font-bold", className)}
      {...props}
    >
      <Logo alt="" className="h-[32px]" />
      KaGet
    </span>
  );
}
