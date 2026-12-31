import { cn } from "@kaget/utils/cn";
import { LogoMark } from "./logo";

export type AvatarProps = { name: string; className?: string };

/** First letter of the user's name, or Si Kaget without one. Put it in a link that has a label. */
export function Avatar({ name, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-lavender-soft font-bold",
        className,
      )}
    >
      {name.charAt(0).toUpperCase() || <LogoMark className="h-full" />}
    </span>
  );
}
