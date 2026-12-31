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

/** Shown when a list has nothing in it yet. */
export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-12 px-16 text-center", className)}>
      {illustration}
      <h2 className="font-display text-sheet-title">{title}</h2>
      <p className="text-muted">{description}</p>
      {action}
    </div>
  );
}
