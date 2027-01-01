import { cn } from "@kaget/utils/cn";
import type { ReactNode } from "react";

export type EmptyStateProps = {
  /** One of the scenes from illustrations.tsx. */
  illustration: ReactNode;
  title: string;
  /** One sentence. */
  description: string;
  /** One primary Button. */
  action: ReactNode;
  className?: string;
};

/** Shown when a list has nothing in it yet. Sits in the middle of a column that fills the screen. */
export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("my-auto flex flex-col items-center gap-12 text-center", className)}>
      {illustration}
      <h2 className="px-16 font-display text-sheet-title">{title}</h2>
      <p className="px-16 text-muted">{description}</p>
      <div className="w-full md:w-[280px]">{action}</div>
    </div>
  );
}
